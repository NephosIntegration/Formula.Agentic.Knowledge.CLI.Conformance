/**
 * Selected-base catalog and managed-source assessment. Collect forward
 * facts first, then check marked sources in the operator's asserted scope.
 * Both passes share authorization checks, traversal and invocation budgets.
 * Findings and limitations flow through the existing report and policy.
 */
import { basename, dirname, join, relative, sep } from "node:path";
import { loadCollectionValidators } from "./contract.js";
import { recordFinding, type Artifact, type DiagnosticKey } from "./diagnostics.js";
import { addressedUnit, identity } from "./identity.js";
import { limits } from "./limits.js";
import {
  InputError, directoryEntries, localComponents, readManifest, readResolvedFile, resolveLocal, type ResolvedInput,
} from "./local-input.js";
import { inspectBundles } from "./okf-bundle.js";
import { assessOkfConcept, readConcept, selectionDisclosure, type MarkdownBudget } from "./okf-assessment.js";
import type { Evidence } from "./report.js";
import { isMapping, parseBoundedYaml, readFrontmatter, unknownValue, type Mapping, type ParsedYaml } from "./yaml-input.js";

const baseMarker = "x-fak-knowledge-base";
const registryMarker = "x-fak-registry";
const entryMarker = "x-fak-catalog-entry";
const sourceMarker = "x-fak-source-id";
const manifestLocation = { path: "knowledge.md", artifactType: "MANIFEST" };
type Validators = ReturnType<typeof loadCollectionValidators>;

/** Reserved OKF documents can carry evidence but cannot be concepts. */
function reservedDocument(name: string): boolean {
  return name === "index.md" || name === "log.md";
}

/** FAK §5.1 applies these discovery exclusions to the catalog. */
function excludedCatalogName(name: string): boolean {
  return reservedDocument(name) || name.startsWith(".");
}

/** Use only safe base-relative display paths. Never report a link target outside scope. */
function location(root: string, path: string, artifactType: string): Artifact | undefined {
  const name = relative(root, path).split(sep).join("/") || ".";
  if (name.split("/").includes("..") || /[\\\p{C}]/u.test(name)) return undefined;
  return { path: name, artifactType };
}

/**
 * Record the affected artifact and, when known and relevant, the artifact that
 * declared the relationship. Keep the references separate for report consumers.
 */
function finding(evidence: Evidence, key: DiagnosticKey, message: string, location?: Artifact, context?: Artifact): void {
  recordFinding(evidence, { key, message, ...(location && { location }), ...(context && { context }) });
}

function gap(
  evidence: Evidence, key: "catalogUnavailable" | "sourceUnavailable" | "assets" | "precision",
  reason: string, location?: Artifact,
): void {
  finding(evidence, key, reason, location);
  evidence.limitations.push({ capability: "FAK", reason, ...(location && { location }) });
  if (key === "catalogUnavailable") {
    evidence.limitations.push({ capability: "OKF", reason, ...(location && { location }) });
  }
}

/**
 * Classify only the boundary facts needed here. A reliable manifest marker
 * at a distinct root and a different valid identity establish independence.
 * A child need not pass all of its schema checks for this fact to hold.
 * No child diagnostics are emitted by this probe.
 */
function identifyBoundary(
  path: string, selectedId: string | undefined, spend: () => void, spendRead: () => void,
): "ordinary" | "independent" | "unknown" {
  const metadata = readManifest(path, (fd) => {
    spendRead();
    return readFrontmatter(fd);
  }, spend);
  if (!metadata || metadata.kind === "unmarked") return "ordinary";
  if (metadata.kind !== "yaml") return "unknown";
  const parsed = parseBoundedYaml(metadata.text, baseMarker);
  if (parsed.syntaxInvalid || !parsed.mapping) return "unknown";
  const mapping = parsed.mapping[baseMarker];
  if (!Object.hasOwn(parsed.mapping, baseMarker)) return parsed.logicalInvalid ? "unknown" : "ordinary";
  const childId = isMapping(mapping) ? identity(mapping.id) : undefined;
  return childId && selectedId && childId !== selectedId ? "independent" : "unknown";
}

/**
 * Dot-relative notation can identify a local declaration without a read.
 * Other malformed strings could be opaque provider locators. A recognized
 * local Markdown manifest hint retains the exact final-component rule.
 */
function invalidExplicitLocalPath(locator: string): boolean {
  return /^\.{1,2}\//u.test(locator) && !localComponents(locator);
}

function invalidLocalHint(locator: string): boolean {
  if (invalidExplicitLocalPath(locator)) return true;
  if (/^[A-Za-z][A-Za-z0-9+.-]*:/u.test(locator) || locator.endsWith("/")) return false;
  const last = localComponents(locator)?.at(-1);
  return !!last && /\.md$/iu.test(last) && last !== "knowledge.md";
}

/** Check manifest advertisements from reliable catalogs without following references. */
function checkAdvertisements(manifest: Mapping, eligible: Set<string>, complete: boolean, evidence: Evidence): void {
  const instructions = isMapping(manifest.feedback) ? manifest.feedback.instructions : undefined;
  for (const [field, record] of [
    ["home", manifest.home], ["vocabulary", manifest.vocabulary], ["feedback.instructions", instructions],
  ] as const) {
    const id = isMapping(record) ? identity(record.id) : undefined;
    if (!id || eligible.has(id)) continue;
    if (complete) {
      finding(evidence, "advertisement", `The advertised ${field} ID has no eligible canonical or reference entry.`, manifestLocation);
    } else {
      evidence.limitations.push({ capability: "FAK",
        reason: `Catalog inspection could not establish eligibility for the advertised ${field} ID.`, location: manifestLocation });
    }
  }
}

// A resolved route records its observed source identity when available.
// An undefined result leaves destination evidence unverified. Null means
// the route is reliably absent or reaches an ineligible destination.
type SourceRoute = { path: string; observedId?: string } | null | undefined;
type BundleRestriction = "bundleExcluded" | "bundleUnknown";
type Designation = { expected: string; route: SourceRoute };
type DesignationEvidence = { matchedPaths: Set<string>; questionablePaths: Set<string>; unresolved: boolean };

/**
 * Check the relationship itself against the pinned fragment. A parser
 * placeholder cannot establish the field's validity. Other schema errors,
 * including a known unexpected key or missing key, still rule out the mapping.
 */
function relationshipStatus(
  source: Mapping, parsed: ParsedYaml, validate: Validators["managedRelationship"],
): "valid" | "invalid" | "unverified" {
  if (parsed.rejectedKeys?.has(source)) return "invalid";
  if (!validate) return "unverified";
  if (validate(source)) return "valid";
  // The fragment's fields are scalar. Errors with no field path describe
  // the mapping itself and do not depend on a placeholder's value.
  return validate.errors?.some(({ instancePath }) =>
    !instancePath || source[instancePath.slice(1)] !== unknownValue) ? "invalid" : "unverified";
}

/**
 * Index the independently usable facts by source identity. Conflicting
 * canonical claims for one unit are uncertain for the affected sources.
 * Multiple units, and identical claims at one resolved path, can designate
 * a source without changing its ownership.
 */
function indexDesignations(units: Map<string, (Designation | null)[]>): Map<string, DesignationEvidence> {
  const index = new Map<string, DesignationEvidence>();
  for (const claims of units.values()) {
    const first = claims[0];
    const conflicting = claims.some((claim) => claim?.expected !== first?.expected ||
      claim?.route?.path !== first?.route?.path);
    for (const claim of claims) {
      if (!claim || claim.route === null) continue;
      let item = index.get(claim.expected);
      if (!item) {
        item = { matchedPaths: new Set(), questionablePaths: new Set(), unresolved: false };
        index.set(claim.expected, item);
      }
      if (!claim.route) item.unresolved = true;
      else if (conflicting || (claim.route.observedId && claim.route.observedId !== claim.expected)) {
        item.questionablePaths.add(claim.route.path);
      } else {
        item.matchedPaths.add(claim.route.path);
      }
    }
  }
  return index;
}

/** Report reliable managed-source representation facts independently of the relationship. */
function assessSourceMetadata(
  parsed: ParsedYaml, validators: Validators, evidence: Evidence, artifact?: Artifact,
): void {
  if (parsed.syntaxInvalid || parsed.logicalInvalid) {
    finding(evidence, "sourceRecord", "The managed document has invalid YAML or logical metadata.", artifact);
  }
  const metadata = parsed.mapping;
  if (!metadata) return;
  if (metadata.type !== unknownValue && (typeof metadata.type !== "string" || !metadata.type.length)) {
    finding(evidence, "sourceRecord", "The managed source requires a native OKF concept type.", artifact);
  }
  const claimed = metadata[sourceMarker];
  if (claimed !== unknownValue && validators.source && !validators.source({ [sourceMarker]: claimed })) {
    finding(evidence, "sourceRecord", "The managed source requires a valid top-level x-fak-source-id.", artifact);
  }
}

/**
 * Inspect one explicitly designated document, separate from source
 * ownership. A usable source identity can be compared even if other source
 * metadata is invalid. The resolved document is the mismatch location, and
 * the entry reference identifies which declaration was compared.
 */
function assessSource(
  source: Mapping, expected: string, root: string, validators: Validators,
  evidence: Evidence, entry: Artifact | undefined, spend: () => void, spendRead: () => void,
  allowSourcePath: (path: string, kind: ResolvedInput["kind"]) => void, checkHiddenPath: (path: string) => void,
  inspected: { forward: Set<string>; native: Set<string> }, budget: MarkdownBudget,
): SourceRoute {
  const locator = source.location;
  const parts = typeof locator === "string" && !/^[A-Za-z][A-Za-z0-9+.-]*:/u.test(locator)
    ? localComponents(locator) : undefined;
  if (!parts || typeof locator !== "string") {
    if (typeof locator === "string" && invalidExplicitLocalPath(locator)) {
      finding(evidence, "entryRecord", "The declared managed local locator is not a portable relative path.", entry);
    }
    gap(evidence, "sourceUnavailable", "The managed source locator has no supported local interpretation.", entry);
    evidence.limitations.push({ capability: "OKF", reason: "The designated managed document could not be inspected.", ...(entry && { location: entry }) });
    return undefined;
  }

  let route: SourceRoute;
  try {
    const destination = resolveLocal(root, root, parts, spend, allowSourcePath, false, checkHiddenPath);
    if (destination.kind !== "file" || locator.endsWith("/") ||
        !basename(destination.path).endsWith(".md") ||
        reservedDocument(basename(destination.path)) || reservedDocument(parts.at(-1) ?? "")) {
      finding(evidence, "sourceRecord", "The managed designation must reach an eligible Markdown concept document.", entry);
      return null;
    }
    route = { path: destination.path };
    spendRead();
    const first = !inspected.native.has(destination.path);
    const document = readResolvedFile(destination.path, (fd) =>
      readConcept(fd, sourceMarker, budget, first ? "required" : "metadata"));
    const { frontmatter, parsed, body } = document;
    if (frontmatter.kind !== "yaml" || !parsed) {
      finding(evidence, "sourceRecord", "The managed document requires delimited YAML frontmatter and its source marker.", entry);
      return route;
    }
    if (first) {
      assessOkfConcept(parsed.mapping, body, evidence, location(root, destination.path, "MANAGED_SOURCE"));
      inspected.native.add(destination.path);
    }
    assessSourceMetadata(parsed, validators, evidence, entry);
    inspected.forward.add(destination.path);
    if (parsed.incomplete || parsed.precisionUnconfirmed || parsed.logicalInvalid || parsed.syntaxInvalid) {
      evidence.limitations.push({ capability: "OKF", reason: "Managed-source metadata leaves native checks unconfirmed.", ...(entry && { location: entry }) });
      const reason = parsed.incomplete || parsed.precisionUnconfirmed
        ? "Managed-source representation evidence reached a local processing or precision limit."
        : "Invalid managed-source metadata leaves dependent representation checks unconfirmed.";
      gap(evidence, "sourceUnavailable", reason, entry);
      if (!parsed.mapping) return route;
    }
    if (!parsed.mapping) {
      gap(evidence, "sourceUnavailable", "The managed-source identity could not be established from the metadata.", entry);
      return route;
    }

    const actual = identity(parsed.mapping[sourceMarker]);
    if (!actual) {
      evidence.limitations.push({ capability: "FAK", reason: "Managed-source identity comparison remains unconfirmed.",
        ...(entry && { location: entry }) });
    } else {
      route.observedId = actual;
      if (actual !== expected) {
        // Use the verified destination so distinct locators to the same source
        // share one display path. The existing formatter omits unsafe paths.
        const sourceArtifact = location(root, destination.path, "MANAGED_SOURCE");
        finding(evidence, "sourceMismatch", "The managed source identity does not match the catalog designation at its actual destination.",
          sourceArtifact, entry);
      }
    }
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    if (error.kind === "encoding") {
      finding(evidence, "sourceRecord", "The designated managed document has invalid UTF-8 metadata.", entry);
    }
    gap(evidence, "sourceUnavailable", `Managed source. ${error.message}`, entry);
    evidence.limitations.push({ capability: "OKF", reason: "The designated managed document could not be inspected.", ...(entry && { location: entry }) });
    // A known missing or bundle-excluded route cannot supply an eligible
    // match. An unresolved link or uncertain bundle boundary still might.
    if (error.kind === "bundleExcluded" || (!route && error.kind === "absent")) return null;
  }
  return route;
}

/**
 * Assess the selected collection with per-invocation budgets. The catalog
 * is traversed once by canonical location, followed by source discovery.
 * Keep compact location, boundary and designation facts between passes.
 * Expected filesystem failures are reported at the smallest affected route so
 * independently established evidence survives; unexpected errors propagate
 * to the foundation's fatal-assessment handler.
 */
export function assessCatalog(
  root: string, manifestPath: string, manifest: Mapping, evidence: Evidence,
  budget: MarkdownBudget, sourceRoot?: string,
): void {
  let remaining = limits.collectionSteps;
  let reads = limits.collectionReads;
  const spend = () => { if (--remaining < 0) throw new InputError("limit"); };
  const spendRead = () => { if (--reads < 0) throw new InputError("limit"); };
  const designations = new Map<string, (Designation | null)[]>();
  // FAK source facts can be checked per designation. Native document
  // findings are shared even when a file participates in several roles.
  const inspected = { forward: new Set<string>(), native: new Set([manifestPath]) };
  const inspectBundleDirectory = inspectBundles(root, evidence, spend, spendRead, budget,
    (path) => location(root, path, "OKF_RESERVED"));
  inspectBundleDirectory(root);
  const locator = typeof manifest.catalog === "string" ? localComponents(manifest.catalog) : undefined;
  if (!locator) {
    evidence.limitations.push({ capability: "FAK", reason: "The manifest does not provide a usable catalog locator for catalog and reverse assessment.", location: manifestLocation });
    evidence.limitations.push({ capability: "OKF", reason: "Applicable catalog and source documents could not be discovered.", location: manifestLocation });
    return;
  }

  const selectedId = identity(manifest.id);
  const boundaries = new Map<string, "ordinary" | "independent" | "unknown">();
  /** Prune independent roots silently; uncertain scope remains a reported gap. */
  function allowDirectory(path: string): void {
    if (path === root) return;
    let boundary = boundaries.get(path);
    if (!boundary) {
      boundary = identifyBoundary(path, selectedId, spend, spendRead);
      boundaries.set(path, boundary);
    }
    if (boundary === "independent") throw new InputError("excluded");
    if (boundary === "unknown") throw new InputError("unavailable");
  }

  /** A dot-prefixed descendant is excluded only by an established bundle. */
  function hiddenComponentRestriction(path: string): BundleRestriction | undefined {
    if (!basename(path).startsWith(".")) return;
    const context = inspectBundleDirectory(dirname(path));
    if (context.bundle) return "bundleExcluded";
    if (context.uncertain) return "bundleUnknown";
  }

  /** Apply bundle eligibility to each hop of a forward designation. */
  function checkHiddenPath(path: string): void {
    const restriction = hiddenComponentRestriction(path);
    if (restriction) throw new InputError(restriction);
  }

  function allowSourceDirectory(path: string, kind: ResolvedInput["kind"]): void {
    if (kind === "directory") allowDirectory(path);
  }

  function allowSourcePath(path: string, kind: ResolvedInput["kind"]): void {
    checkHiddenPath(path);
    allowSourceDirectory(path, kind);
  }

  let catalog: string;
  try {
    const actual = resolveLocal(root, root, locator, spend, (path, kind) => {
      if (kind === "directory") allowDirectory(path);
    });
    if (actual.kind !== "directory") throw new InputError("type");
    catalog = actual.path;
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    if (["absent", "type", "excluded"].includes(error.kind)) {
      finding(evidence, "catalogRoute", `Declared catalog. ${error.message}`, manifestLocation);
      evidence.limitations.push({ capability: "FAK", reason: "Catalog checks could not run at the declared location.", location: manifestLocation });
    } else {
      gap(evidence, "catalogUnavailable", `Declared catalog. ${error.message}`, manifestLocation);
    }
    evidence.limitations.push({ capability: "FAK", reason: "Reverse reconciliation requires evidence from the declared catalog." });
    evidence.limitations.push({ capability: "OKF", reason: "Applicable catalog and source documents could not be discovered." });
    return;
  }

  let validators: Validators = {
    entry: undefined, source: undefined, managedRelationship: undefined, unmanagedRelationship: undefined,
  };
  try {
    validators = loadCollectionValidators();
  } catch {
    // A missing shared asset prevents schema-based conclusions, but the
    // bounded discovery and independently reliable relationship facts remain.
  }

  if (!validators.entry || !validators.source || !validators.managedRelationship || !validators.unmanagedRelationship) {
    gap(evidence, "assets", "An installed catalog or source schema could not be verified or loaded.", manifestLocation);
  }
  let complete = validators.entry !== undefined;
  let unknownDesignations = false;
  const eligible = new Set<string>();
  const observed = new Map<string, (Artifact | undefined)[]>();
  const registryRoutes = new Set<string>();
  // A same-directory registry alias may be listed after its target. Hold
  // only marked registry-role candidates whose eligible route is unresolved.
  const pendingRegistry = new Map<string, ReturnType<typeof readConcept>>();

  /** An unknown record or boundary can hide a qualifying catalog member. */
  function incomplete(reason: string, artifact?: Artifact): void {
    complete = false;
    gap(evidence, "catalogUnavailable", reason, artifact);
  }

  /** Project reliable entry metadata and evaluate independent local relationships. */
  function inspect(path: string): void {
    spendRead();
    const artifact = location(root, path, "CATALOG_ENTRY");
    const document = readResolvedFile(path, (fd) => readConcept(fd, entryMarker, budget,
      inspected.native.has(path) ? "metadata" : "applicable"));
    if (document.frontmatter.kind === "unmarked") return;
    if (document.frontmatter.kind === "unfinished") {
      if (document.marked) finding(evidence, "catalogYaml", "The marked catalog entry has no closing --- line.", artifact);
      incomplete("Catalog frontmatter could not be classified.", artifact);
      return;
    }
    const metadata = document.parsed?.mapping;
    if (metadata && metadata.type === "Knowledge Base Registry" &&
        Object.hasOwn(metadata, registryMarker)) {
      if (registryRoutes.has(path)) return;
      if (Object.hasOwn(metadata, entryMarker)) pendingRegistry.set(path, document);
      return;
    }
    assessEntry(path, document);
  }

  /** Evaluate entry facts after resolving known manifest and registry roles. */
  function assessEntry(path: string, { parsed, marked, body }: ReturnType<typeof readConcept>): void {
    const artifact = location(root, path, "CATALOG_ENTRY");
    if (!parsed) return;
    const metadata = parsed.mapping;
    if (!marked) {
      if (parsed.incomplete || parsed.syntaxInvalid || parsed.logicalInvalid || !metadata) {
        incomplete("Catalog-entry participation could not be established.", artifact);
      }
      return;
    }
    if (!inspected.native.has(path)) {
      assessOkfConcept(metadata, body, evidence, artifact);
      inspected.native.add(path);
    }
    if (parsed.syntaxInvalid || parsed.logicalInvalid) {
      finding(evidence, "catalogYaml", "The marked catalog entry must use valid YAML Core and FAK logical metadata.", artifact);
    }
    if (!metadata || parsed.incomplete || parsed.precisionUnconfirmed) {
      incomplete("Some marked catalog-entry facts could not be established.", artifact);
      if (!metadata) return;
    } else if (parsed.logicalInvalid) {
      // Invalid projected values can block dependent checks without making
      // the entire catalog inventory unknown or erasing a proven orphan.
      gap(evidence, "catalogUnavailable", "Some catalog-entry checks require valid metadata.", artifact);
    }

    const record = metadata[entryMarker];
    if (!isMapping(record)) {
      if (record !== unknownValue) finding(evidence, "entryRecord", "The catalog entry marker must be a mapping.", artifact);
      else unknownDesignations = true;
      return;
    }
    const projected: Mapping = Object.assign(Object.create(null), record);
    const catalogRole = metadata.type === "Catalog Entry";
    const roleUnknown = metadata.type === unknownValue;
    let envelope = catalogRole;
    if (!catalogRole && !roleUnknown) {
      finding(evidence, "entryRecord", "A marked catalog entry must declare the native Catalog Entry type.", artifact);
    }
    for (const field of ["title", "description"]) {
      if (Object.hasOwn(record, field)) {
        envelope = false;
        finding(evidence, "entryRecord", `Catalog entry repeats its outer ${field} inside the FAK mapping.`, artifact);
        delete projected[field];
      }
      if (metadata[field] !== undefined) projected[field] = metadata[field];
    }
    const structural = validators.entry?.(projected);
    const reportedStructuralFailure = structural === false && !parsed.logicalInvalid && !parsed.incomplete && !parsed.precisionUnconfirmed;
    if (reportedStructuralFailure) {
      finding(evidence, "entryRecord", "The projected record violates the pinned catalog-entry schema.", artifact);
    }

    const id = identity(record.id);
    if (id) {
      const occurrences = observed.get(id) ?? [];
      occurrences.push(artifact);
      observed.set(id, occurrences);
    }

    let relationship = true;
    if ((record.type === "reference" || record.type === "redirect") && isMapping(record.target)) {
      const address = record.target.address;
      if (typeof address === "string") {
        const addressed = addressedUnit(address);
        if (addressed === undefined || (id !== undefined && addressed !== id)) {
          relationship = false;
          finding(evidence, "continuity", "The target address is invalid or changes the entry's unit identity.", artifact);
        }
      }
      const hint = isMapping(record.target.base) ? record.target.base.location : undefined;
      if (typeof hint === "string" && invalidLocalHint(hint)) {
        relationship = false;
        finding(evidence, "entryRecord", "A local manifest-file hint must use the exact final entry knowledge.md.", artifact);
      }
    }
    const possibleCatalogRole = catalogRole || roleUnknown;
    const claims = possibleCatalogRole && id && record.type === "canonical" ? designations.get(id) ?? [] : undefined;
    if (id && claims) designations.set(id, claims);
    const source = record.source;
    const canonical = record.type === "canonical";
    if (canonical && isMapping(source) && (source.type === "managed" || source.type === "unmanaged") &&
        Object.hasOwn(source, "selection") && source.selection !== unknownValue && evidence.scope &&
        !evidence.scope.description.endsWith(selectionDisclosure)) {
      evidence.scope.description += ` ${selectionDisclosure}`;
    }
    if (possibleCatalogRole && (record.type === unknownValue || (canonical &&
        (source === unknownValue || (isMapping(source) && source.type === unknownValue))))) {
      unknownDesignations = true;
    }
    if (canonical && isMapping(source) && source.type === "managed") {
      const status = relationshipStatus(source, parsed, validators.managedRelationship);
      if (status === "invalid" && !reportedStructuralFailure) {
        finding(evidence, "entryRecord", "The managed relationship violates the pinned catalog-entry schema.", artifact);
      }
      const expected = identity(source.id);
      if (expected !== undefined && expected === id) {
        relationship = false;
        finding(evidence, "sourceRecord", "A managed source identity must be distinct from its unit identity.", artifact);
      }
      // Retain independently established forward facts. Reverse eligibility
      // additionally requires the native catalog role and a valid relationship.
      if (!Object.hasOwn(record, "target") && expected !== undefined &&
          typeof source.location === "string" && source.location.length) {
        const route = assessSource(source, expected, root, validators, evidence, artifact, spend, spendRead,
          allowSourcePath, checkHiddenPath, inspected, budget);
        if (relationship && status !== "invalid") {
          claims?.push({ expected, route: (catalogRole && status === "valid") || route === null ? route : undefined });
        }
      } else {
        evidence.limitations.push({ capability: "FAK", reason: "The managed designation lacks usable source identity or locator evidence.",
          ...(artifact && { location: artifact }) });
      }
      if (possibleCatalogRole && status !== "invalid" && relationship && !Object.hasOwn(record, "target")) {
        if (source.id === unknownValue || record.id === unknownValue) unknownDesignations = true;
        else if (expected && source.location === unknownValue) claims?.push({ expected, route: undefined });
      }
    }
    if (canonical && isMapping(source) && source.type === "unmanaged") {
      const status = relationshipStatus(source, parsed, validators.unmanagedRelationship);
      if (typeof source.location === "string" && invalidExplicitLocalPath(source.location)) {
        relationship = false;
        finding(evidence, "entryRecord", "The declared unmanaged local locator is not a portable relative path.", artifact);
      }
      if (status === "invalid" && !reportedStructuralFailure) {
        finding(evidence, "entryRecord", "The unmanaged relationship violates the pinned catalog-entry schema.", artifact);
      }
      if (relationship && status !== "invalid" && !Object.hasOwn(record, "target")) claims?.push(null);
    }
    if (id && envelope && structural && relationship && (record.type === "canonical" || record.type === "reference")) {
      eligible.add(id);
    }
  }

  /**
   * Walk exact eligible Markdown routes within one verified floor. Keep
   * canonical directory/file sets per walk and share boundary probes and
   * resource budgets between catalog and source discovery. The caller
   * decides what the retrieved frontmatter means.
   */
  function walkMarkdown(
    floor: string, purpose: "catalog" | "source", inspectFile: (path: string, reservedAlias?: string) => void,
    unavailable: (reason: string, path: string) => void,
  ): void {
    const catalogWalk = purpose === "catalog";
    const excludeName = (name: string) => catalogWalk && excludedCatalogName(name);
    const eligibleMarkdown = (name: string) => name.endsWith(".md") && !excludeName(name);
    const directories = new Set<string>();
    const files = new Set<string>();
    const active = new Set<string>();

    function walk(directory: string, depth: number): void {
      if (depth > limits.pathComponents) throw new InputError("limit");
      if (active.has(directory)) throw new InputError("loop");
      if (directories.has(directory)) return;
      directories.add(directory);
      active.add(directory);
      try {
        inspectBundleDirectory(directory);
        for (const entry of directoryEntries(directory, spend)) {
          if (excludeName(entry.name)) continue;
          if (!entry.isDirectory() && !entry.isSymbolicLink() && !eligibleMarkdown(entry.name)) continue;
          const route = join(directory, entry.name);
          if (purpose === "catalog" &&
              (route === manifestPath || (directory === root && entry.name === "knowledge.md"))) continue;
          try {
            const actual = resolveLocal(floor, directory, [entry.name], spend, (path, kind) => {
              if (catalogWalk) {
                if (excludeName(basename(path))) throw new InputError("excluded");
                if (kind === "directory") allowDirectory(path);
              } else {
                allowSourceDirectory(path, kind);
              }
            }, true);
            if (actual.kind === "directory") walk(actual.path, depth + 1);
            else if (actual.kind === "file" && (purpose === "source" || actual.path !== manifestPath) &&
                eligibleMarkdown(entry.name) && eligibleMarkdown(basename(actual.path))) {
              // Alias routes can establish registry location even when the
              // actual file has already been inspected through another name.
              if (purpose === "catalog" && entry.name === "registry.md" && dirname(actual.path) === directory) {
                registryRoutes.add(actual.path);
              }
              // A reserved alias carries its own representation role. It
              // cannot stand in for the ordinary concept at the actual path.
              if (!catalogWalk && reservedDocument(entry.name) && !reservedDocument(basename(actual.path))) {
                inspectFile(actual.path, route);
                continue;
              }
              if (files.has(actual.path)) continue;
              files.add(actual.path);
              inspectFile(actual.path);
            }
          } catch (error) {
            if (!(error instanceof InputError)) throw error;
            if (error.kind === "excluded") continue;
            if (remaining < 0 || reads < 0) throw error;
            unavailable(error.message, route);
          }
        }
      } finally {
        active.delete(directory);
      }
    }

    try {
      walk(floor, 0);
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      unavailable(error.message, floor);
    }
  }

  walkMarkdown(catalog, "catalog", inspect, (reason, path) => incomplete(reason, location(root, path, "CATALOG")));
  for (const [path, document] of pendingRegistry) {
    if (!registryRoutes.has(path)) assessEntry(path, document);
  }
  for (const duplicates of observed.values()) {
    if (duplicates.length < 2) continue;
    for (const artifact of duplicates) {
      finding(evidence, "duplicateUnit", "Distinct catalog entries repeat a unit identity.", artifact);
    }
  }
  checkAdvertisements(manifest, eligible, complete, evidence);
  /**
   * Resolve a base-relative assertion for document probes. Bundle membership
   * is assessed later and cannot change containment or the selected base.
   */
  let sourceScope: string;
  try {
    if (!selectedId) throw new InputError("unavailable");
    const requested = localComponents(sourceRoot ?? ".");
    if (!requested) throw new InputError("outside");
    const actual = resolveLocal(root, root, requested, spend, allowSourceDirectory);
    if (actual.kind !== "directory") throw new InputError("type");
    sourceScope = actual.path;
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    evidence.limitations.push({ capability: "FAK",
      reason: `Reverse source scope could not be established for the selected base. ${error.message}` });
    evidence.limitations.push({ capability: "OKF", reason: "Applicable managed-source documents could not be discovered." });
    return;
  }

  if (sourceScope !== root) {
    const artifact = location(root, sourceScope, "MANAGED_SOURCE");
    evidence.limitations.push({ capability: "OKF", reason: "Applicable managed-source documents outside the source root remain unverified." });
    evidence.limitations.push({ capability: "FAK",
      reason: "Reverse managed-source discovery is limited to the operator's source root. Work outside it remains unverified.",
      ...(artifact && { location: artifact }) });
  }
  const index = indexDesignations(designations);

  /** Use the existing limitation channel for unknown ownership or coverage. */
  function reverseUnverified(reason: string, path: string, discovery = false): void {
    const artifact = location(root, path, "MANAGED_SOURCE");
    evidence.limitations.push({ capability: "FAK", reason: `Reverse managed-source assessment: ${reason}`,
      ...(artifact && { location: artifact }) });
    if (discovery) evidence.limitations.push({ capability: "OKF", reason: `Managed-source discovery: ${reason}`,
      ...(artifact && { location: artifact }) });
  }

  /**
   * A document probe concerns its verified destination. Check hidden
   * components from the selected base, including any above the source root.
   * Inspect the outer components first so a known exclusion does not require
   * additional bundle probes deeper in an excluded subtree.
   */
  function reportDocumentBundleRestriction(path: string, displayPath: string): boolean {
    let componentPath = root;
    let restriction: BundleRestriction | undefined;
    for (const component of relative(root, path).split(sep)) {
      componentPath = join(componentPath, component);
      restriction = hiddenComponentRestriction(componentPath) ?? restriction;
      if (restriction === "bundleExcluded") break;
    }
    if (!restriction) return false;
    const artifact = location(root, displayPath, "MANAGED_SOURCE");
    if (restriction === "bundleExcluded") {
      const disclosure = "Hidden paths outside an established OKF bundle are excluded from bundle membership.";
      if (evidence.scope && !evidence.scope.description.includes(disclosure)) evidence.scope.description += ` ${disclosure}`;
      return true;
    }
    evidence.limitations.push({ capability: "OKF", reason: new InputError(restriction).message,
      ...(artifact && { location: artifact }) });
    return true;
  }

  walkMarkdown(sourceScope, "source", (path, reservedAlias) => {
    spendRead();
    const displayPath = reservedAlias ?? path;
    let document;
    try {
      const needsBody = !reservedDocument(basename(displayPath)) && !inspected.native.has(path);
      document = readResolvedFile(path, (fd, linkCount) => ({
        ...readConcept(fd, sourceMarker, budget, needsBody ? "applicable" : "metadata"), linkCount,
      }));
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      // Per-document read and parse limits leave the separate path check available.
      reverseUnverified(error.message, displayPath, true);
      reportDocumentBundleRestriction(path, displayPath);
      return;
    }
    const { frontmatter, parsed, marked, body, linkCount } = document;
    if (frontmatter.kind === "unmarked") return;
    if (frontmatter.kind === "unfinished" && marked) {
      finding(evidence, "sourceRecord", "The marked source has no closing --- line.", location(root, displayPath, "MANAGED_SOURCE"));
    }
    if (!parsed || frontmatter.kind !== "yaml") {
      reverseUnverified("The source marker could not be established.", displayPath, true);
      reportDocumentBundleRestriction(path, displayPath);
      return;
    }

    if (!marked) {
      if (!parsed.mapping || parsed.incomplete || parsed.logicalInvalid || parsed.syntaxInvalid) {
        reverseUnverified("The source marker could not be established.", displayPath, true);
        reportDocumentBundleRestriction(path, displayPath);
      }
      return;
    }
    const artifact = location(root, displayPath, "MANAGED_SOURCE");
    if (reservedDocument(basename(displayPath))) {
      finding(evidence, "sourceRecord", "A reserved OKF index or log cannot declare a managed source.", artifact);
      reportDocumentBundleRestriction(path, displayPath);
      return;
    }
    if (!inspected.forward.has(path)) assessSourceMetadata(parsed, validators, evidence, artifact);
    if (!inspected.native.has(path)) {
      assessOkfConcept(parsed.mapping, body, evidence, artifact);
      inspected.native.add(path);
    }
    if (reportDocumentBundleRestriction(path, displayPath)) return;
    if (parsed.logicalInvalid || parsed.syntaxInvalid || parsed.incomplete || parsed.precisionUnconfirmed) {
      reverseUnverified("Managed-source metadata leaves dependent checks unconfirmed.", displayPath, true);
    }
    const id = identity(parsed.mapping?.[sourceMarker]);
    if (!id || parsed.incomplete) {
      reverseUnverified("The managed-source identity could not be established.", path);
      return;
    }

    // Entry into this callback requires the operator's asserted scope and
    // positively checked relevant boundaries. A match can close this source's
    // check even if some other catalog or source paths remain unavailable.
    const possible = index.get(id);
    if (possible?.matchedPaths.has(path)) return;
    // A link count can warn of alternate names. It supplies no path or
    // identity equivalence, so unmatched multiply linked files stay unknown.
    if (linkCount > 1n) {
      reverseUnverified("A multiply linked source has no verified designation at this path.", path);
      return;
    }
    if (!complete || unknownDesignations || possible?.unresolved || possible?.questionablePaths.has(path)) {
      reverseUnverified("The available catalog evidence cannot establish the absence of an eligible designation.", path);
      return;
    }
    finding(evidence, "orphan", "No eligible canonical catalog designation matches the owned managed source's destination and identity.", artifact);
  }, (reason, path) => reverseUnverified(reason, path, true));

}

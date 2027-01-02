/**
 * Orchestrate manifest and selected-catalog assessment. Selection and
 * bounded loading establish facts. Normative checks consume those facts,
 * then local policy is evaluated independently. Only this module declares
 * the outstanding FAK and OKF scope for this increment.
 */
import { isAbsolute, resolve } from "node:path";
import { assessCatalog } from "./catalog-assessment.js";
import type { ErrorObject } from "ajv";
import { contract, loadManifestValidator } from "./contract.js";
import { recordFinding, type DiagnosticKey } from "./diagnostics.js";
import { InputError, readConfigBytes, readManifest, selectDirectory } from "./local-input.js";
import { assessOkfConcept, markdownBudget, readConcept } from "./okf-assessment.js";
import { limits, type MarkdownLimits } from "./limits.js";
import { policySections, selectPolicy, type Policy } from "./policy.js";
import type { Evidence } from "./report.js";
import {
  decodeConfig, isMapping, parseBoundedYaml, unavailableNumber, unknownValue,
  type Mapping, type Value,
} from "./yaml-input.js";

export interface Invocation {
  basePath?: string;
  sourceRoot?: string;
  config?: string;
  strict?: boolean;
  failOnWarnings?: boolean;
  json?: boolean;
}

const manifestLocation = { path: "knowledge.md", artifactType: "MANIFEST" };
const marker = "x-fak-knowledge-base";

// SemVer permits leading zeros in alphanumeric prerelease identifiers and
// build metadata, but not in strictly numeric prerelease/core identifiers.
const coreNumber = "(?:0|[1-9][0-9]*)";
const prerelease = `(?:${coreNumber}|[0-9]*[A-Za-z-][0-9A-Za-z-]*)`;
const semver = new RegExp(
  `^${coreNumber}\\.${coreNumber}\\.${coreNumber}(?:-${prerelease}(?:\\.${prerelease})*)?(?:\\+[0-9A-Za-z-]+(?:\\.[0-9A-Za-z-]+)*)?(?![\\s\\S])`,
  "u",
);

/** Record a manifest fact or condition and attach the safe fixed locator. */
function add(evidence: Evidence, key: DiagnosticKey, message: string): void {
  recordFinding(evidence, { key, message, location: manifestLocation });
}

/** Short public scope display excludes absolute, control and escaping paths. */
function displayPath(path: string): string | undefined {
  if (isAbsolute(path) || /^(?:[A-Za-z]:|[\\/])/u.test(path) || /[\p{C}]/u.test(path) ||
      path.split(/[\\/]/u).includes("..")) return undefined;
  return path || ".";
}

/**
 * Locate opaque YAML values by JSON pointer. Ajv may receive this object to
 * find independent structural violations, but a report never claims that
 * validation of a pointer containing an opaque value is complete.
 */
function unavailablePointers(
  value: Value, prefix = "", found = new Map<string, "unknown" | "number">(),
): Map<string, "unknown" | "number"> {
  if (value === unknownValue) found.set(prefix, "unknown");
  else if (value === unavailableNumber) found.set(prefix, "number");
  else if (Array.isArray(value)) {
    value.forEach((item, index) => unavailablePointers(item, `${prefix}/${index}`, found));
  } else if (isMapping(value)) {
    for (const [key, child] of Object.entries(value)) {
      unavailablePointers(child, `${prefix}/${key.replace(/~/gu, "~0").replace(/\//gu, "~1")}`, found);
    }
  }
  return found;
}

/**
 * In partial evidence report only the pinned schema's local checks at
 * reliable pointers. Required/additional property errors inspect key
 * presence in a known map. No conclusion from comparisons at opaque values.
 */
function independentError(error: ErrorObject, unavailable: ReadonlyMap<string, "unknown" | "number">): boolean {
  if (!unavailable.size) return true;
  if (!["required", "additionalProperties", "type", "minLength", "pattern", "const"].includes(error.keyword)) {
    return false;
  }
  const pointer = error.instancePath;
  for (const [path, kind] of unavailable) {
    if (pointer !== path && !pointer.startsWith(`${path}/`)) continue;
    // A number with unknown magnitude still violates a nonnumeric type.
    return pointer === path && kind === "number" && error.keyword === "type" &&
      ["string", "object", "array", "boolean", "null"].includes(error.params.type);
  }
  return true;
}

// Output only named fields from the pinned schema, never arbitrary keys,
// raw JSON pointers, path values, or Ajv's exception text.
const publicFields = new Set([
  "attributes", "catalog", "contract_version", "description", "id",
  "home", "home.id", "vocabulary", "vocabulary.id", "feedback",
  "feedback.location", "feedback.guidance", "feedback.instructions",
  "feedback.instructions.id", "attribution", "attribution.organization",
  "attribution.maintainer", "title",
]);

/** Explain a supported schema failure using only fixed fields and text. */
function describeSchemaError(error: ErrorObject): string {
  const parent = error.instancePath.slice(1);
  const name = (error.keyword === "required"
    ? (parent ? `${parent}/` : "") + error.params.missingProperty
    : parent).replaceAll("/", ".");
  const field = publicFields.has(name) ? `Manifest field "${name}"` : "The manifest record";
  if (error.keyword === "required") return `${field} is required.`;
  if (error.keyword === "additionalProperties") return `${field} contains an unsupported property. Check the names allowed by the manifest schema.`;
  if (error.keyword === "type" && error.params.type === "string") return `${field} must be a string.`;
  if (error.keyword === "type" && error.params.type === "object") return `${field} must be a mapping.`;
  if (error.keyword === "minLength") return `${field} must contain text.`;
  if (error.keyword === "pattern" && name === "catalog") return `${field} must be a portable relative path.`;
  if (error.keyword === "pattern" && (name === "id" || name.endsWith(".id"))) {
    return `${field} must contain a valid descriptor and identity separated by a period.`;
  }
  return `${field} does not match the pinned manifest schema.`;
}

/**
 * Check role, declaration and projection independently where possible. The
 * schema is selected only for the exact supported SemVer. If local assets
 * fail, already established envelope and YAML findings remain in evidence.
 */
function assessManifest(metadata: Mapping, evidence: Evidence): void {
  const fa = metadata[marker];
  if (metadata.type !== "Knowledge Base" && metadata.type !== unknownValue) {
    add(evidence, "envelope", "The marked manifest must declare the Knowledge Base document type.");
  }
  if (!isMapping(fa)) {
    if (fa !== unknownValue) add(evidence, "envelope", "The manifest marker must contain a mapping.");
    return;
  }

  const record: Mapping = Object.assign(Object.create(null), fa);
  for (const field of ["title", "description"]) {
    if (Object.hasOwn(record, field)) {
      add(evidence, "envelope", `The manifest repeats its outer ${field} inside the FAK mapping.`);
      delete record[field];
    }
    const outer = metadata[field];
    if (outer !== undefined) record[field] = outer;
  }

  const version = fa.contract_version;
  if (version === unknownValue) return;
  if (typeof version !== "string" || !semver.test(version)) {
    add(evidence, "version", "The manifest must declare a well-formed SemVer contract_version.");
    return;
  }
  evidence.specification = { contractVersion: version };
  if (version !== contract.contractVersion) {
    add(evidence, "unsupported", "The declared FAK version is unsupported. Version-dependent checks are unconfirmed.");
    return;
  }

  let validate;
  try {
    validate = loadManifestValidator();
    evidence.specification = contract;
  } catch {
    add(evidence, "assets", "The installed manifest schema could not be verified or loaded. Reinstall fak-conform and retry.");
    return;
  }
  const unavailable = unavailablePointers(record);
  if (!validate(record)) {
    for (const error of validate.errors ?? []) {
      if (!independentError(error, unavailable)) continue;
      add(evidence, "structure", describeSchemaError(error));
    }
  }
}

/**
 * Read and assess only the declared root candidate. Return metadata for
 * embedded policy only after obtaining a usable mapping for a marked file.
 */
function inspectManifest(root: string, sourceRoot: string | undefined, evidence: Evidence, configured: MarkdownLimits): Mapping | undefined {
  const budget = markdownBudget(configured);
  const inspected = readManifest(root, (fd, path) => ({
    ...readConcept(fd, marker, budget, "required"), path,
  }));
  if (!inspected) {
    add(evidence, "manifestEntry", "The selected root has no exact knowledge.md entry. Check the filename or choose the intended root with --base-path.");
    return undefined;
  }
  const { frontmatter, parsed, marked, body, path: manifestPath } = inspected;
  if (frontmatter.kind === "unmarked") {
    add(evidence, "envelope", "knowledge.md must contain an x-fak-knowledge-base marker in its YAML frontmatter.");
    return undefined;
  }
  if (frontmatter.kind === "unfinished") {
    add(evidence, "yaml", "The manifest frontmatter has no closing --- line.");
    add(evidence, "read", "Required manifest record evidence is unavailable without the closing delimiter.");
    return undefined;
  }
  if (!parsed) return undefined;
  assessOkfConcept(parsed.mapping, body, evidence, manifestLocation);
  if (parsed.incomplete) add(evidence, "read", "YAML inspection reached a local processing limit.");
  if (!marked) {
    if (parsed.syntaxInvalid || parsed.logicalInvalid || parsed.incomplete || !parsed.mapping) {
      add(evidence, "read", "The presence of the FAK manifest marker could not be established.");
    } else {
      add(evidence, "envelope", "knowledge.md must contain an x-fak-knowledge-base marker in its YAML frontmatter.");
    }
    return undefined;
  }
  if (parsed.syntaxInvalid || parsed.logicalInvalid) {
    add(evidence, "yaml", "Check knowledge.md for valid YAML 1.2 Core frontmatter with unique string keys and finite, acyclic logical values.");
    evidence.limitations.push({ capability: "FAK", reason: "Invalid manifest metadata leaves dependent checks unconfirmed.", location: manifestLocation });
    evidence.limitations.push({ capability: "OKF", reason: "Invalid manifest metadata leaves native checks unconfirmed.", location: manifestLocation });
  }
  if (parsed.precisionUnconfirmed) {
    add(evidence, "precision", "A YAML number exceeds the available range or precision. Checks that need its exact value remain unconfirmed.");
  }
  if (parsed.mapping) {
    assessManifest(parsed.mapping, evidence);
    const declaration = parsed.mapping[marker];
    if (isMapping(declaration) && evidence.specification?.contractVersion === contract.contractVersion) {
      assessCatalog(root, manifestPath, declaration, evidence, budget, sourceRoot);
      evidence.assessed = { fak: true, okf: true };
    } else {
      evidence.limitations.push({ capability: "FAK", reason: "Catalog assessment requires a supported manifest declaration." });
    }
  }
  return parsed.logicalInvalid ? undefined : parsed.mapping;
}

/** Extract only the authorized policy node from a reliably parsed mapping. */
function embeddedPolicy(metadata: Mapping): Value | undefined {
  const fa = metadata[marker];
  if (fa === unknownValue) return unknownValue;
  if (!isMapping(fa)) return undefined;
  const attributes = fa.attributes;
  if (attributes === unknownValue) return unknownValue;
  return isMapping(attributes) ? attributes["fak-conform"] : undefined;
}

/**
 * Read and validate explicit configuration once before dependent assessment.
 * Its resource namespace is operator-only. A rejected file leaves its policy
 * unavailable and blocks body reads while permitting independently bounded
 * metadata assessment.
 */
interface OperatorConfiguration {
  policy?: Policy;
  markdown: MarkdownLimits;
  reason?: string;
}

/** Prepare one atomic operator configuration, including its resource and policy namespaces. */
function loadOperatorConfiguration(path: string, gate: boolean, evidence: Evidence): OperatorConfiguration {
  const blockedMarkdown: MarkdownLimits = {
    markdownStructureBytes: limits.markdownStructureBytes,
    collectionMarkdownBytes: 0,
  };
  try {
    const parsed = parseBoundedYaml(decodeConfig(readConfigBytes(resolve(path))));
    const data = parsed.mapping;
    if (!data || parsed.syntaxInvalid || parsed.logicalInvalid || parsed.incomplete || parsed.precisionUnconfirmed) {
      return { markdown: blockedMarkdown, reason: "The operator configuration must be a readable YAML 1.2 mapping within processing limits." };
    }
    if (Object.keys(data).some((key) => key !== "limits" && !policySections.includes(key))) {
      return { markdown: blockedMarkdown, reason: "Operator configuration permits only common, validate, lint and limits sections." };
    }
    const configured = data.limits;
    const markdown: MarkdownLimits = {
      markdownStructureBytes: limits.markdownStructureBytes,
      collectionMarkdownBytes: limits.collectionMarkdownBytes,
    };
    if (configured !== undefined) {
      if (!isMapping(configured) || Object.keys(configured).some((key) =>
        key !== "markdownStructureBytes" && key !== "collectionMarkdownBytes")) {
        return { markdown: blockedMarkdown, reason: "Operator limits must contain only markdownStructureBytes and collectionMarkdownBytes." };
      }
      for (const key of ["markdownStructureBytes", "collectionMarkdownBytes"] as const) {
        const value = configured[key];
        if (value === undefined) continue;
        if (typeof value !== "number" || !Number.isSafeInteger(value) || value <= 0) {
          return { markdown: blockedMarkdown, reason: "Operator Markdown limits must be positive safe-integer byte counts." };
        }
        markdown[key] = value;
      }
    }
    // Keep resource selection out of suppression policy. The same parsed
    // mapping supplies both kinds of configuration. Evaluate policy once.
    const policyData: Mapping = Object.create(null);
    for (const key of policySections) {
      if (data[key] !== undefined) policyData[key] = data[key];
    }
    const policy = selectPolicy("EXPLICIT", gate, policyData, evidence);
    return policy ? { markdown, policy } :
      { markdown: blockedMarkdown, reason: "Check the operator configuration's common.suppress, validate.suppress and lint.suppress lists." };
  } catch (error) {
    if (error instanceof InputError) return { markdown: blockedMarkdown, reason: `Operator configuration. ${error.message}` };
    if (error instanceof TypeError && (error as NodeJS.ErrnoException).code === "ERR_ENCODING_INVALID_ENCODED_DATA") {
      return { markdown: blockedMarkdown, reason: "Save the operator configuration as UTF-8 and retry." };
    }
    throw error;
  }
}

/** Apply prepared explicit policy or select embedded policy after collecting facts. */
function applyPolicy(
  invocation: Invocation, evidence: Evidence, metadata: Mapping | undefined, operator?: OperatorConfiguration,
): void {
  const gate = invocation.failOnWarnings ?? false;
  let failureReason: string | undefined;
  if (invocation.strict) {
    evidence.policy = selectPolicy("STRICT", gate, undefined, evidence);
  } else if (operator) {
    evidence.policy = operator.policy;
    failureReason = operator.reason;
  } else if (metadata) {
    evidence.policy = selectPolicy("EMBEDDED", gate, embeddedPolicy(metadata), evidence);
  }

  if (!evidence.policy) {
    const reason = failureReason ?? (invocation.config !== undefined || metadata
      ? "Check the configuration's common.suppress, validate.suppress and lint.suppress lists. Use supported sections and eligible diagnostic identifiers."
      : "Embedded configuration remains unconfirmed until the manifest can be inspected.");
    // An invalid operator file or readable embedded policy is an observed
    // config failure. A missing manifest merely leaves embedded policy unknown.
    if (invocation.config !== undefined || metadata) {
      recordFinding(evidence, { key: "config", message: reason });
    }
    evidence.limitations.push({ capability: "INVOCATION", reason });
  }
}

/**
 * Assess exactly one operator selection. A failed manifest read does not
 * erase established root scope. Limitations disclose mandatory work that
 * remains unconfirmed. The caller runs eligible lint after policy is established.
 */
export function assess(invocation: Invocation, evidence: Evidence): void {
  const absolute = resolve(invocation.basePath ?? ".");
  let metadata: Mapping | undefined;
  const operator = invocation.config !== undefined ?
    loadOperatorConfiguration(invocation.config, invocation.failOnWarnings ?? false, evidence) : undefined;
  try {
    const root = selectDirectory(absolute);
    const toDisplay = displayPath(invocation.basePath ?? ".");
    evidence.scope = {
      kind: "LOCAL_BASE",
      description: "The selected local base, its declared catalog, and applicable managed-source relationships. Reference and redirect target resolution is outside scope.",
      ...(toDisplay && { basePath: toDisplay }),
    };
    metadata = inspectManifest(root, invocation.sourceRoot, evidence, operator?.markdown ?? limits);
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    if (evidence.scope) {
      if (error.kind === "encoding") add(evidence, "yaml", "The manifest has invalid UTF-8.");
      add(evidence, error.kind === "manifestKind" ? "manifestEntry" : "read", error.message);
    } else recordFinding(evidence, { key: "root", message: error.message });
  }

  if (!evidence.scope) {
    if (operator?.reason) {
      recordFinding(evidence, { key: "config", message: operator.reason });
      evidence.limitations.push({ capability: "INVOCATION", reason: operator.reason });
    }
    evidence.limitations.push({ capability: "INVOCATION", reason: "The selected local base could not be established." });
    return;
  }
  if (evidence.specification?.contractVersion !== contract.contractVersion) {
    evidence.limitations.push({ capability: "FAK", reason: "Catalog and managed-source assessment need supported manifest evidence." });
  }
  for (const blocking of evidence.findings.filter(({ key }) => ["manifestEntry", "read", "precision", "assets", "unsupported"].includes(key))) {
    evidence.limitations.unshift(
      { capability: "FAK", reason: blocking.message, ...(blocking.location && { location: blocking.location }) },
    );
    // Asset availability and unsupported FAK versions do not undo observed
    // OKF representation facts. Missing or incomplete evidence affects both.
    if (["manifestEntry", "read", "precision"].includes(blocking.key)) {
      evidence.limitations.unshift({ capability: "OKF", reason: blocking.message });
    }
  }
  // An absent manifest supplies no default policy. An explicit policy or
  // strict can still be established independently after root selection.
  applyPolicy(invocation, evidence, metadata, operator);
}

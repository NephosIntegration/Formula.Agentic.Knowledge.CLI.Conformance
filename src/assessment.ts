/**
 * Orchestrate the approved invocation-to-manifest slice. Selection and
 * bounded loading establish facts. Manifest checks consume those facts,
 * then local policy is evaluated independently. Only this module declares
 * the outstanding FAK and OKF scope for this increment.
 */
import { isAbsolute, resolve } from "node:path";
import type { ErrorObject } from "ajv";
import { contract, loadManifestValidator } from "./contract.js";
import { type DiagnosticKey } from "./diagnostics.js";
import { hasExactManifest, inDirectory, inRegularFile, InputError, readConfigBytes } from "./local-input.js";
import { selectPolicy } from "./policy.js";
import type { Evidence } from "./report.js";
import {
  decodeConfig, isMapping, parseBoundedYaml, readFrontmatter, unknownValue,
  type Mapping, type Value,
} from "./yaml-input.js";

export interface Invocation {
  basePath?: string;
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
  evidence.findings.push({ key, message, location: manifestLocation });
}

/** Short public scope display excludes absolute, control and escaping paths. */
function displayPath(path: string): string | undefined {
  if (isAbsolute(path) || /^[A-Za-z]:/u.test(path) || /[\p{C}]/u.test(path) ||
      path.split(/[\\/]/u).includes("..")) return undefined;
  return path || ".";
}

/**
 * Locate opaque YAML values by JSON pointer. Ajv may receive this object to
 * find independent structural violations, but a report never claims that
 * validation of a pointer containing an opaque value is complete.
 */
function unavailablePointers(value: Value, prefix = "", found = new Set<string>()): Set<string> {
  if (value === unknownValue) found.add(prefix);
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
function independentError(error: ErrorObject, unavailable: Set<string>): boolean {
  if (!unavailable.size) return true;
  if (!["required", "additionalProperties", "type", "minLength", "pattern", "const"].includes(error.keyword)) {
    return false;
  }
  const pointer = error.instancePath;
  return ![...unavailable].some((path) => pointer === path || pointer.startsWith(`${path}/`));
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
    add(evidence, "assets", "The installed FAK manifest contract could not be verified and loaded.");
    return;
  }
  const unavailable = unavailablePointers(record);
  if (!validate(record)) {
    for (const error of validate.errors ?? []) {
      if (!independentError(error, unavailable)) continue;
      // The schema path and keyword are part of the verified bundle. Leave
      // input fragments, locations outside the base, and raw exception text out.
      add(evidence, "structure", `A projected FAK field violates ${error.schemaPath}.`);
    }
  }
}

/**
 * Read and assess only the declared root candidate. Return metadata for
 * embedded policy only after obtaining a usable mapping for a marked file.
 */
function inspectManifest(fd: number, absolute: string, evidence: Evidence): Mapping | undefined {
  if (!hasExactManifest(fd, absolute)) {
    add(evidence, "missing", "The selected directory has no exact knowledge.md entry.");
    return undefined;
  }
  const frontmatter = inRegularFile(fd, absolute, "knowledge.md", readFrontmatter);
  if (frontmatter.kind === "unmarked") {
    add(evidence, "missing", "The exact-name file did not establish a marked FAK manifest.");
    return undefined;
  }
  if (frontmatter.kind !== "yaml") {
    add(evidence, "read", "The manifest candidate does not provide complete frontmatter evidence.");
    return undefined;
  }
  const parsed = parseBoundedYaml(frontmatter.text);
  const marked = parsed.marked || (parsed.mapping !== undefined && Object.hasOwn(parsed.mapping, marker));
  if (parsed.incomplete) add(evidence, "read", "YAML inspection reached a local processing limit.");
  if (!marked) {
    if (parsed.syntaxInvalid || parsed.logicalInvalid || parsed.incomplete || !parsed.mapping) {
      add(evidence, "read", "The presence of the FAK manifest marker could not be established.");
    } else {
      add(evidence, "missing", "The exact-name file did not establish a marked FAK manifest.");
    }
    return undefined;
  }
  if (parsed.syntaxInvalid || parsed.logicalInvalid) {
    add(evidence, "yaml", "The marked manifest violates YAML 1.2 Core or FAK logical data rules.");
  }
  if (parsed.precisionUnconfirmed) {
    add(evidence, "precision", "A YAML number cannot be represented exactly. Dependent checks are unconfirmed.");
  }
  if (parsed.mapping) assessManifest(parsed.mapping, evidence);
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
 * Establish policy after normative facts so bad operator config cannot erase
 * a reliably observed manifest violation. Explicit YAML replaces embedded
 * policy wholly, while strict does not inspect embedded tool settings.
 */
function applyPolicy(invocation: Invocation, evidence: Evidence, metadata: Mapping | undefined): void {
  const gate = invocation.failOnWarnings ?? false;
  if (invocation.strict) {
    evidence.policy = selectPolicy("STRICT", gate, undefined, evidence.findings);
  } else if (invocation.config !== undefined) {
    try {
      const parsed = parseBoundedYaml(decodeConfig(readConfigBytes(resolve(invocation.config))));
      if (parsed.mapping && !parsed.syntaxInvalid && !parsed.logicalInvalid &&
          !parsed.incomplete && !parsed.precisionUnconfirmed) {
        evidence.policy = selectPolicy("EXPLICIT", gate, parsed.mapping, evidence.findings);
      }
    } catch (error) {
      if (!(error instanceof InputError || error instanceof TypeError)) throw error;
    }
  } else if (metadata) {
    evidence.policy = selectPolicy("EMBEDDED", gate, embeddedPolicy(metadata), evidence.findings);
  }

  if (!evidence.policy) {
    const reason = "The effective configuration could not be established within the local scope and limits.";
    // An invalid operator file or readable embedded policy is an observed
    // config failure. A missing manifest merely leaves embedded policy unknown.
    if (invocation.config !== undefined || metadata) {
      evidence.findings.push({ key: "config", message: reason });
    }
    evidence.limitations.push({ capability: "INVOCATION", reason });
  }
}

/**
 * Assess exactly one operator selection. A failed manifest read does not
 * erase established root scope. Limitations disclose mandatory work that
 * remains beyond the first slice even on a successful manifest assessment.
 */
export function assess(invocation: Invocation, evidence: Evidence): void {
  const absolute = resolve(invocation.basePath ?? ".");
  let metadata: Mapping | undefined;
  try {
    inDirectory(absolute, (fd) => {
      const toDisplay = displayPath(invocation.basePath ?? ".");
      evidence.scope = {
        kind: "LOCAL_BASE",
        description: "The selected local directory. Assessment is limited to manifest evidence.",
        ...(toDisplay && { basePath: toDisplay }),
      };
      metadata = inspectManifest(fd, absolute, evidence);
    });
  } catch (error) {
    if (!(error instanceof InputError)) throw error;
    if (evidence.scope) add(evidence, "read", error.message);
    else evidence.findings.push({ key: "root", message: error.message });
  }

  if (!evidence.scope) {
    evidence.limitations.push({ capability: "INVOCATION", reason: "The selected local base could not be established." });
    return;
  }
  evidence.limitations.push(
    { capability: "FAK", reason: "Required catalog, membership and relationship assessment remains unconfirmed." },
    { capability: "OKF", reason: "Applicable OKF assessment beyond the inspected representation remains unconfirmed." },
  );
  const blocking = evidence.findings.find(({ key }) => ["missing", "read", "precision", "assets", "unsupported"].includes(key));
  if (blocking) {
    evidence.limitations.unshift(
      { capability: "FAK", reason: blocking.message, ...(blocking.location && { location: blocking.location }) },
    );
    // Asset availability and unsupported FAK versions do not undo observed
    // OKF representation facts. Missing or incomplete evidence affects both.
    if (["missing", "read", "precision"].includes(blocking.key)) {
      evidence.limitations.unshift({ capability: "OKF", reason: blocking.message });
    }
  }
  // An absent manifest supplies no default policy. An explicit policy or
  // strict can still be established independently after root selection.
  applyPolicy(invocation, evidence, metadata);
}

/**
 * Canonical diagnostic definitions for assessment. A new check
 * registers its stable identifier, trigger, classification and policy here.
 * Occurrences provide context and reference a definition key. Future
 * knowledge generation can use this registry without inspecting call sites.
 */
import type { Evidence } from "./report.js";

type Origin = "COMMON" | "VALIDATE" | "LINT";
type Category = "OPERATIONAL" | "NORMATIVE" | "ADVISORY";

function definition(
  type: Origin, category: Category, suffix: string, trigger: string,
  severity: "ERROR" | "WARNING" = "ERROR",
) {
  return Object.freeze({
    code: `FAK-${type}-${category}-${suffix}`,
    type, category, severity, suppressible: category !== "OPERATIONAL", trigger,
  });
}

export const diagnostics = Object.freeze({
  invocation: definition("COMMON", "OPERATIONAL", "INVALID_INVOCATION",
    "The executable cannot accept or interpret the supplied invocation."),
  config: definition("COMMON", "OPERATIONAL", "INVALID_CONFIGURATION",
    "The effective policy is invalid or its required evidence is unavailable."),
  root: definition("VALIDATE", "OPERATIONAL", "BASE_UNAVAILABLE",
    "The operator-selected local directory cannot be established safely."),
  manifestEntry: definition("VALIDATE", "NORMATIVE", "INVALID_MANIFEST_ENTRY",
    "Reliable evidence establishes that the selected root lacks a valid exact-name manifest directory entry."),
  read: definition("VALIDATE", "OPERATIONAL", "MANIFEST_UNAVAILABLE",
    "The candidate cannot be read, classified, or assessed within safe processing limits."),
  precision: definition("VALIDATE", "OPERATIONAL", "NUMERIC_PRECISION_UNCONFIRMED",
    "A finite YAML number cannot be represented without changing its exact value."),
  version: definition("VALIDATE", "NORMATIVE", "INVALID_CONTRACT_VERSION",
    "A marked manifest lacks a valid SemVer declaration."),
  unsupported: definition("VALIDATE", "OPERATIONAL", "UNSUPPORTED_CONTRACT_VERSION",
    "A well-formed declaration does not select a supported contract snapshot."),
  assets: definition("VALIDATE", "OPERATIONAL", "CONTRACT_ASSETS_UNAVAILABLE",
    "Locally packaged schema assets cannot be verified or loaded."),
  yaml: definition("VALIDATE", "NORMATIVE", "INVALID_MANIFEST_YAML",
    "Recognized manifest frontmatter violates YAML or logical data requirements."),
  envelope: definition("VALIDATE", "NORMATIVE", "INVALID_MANIFEST_ENVELOPE",
    "The marked document has the wrong role or an invalid FAK projection envelope."),
  structure: definition("VALIDATE", "NORMATIVE", "INVALID_MANIFEST_RECORD",
    "The manifest's reliable projected facts violate a pinned schema constraint."),
  catalogRoute: definition("VALIDATE", "NORMATIVE", "INVALID_CATALOG_ROUTE",
    "The declared catalog is reliably absent or cannot be a directory of the selected base."),
  catalogUnavailable: definition("VALIDATE", "OPERATIONAL", "CATALOG_EVIDENCE_UNAVAILABLE",
    "Required catalog or boundary evidence could not be established."),
  catalogYaml: definition("VALIDATE", "NORMATIVE", "INVALID_CATALOG_ENTRY_YAML",
    "A marked catalog entry violates YAML or logical data requirements."),
  entryRecord: definition("VALIDATE", "NORMATIVE", "INVALID_CATALOG_ENTRY_RECORD",
    "A marked catalog entry violates the pinned envelope or projected record constraints."),
  duplicateUnit: definition("VALIDATE", "NORMATIVE", "DUPLICATE_CATALOG_UNIT",
    "Distinct catalog records repeat a unit identity."),
  continuity: definition("VALIDATE", "NORMATIVE", "INVALID_UNIT_CONTINUITY",
    "A declared target has an invalid encoded identity or changes the entry's unit identity."),
  advertisement: definition("VALIDATE", "NORMATIVE", "ADVERTISED_UNIT_NOT_FOUND",
    "An advertised unit has no eligible canonical or reference entry in the inspected catalog."),
  sourceUnavailable: definition("VALIDATE", "OPERATIONAL", "MANAGED_SOURCE_UNAVAILABLE",
    "Forward evidence could not establish access to or interpretation of a managed source."),
  sourceRecord: definition("VALIDATE", "NORMATIVE", "INVALID_MANAGED_SOURCE_RECORD",
    "A source designation reuses the unit identity or the inspected source violates the pinned representation."),
  sourceMismatch: definition("VALIDATE", "NORMATIVE", "MANAGED_SOURCE_ID_MISMATCH",
    "The inspected managed source has a different identity component from the designation."),
  orphan: definition("VALIDATE", "NORMATIVE", "ORPHANED_MANAGED_SOURCE",
    "An owned managed source has no eligible canonical designation matching its actual destination and identity."),
  okfUri: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_URI_REFERENCE",
    "An applicable native OKF URI-reference field or Markdown link has invalid syntax."),
  okfTimestamp: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_TIMESTAMP",
    "An applicable native OKF timestamp violates the pinned RFC 3339 forms."),
  okfActor: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_ACTOR",
    "An applicable actor does not use either pinned OKF actor representation."),
  okfRuntime: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_COMPUTATION_RUNTIME",
    "An Attested Computation lacks a valid required runtime."),
  okfParameter: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_COMPUTATION_PARAMETER",
    "A complete computation parameter has invalid name, type or required representation."),
  okfReceipt: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_EXECUTOR_RECEIPT",
    "A supplied executor receipt does not list its returned field names."),
  okfUtf8: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_UTF8",
    "An applicable Markdown representation contains invalid UTF-8."),
  okfComputationForms: definition("VALIDATE", "NORMATIVE", "CONFLICTING_OKF_COMPUTATION_FORMS",
    "An Attested Computation supplies both a computation path and an inline computation."),
  okfIndex: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_INDEX_STRUCTURE",
    "An established index role violates the pinned section or frontmatter requirements."),
  okfLog: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_LOG_STRUCTURE",
    "An established log role violates the pinned frontmatter, date or ordering requirements."),
  okfBundleMetadata: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_BUNDLE_METADATA",
    "Established bundle-root metadata violates applicable logical or native field requirements."),
  unknownSuppression: definition("COMMON", "ADVISORY", "UNKNOWN_SUPPRESSION_ID",
    "Effective policy names a well-formed diagnostic code outside the registry.", "WARNING"),
  lintDateOnly: definition("LINT", "ADVISORY", "OKF_DATE_ONLY_PROVENANCE",
    "An assessed generation or verification timestamp uses a permitted date-only value.", "WARNING"),
  lintEmptyIndex: definition("LINT", "ADVISORY", "OKF_INDEX_WITHOUT_ENTRIES",
    "An established index has sections but no recognized navigation entries.", "WARNING"),
  internal: definition("COMMON", "OPERATIONAL", "ASSESSMENT_INTERRUPTED",
    "An unexpected failure interrupted assessment."),
});

export type DiagnosticKey = keyof typeof diagnostics;
/** Generic reference to an artifact whose path is safe to include in a report. */
export type Artifact = { path: string; artifactType?: string };

/**
 * A finding locates the affected artifact and can separately identify the
 * declaration that made the check relevant. Both references are report data.
 */
export interface Finding {
  key: DiagnosticKey;
  message: string;
  location?: Artifact;
  context?: Artifact;
}

export const definitionsByCode = new Map<string, (typeof diagnostics)[DiagnosticKey]>(Object.values(diagnostics).map((entry) => [entry.code, entry]));

/** Record a raw detection once and notify the optional pre-policy observer. */
export function recordFinding(evidence: Evidence, finding: Finding): void {
  evidence.findings.push(finding);
  evidence.onFinding?.(finding);
}

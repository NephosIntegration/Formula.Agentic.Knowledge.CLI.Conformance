/**
 * Canonical diagnostic definitions for the foundation slice. A new check
 * registers its stable identifier, trigger, classification and policy here.
 * Occurrences provide context and reference a definition key. Future
 * knowledge generation can use this registry without inspecting call sites.
 */
type Origin = "COMMON" | "VALIDATE";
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
  okfDocument: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_DOCUMENT",
    "Reliable evidence establishes a violation of an applicable pinned OKF document requirement."),
  okfReserved: definition("VALIDATE", "NORMATIVE", "INVALID_OKF_RESERVED_FILE",
    "A reserved Markdown file violates the pinned requirements for its established bundle role."),
  unknownSuppression: definition("COMMON", "ADVISORY", "UNKNOWN_SUPPRESSION_ID",
    "Effective policy names a well-formed diagnostic code outside the registry.", "WARNING"),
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

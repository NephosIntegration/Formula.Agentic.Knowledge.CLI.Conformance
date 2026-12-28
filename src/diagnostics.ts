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
  missing: definition("VALIDATE", "OPERATIONAL", "MANIFEST_NOT_FOUND",
    "Reliable evidence does not establish an exact-name manifest for the root."),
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
  unknownSuppression: definition("COMMON", "ADVISORY", "UNKNOWN_SUPPRESSION_ID",
    "Effective policy names a well-formed diagnostic code outside the registry.", "WARNING"),
  internal: definition("COMMON", "OPERATIONAL", "ASSESSMENT_INTERRUPTED",
    "An unexpected failure interrupted assessment."),
});

export type DiagnosticKey = keyof typeof diagnostics;
export type Artifact = { path: string; artifactType?: string };

export interface Finding {
  key: DiagnosticKey;
  message: string;
  location?: Artifact;
}

export const definitionsByCode = new Map<string, (typeof diagnostics)[DiagnosticKey]>(Object.values(diagnostics).map((entry) => [entry.code, entry]));

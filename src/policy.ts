/**
 * Select and validate only the accepted manifest-level policy. Config input
 * reaches this module already parsed as safe logical data. Catalog and lint
 * policy remain outside this slice. Suppression changes reporting, never
 * normative assessment or assignment of diagnostic severity.
 */
import { definitionsByCode, diagnostics, type Finding } from "./diagnostics.js";
import { isMapping, type Value } from "./yaml-input.js";

export interface Policy {
  mode: "EMBEDDED" | "EXPLICIT" | "STRICT";
  failOnWarnings: boolean;
  suppressedCodes: ReadonlySet<string>;
}

const codePattern = /^FAK-(VALIDATE|LINT|COMMON)-(NORMATIVE|ADVISORY|OPERATIONAL)-[A-Z][A-Z0-9_]*(?![\s\S])/u;

/**
 * Validate both currently supported namespaces atomically. Explicit config
 * owns the whole policy, so unknown sections there are refused. Embedded
 * extension data outside the two active namespaces is ignored. A code in
 * the wrong namespace cannot suppress an occurrence in a different origin.
 */
export function selectPolicy(
  mode: Policy["mode"], failOnWarnings: boolean, data: Value | undefined, findings: Finding[],
): Policy | undefined {
  const suppressedCodes = new Set<string>();
  const unknown = new Set<string>();
  if (mode === "STRICT") return { mode, failOnWarnings, suppressedCodes };
  if (mode === "EMBEDDED" && data === undefined) return { mode, failOnWarnings, suppressedCodes };
  if (!isMapping(data)) return undefined;
  if (mode === "EXPLICIT" && Object.keys(data).some((key) => key !== "common" && key !== "validate")) {
    return undefined;
  }
  for (const scope of ["common", "validate"] as const) {
    const section = data[scope];
    if (section === undefined) continue;
    if (!isMapping(section) || Object.keys(section).some((key) => key !== "suppress")) return undefined;
    if (section.suppress === undefined) continue;
    if (!Array.isArray(section.suppress)) return undefined;
    for (const code of section.suppress) {
      if (typeof code !== "string" || !codePattern.test(code)) return undefined;
      const registered = definitionsByCode.get(code);
      if (!registered) {
        unknown.add(code);
      } else if (!registered.suppressible || registered.type !== scope.toUpperCase()) {
        return undefined;
      } else {
        suppressedCodes.add(registered.code);
      }
    }
  }

  // Emit after verifying the whole effective policy. Exclude raw input from
  // diagnostics and generate at most one occurrence per distinct unknown ID.
  for (const _code of unknown) {
    findings.push({
      key: "unknownSuppression",
      message: "The effective policy names an unregistered suppression identifier.",
    });
  }
  return { mode, failOnWarnings, suppressedCodes };
}

/** Scope suppression by registered identity and fail safely without policy. */
export function suppressed(finding: Finding, policy?: Policy): boolean {
  const definition = diagnostics[finding.key];
  return definition.suppressible && (policy?.suppressedCodes.has(definition.code) ?? false);
}

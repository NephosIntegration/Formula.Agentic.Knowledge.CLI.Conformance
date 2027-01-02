/**
 * Evaluate one final assessment report for terminal and JSON. Renderers
 * consume that report without recalculating suppression, status or counts.
 * Artifact references are carried into JSON even for suppressed occurrences.
 * See docs/requirements/report/README.md for the versioned contract.
 */
import { diagnostics, type Artifact, type Finding } from "./diagnostics.js";
import type { LintCandidate } from "./lint.js";
import { suppressed, type Policy } from "./policy.js";

export interface Evidence {
  findings: Finding[];
  onFinding?: (finding: Finding) => void;
  scope?: { kind: "LOCAL_BASE"; description: string; basePath?: string };
  specification?: { contractVersion: string; sourceRevision?: string; okfRevision?: string };
  policy?: Policy;
  lintRequested?: boolean;
  /** Compact parsed evidence exists only when lint was requested. */
  lintCandidates?: LintCandidate[];
  lintComplete?: true;
  /** Stages must affirmatively finish before their capability can complete. */
  assessed?: { fak: boolean; okf: boolean };
  limitations: { capability: "FAK" | "OKF" | "INVOCATION" | "LINT"; reason: string; location?: Artifact }[];
}

function capabilityComplete(evidence: Evidence, name: "FAK" | "OKF"): boolean {
  return !!evidence.assessed?.[name === "FAK" ? "fak" : "okf"] &&
    !evidence.limitations.some((limit) => limit.capability === name);
}

/**
 * Reuse the validation-only completion predicate for lint eligibility.
 * A lint-only gap affects the final report without undoing normative evidence.
 */
export function validationOutcome(evidence: Evidence) {
  const complete = capabilityComplete(evidence, "FAK") && capabilityComplete(evidence, "OKF") &&
    !!evidence.scope && !!evidence.policy && evidence.lintRequested !== undefined &&
    !evidence.limitations.some(({ capability }) => capability !== "LINT") &&
    !evidence.findings.some(({ key }) => diagnostics[key].category === "OPERATIONAL");
  const violation = evidence.findings.some(({ key }) => diagnostics[key].category === "NORMATIVE");
  return { complete, conformance: violation ? "NONCONFORMANT" : complete ? "CONFORMANT" : "UNDETERMINED" };
}

/** Explain non-complete states using the already established invocation evidence. */
function lintCapability(evidence: Evidence, validation: ReturnType<typeof validationOutcome>) {
  if (evidence.lintRequested === undefined) {
    return { status: "UNCONFIRMED", reason: "The invocation did not establish an eligible lint assessment." };
  }
  if (!evidence.lintRequested) return { status: "NOT_REQUESTED", reason: "The invocation did not select lint." };
  if (!validation.complete) return { status: "NOT_APPLICABLE", reason: "Required validation or invocation evidence is incomplete." };
  if (validation.conformance === "NONCONFORMANT") {
    return { status: "NOT_APPLICABLE", reason: "Validation established at least one normative violation." };
  }
  if (evidence.lintComplete) return { status: "COMPLETE" };
  return { status: "UNCONFIRMED", reason: "Eligible lint assessment did not finish." };
}

interface Counts { detected: number; suppressed: number; reported: number }
const newCounts = (): Counts => ({ detected: 0, suppressed: 0, reported: 0 });

/**
 * Use one occurrence list for every group and policy decision. Capability
 * completion requires a finished stage and no associated required evidence gap.
 */
export function evaluate(evidence: Evidence, toolVersion: string) {
  const occurrences = evidence.findings.map((finding) => {
    const { type, category, severity, code } = diagnostics[finding.key];
    return {
      code, type, category, severity, message: finding.message,
      suppressed: suppressed(finding, evidence.policy),
      ...(finding.location && { location: finding.location }),
      ...(finding.context && { context: finding.context }),
    };
  });
  const total = newCounts();
  const byType: Record<string, Counts> = {};
  const byCategory: Record<string, Counts> = {};
  const bySeverity: Record<string, Counts> = {};
  const byCode: Record<string, Counts> = {};
  for (const item of occurrences) {
    for (const counts of [
      total,
      byType[item.type] ??= newCounts(),
      byCategory[item.category] ??= newCounts(),
      bySeverity[item.severity] ??= newCounts(),
      byCode[item.code] ??= newCounts(),
    ]) {
      counts.detected++;
      if (item.suppressed) counts.suppressed++;
      else counts.reported++;
    }
  }
  const validation = validationOutcome(evidence);
  const { conformance } = validation;
  const lint = lintCapability(evidence, validation);
  const complete = validation.complete && lint.status !== "UNCONFIRMED";
  const limitations = lint.status === "UNCONFIRMED" && evidence.lintRequested === true
    ? [...evidence.limitations, { capability: "LINT", reason: lint.reason }]
    : evidence.limitations;
  const policyPassed = complete && !occurrences.some((item) => !item.suppressed &&
    (item.category === "NORMATIVE" || (item.severity === "WARNING" && evidence.policy?.failOnWarnings)));
  const exitCode = complete ? policyPassed ? 0 : 1 : 2;
  const firstReason = (capability: "FAK" | "OKF") =>
    evidence.limitations.find((limit) => limit.capability === capability)?.reason ??
    "The invocation did not establish the evidence needed for this assessment.";
  const capability = (name: "FAK" | "OKF") => capabilityComplete(evidence, name)
    ? { status: "COMPLETE" }
    : { status: "UNCONFIRMED", reason: firstReason(name) };

  return {
    toolVersion, reportVersion: "0.1.0-draft.1",
    ...(evidence.scope && { scope: evidence.scope }),
    ...(evidence.specification && { specification: evidence.specification }),
    ...(evidence.policy && {
      policy: { mode: evidence.policy.mode, failOnWarnings: evidence.policy.failOnWarnings },
    }),
    ...(evidence.lintRequested !== undefined && { lintRequested: evidence.lintRequested }),
    capabilities: {
      fak: capability("FAK"),
      okf: capability("OKF"),
      lint,
    },
    limitations,
    occurrences,
    summary: { complete, conformance, policyPassed, exitCode, total, byType, byCategory, bySeverity, byCode },
  };
}

/** Share safe artifact and message presentation between final and live diagnostics. */
export function diagnosticDetail(item: Omit<Finding, "key"> & { code: string }): string {
  const references = [item.location?.path, item.context && `via ${item.context.path}`].filter(Boolean).join(" ");
  const attribution = references ? ` (${references})` : "";
  return `${item.code}${attribution} — ${item.message}`;
}

/**
 * Render evaluated findings and limitations. Show a relationship's declaring
 * artifact after its location, and omit suppressed occurrence details entirely.
 */
export function terminal(report: ReturnType<typeof evaluate>): string {
  const { summary } = report;
  const counts = summary.total;
  const lines = [
    `FAK conformance ${summary.conformance}`,
    `Assessment ${summary.complete ? "complete" : "incomplete"} · Policy ${summary.policyPassed ? "passed" : "did not pass"} · Exit ${summary.exitCode}`,
    `Diagnostics ${counts.detected} detected, ${counts.suppressed} suppressed, ${counts.reported} reported`,
  ];
  if (report.scope) lines.push(report.scope.description);
  if (report.lintRequested) {
    const { status, reason } = report.capabilities.lint;
    lines.push(`Lint ${status}${reason ? ` — ${reason}` : ""}`);
  }
  for (const item of report.occurrences) {
    if (item.suppressed) continue;
    lines.push(`${item.severity} ${diagnosticDetail(item)}`);
  }
  for (const item of report.limitations) lines.push(`${item.capability} — ${item.reason}`);
  return lines.join("\n");
}

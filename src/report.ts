/**
 * Evaluate one final assessment report for terminal and JSON. Renderers
 * consume that report without recalculating suppression, status or counts.
 * Artifact references are carried into JSON even for suppressed occurrences.
 * See docs/requirements/report/README.md for the versioned contract.
 */
import { diagnostics, type Artifact, type Finding } from "./diagnostics.js";
import { suppressed, type Policy } from "./policy.js";

export interface Evidence {
  findings: Finding[];
  scope?: { kind: "LOCAL_BASE"; description: string; basePath?: string };
  specification?: { contractVersion: string; sourceRevision?: string; okfRevision?: string };
  policy?: Policy;
  lintRequested?: boolean;
  /** Stages must affirmatively finish before their capability can complete. */
  assessed?: { fak: boolean; okf: boolean };
  limitations: { capability: "FAK" | "OKF" | "INVOCATION"; reason: string; location?: Artifact }[];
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
  const capabilityComplete = (name: "FAK" | "OKF") =>
    !!evidence.assessed?.[name.toLowerCase() as "fak" | "okf"] &&
    !evidence.limitations.some((limit) => limit.capability === name);
  const complete = capabilityComplete("FAK") && capabilityComplete("OKF") && !!evidence.scope && !!evidence.policy &&
    evidence.lintRequested === false && evidence.limitations.length === 0 &&
    !occurrences.some(({ category }) => category === "OPERATIONAL");
  const knownViolation = occurrences.some(({ category }) => category === "NORMATIVE");
  // Finished normative checks alone cannot establish conformance for this
  // slice when required invocation evidence is missing.
  const conformance = knownViolation ? "NONCONFORMANT" : complete ? "CONFORMANT" : "UNDETERMINED";
  const policyPassed = complete && !occurrences.some((item) => !item.suppressed &&
    (item.category === "NORMATIVE" || (item.severity === "WARNING" && evidence.policy?.failOnWarnings)));
  const exitCode = complete ? policyPassed ? 0 : 1 : 2;
  const firstReason = (capability: "FAK" | "OKF") =>
    evidence.limitations.find((limit) => limit.capability === capability)?.reason ??
    "The invocation did not establish the evidence needed for this assessment.";
  const capability = (name: "FAK" | "OKF") => capabilityComplete(name)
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
      lint: evidence.lintRequested === false
        ? { status: "NOT_REQUESTED", reason: "The invocation did not select lint." }
        : { status: "UNCONFIRMED", reason: "The invocation did not establish an eligible lint assessment." },
    },
    limitations: evidence.limitations,
    occurrences,
    summary: { complete, conformance, policyPassed, exitCode, total, byType, byCategory, bySeverity, byCode },
  };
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
  for (const item of report.occurrences) {
    if (item.suppressed) continue;
    const references = [item.location?.path, item.context && `via ${item.context.path}`].filter(Boolean).join(" ");
    const attribution = references ? ` (${references})` : "";
    lines.push(`${item.severity} ${item.code}${attribution} — ${item.message}`);
  }
  for (const item of report.limitations) lines.push(`${item.capability} — ${item.reason}`);
  return lines.join("\n");
}

/**
 * Evaluate the two built-in advisories after the CLI establishes whole-base
 * eligibility. Candidates retain only the observations already produced by
 * native OKF validation. The pass reads no artifacts and applies no policy.
 */
import { recordFinding, type Artifact } from "./diagnostics.js";
import type { Evidence } from "./report.js";

export type LintCandidate = { location?: Artifact } & (
  { kind: "dates"; generatedDateOnly: boolean; verifiedDateOnly: boolean } |
  { kind: "emptyIndex" }
);

/** Finish the advisory stage only after consuming every inspected candidate. */
export function assessLint(evidence: Evidence, candidates: readonly LintCandidate[]): void {
  try {
    for (const candidate of candidates) {
      const location = candidate.location;
      if (candidate.kind === "dates") {
        const fields = [
          ...(candidate.generatedDateOnly ? ["generated.at"] : []),
          ...(candidate.verifiedDateOnly ? ["verified[].at"] : []),
        ].join(" and ");
        recordFinding(evidence, {
          key: "lintDateOnly", location,
          message: `OKF ${fields} uses date-only metadata. Use a date-time with its UTC offset when the exact time is known.`,
        });
      } else {
        recordFinding(evidence, {
          key: "lintEmptyIndex", location,
          message: "This OKF index has sections without navigation entries. Add entries when material is available.",
        });
      }
    }
    evidence.lintComplete = true;
  } catch {
    // Retain reliable detections. The report exposes eligible lint as
    // unconfirmed while preserving the completed normative result.
  }
}

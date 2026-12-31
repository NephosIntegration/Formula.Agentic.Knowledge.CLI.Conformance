# Increment 03A — Normative Coverage (completed first slice)

## Why

Merged Increment 02A and 02B assess catalog and managed-source integrity. The CLI-D030 remediation carries the inspected source and declaring entry as distinct references. At CLI main `91c6b86e8af7f0ba73c9002de3ebdf4b13a80e0a`, the CLI still unconditionally reports incomplete normative coverage. Opaque source selections add limitations even when declaration and source identity checks succeed.

## What changes

- Validate optional `source.selection` with the pinned FAK schema and preserve independent destination, identity and reverse-integrity checks. Disclose passage verification as outside the assessment without making it a completion blocker.
- Finish the applicable local FAK and native OKF document checks in the [coverage inventory](coverage.md). Discover exact authorized indexes, distinguish ordinary indexes from bundle evidence, and apply the relevant pinned rules.
- Preserve conservative incomplete reporting. Evidence-derived capability status, final completion and the exit-0 acceptance target remain in the approved [Increment 03B handoff](deferred-03b.md).
- Preserve bounded read-only assessment, independent findings, effective policy, suppression, report shape and CLI-D030 attribution. Keep rule outcomes and occurrences distinct under CLI-D033–034.

## Capabilities

- Modified `cli-invocation`, `manifest-assessment`, and `catalog-assessment`. Existing managed-source integrity and assessment-reporting contracts remain in force; their proposed completion deltas are deferred to 03B.
- Added `okf-representation` for the OKF document and conditional bundle-context obligations imposed by FAK.

## Impact and approval

This change proposes native TypeScript checks against the existing pins. It excludes remote retrieval, federation, other-base catalog inquiries, standalone OKF validation, consumer implementation, selector or adopter extension interpretation, lint, diagnostic knowledge generation, version notices, and release work. The [founder decisions](design.md#founder-decisions) settle D1–D5. The [lint candidates](lint-candidates.md) support a focused later increment under existing policy. The founder approved planning in PR #12 and authorized the first implementation slice in PR #13. This archival synchronizes only completed 03A behavior. The approved two-PR strategy and all outstanding 03B tasks and scenarios are preserved in the handoff. PR #13 remains open for founder review; archival does not authorize merging or starting 03B.

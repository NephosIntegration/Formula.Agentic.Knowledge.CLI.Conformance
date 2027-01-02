# Design

## Eligibility and evidence

Use the 03B validation-only completion predicate, including effective policy and required scope, and check raw normative findings before suppression. This implements the whole-base MVP option in CLI-D003. Artifact-level eligibility would require tracing successful dependencies and failures through catalog, source and bundle relationships. The existing stage evidence suffices for these first checks. A warning or its policy result has no bearing on eligibility.

Collect only the facts needed by these rules from existing validated metadata and index tokens when lint is requested. Hold candidate facts until the gate resolves. Use the established artifact location and the existing definition registry and finding pipeline. One finding per code per affected document or index is sufficient. When several metadata fields qualify in one document, identify the field names in the diagnostic without echoing source values. No file reread, additional parser, link resolution or additional discovery is needed.

## Candidate dispositions

| 03A candidate | Disposition for Increment 04 |
| --- | --- |
| Explicit bundle identification | Defer. A bare `index.md` is common in ordinary subdirectories. A future conditional suggestion needs a useful trigger independent of the filename. Preserve the existing OKF §8.1 recommendation as guidance. |
| Index entry descriptions | Defer. Correlating links to confirmed concepts and their descriptions would add cross-artifact matching. |
| Date-time for generation and verification | Include. Reuse accepted date-only values in applicable `generated.at` and `verified[].at` entries. Suggest an offset-bearing date-time when the exact time is known. |
| Ordinary Markdown inside an identified bundle | Defer. Intentional non-concept files are common, and wider inspection would add work beyond the selected evidence. |
| Missing computation | Defer. Attestability needs established computation-role evidence and a concrete operator use case. |
| Ambiguous provenance resource representation | Decline the heuristic. Path-like syntax alone cannot establish resource intent. |
| Incomplete optional metadata entries | Defer. Determining ignored entries across four metadata families adds scope and needs separate fixture coverage. |
| Index section without entries | Include. Use the existing section and Markdown list-link evidence in an established OKF index. Suggest adding navigation entries when material is available. |
| Multiple spellings of a managed destination | Defer. Cross-relationship comparison and remediation need separate handling for valid aliases and shared sources. |

Preserve the [original inventory](../archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/lint-candidates.md) and link these dispositions from the roadmap and assessment matrix through archival. Ungrouped index entries and competing computation forms remain in their existing normative paths.

## Policy and report

Extend the existing base-wide policy matcher to `lint.suppress` in the manifest and explicit file. Proposed compatibility choice: evaluate embedded lint settings only when lint is requested, so previously ignored embedded settings cannot break a plain validation run. Explicit files accept and validate the recognized lint section on all assessment invocations. Validate and common policy keep their existing behavior. Strict ignores embedded settings, explicit policy replaces them, and its prepared read and resource budgets remain in use. Defer catalog-entry policy across diagnostic types. The initial advisories concern documents directly and create no entry-specific occurrences. CLI-D029 still governs any future entry-local policy.

Derive normative conformance from the baseline evidence and raw normative occurrences. Then account for eligible lint completion before applying effective policy. A suppressed normative violation still blocks lint. A failure limited to eligible lint uses a LINT limitation and leaves the successful normative result established.

| Evidence with lint requested | Lint status | Conformance | Complete | Exit |
| --- | --- | --- | --- | --- |
| Required validation and eligible lint conclude, with no unsuppressed warning gated | COMPLETE | CONFORMANT | true | 0 |
| Same, with an unsuppressed gated warning | COMPLETE | CONFORMANT | true | 1 |
| Validation concludes with a violation, including a suppressed violation | NOT_APPLICABLE | NONCONFORMANT | true | 0 if policy passes, otherwise 1 |
| Required validation or invocation evidence is incomplete, with no known violation | NOT_APPLICABLE | UNDETERMINED | false | 2 |
| Required validation or invocation evidence is incomplete, with a known violation | NOT_APPLICABLE | NONCONFORMANT | false | 2 |
| Validation passes and eligible lint cannot conclude | UNCONFIRMED | CONFORMANT | false | 2 |

With a successful prerequisite and no applicable rule input, lint concludes with zero findings. With unknown invocation intent, keep existing startup reporting. Terminal exposes requested lint status and its reason when skipped or unconfirmed. JSON uses `lintRequested`, `capabilities.lint` and existing limitations and occurrences.

## Verbose diagnostics

Observe findings at collection time using one invocation-scoped callback. Emit stable code, safe message and established location/context when available. Use the existing safe diagnostic text and avoid raw document contents. Emit a small number of stage or eligibility messages through the same stderr writer. Final suppression, counts, stdout and exit continue through the existing report path. Exercise a detection while assessment is still in progress to distinguish streaming from a summary printed at the end.

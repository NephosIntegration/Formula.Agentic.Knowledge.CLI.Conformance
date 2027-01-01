# Design

## Evidence and completion

Build on the existing manifest, catalog, native OKF and managed-source paths. Trace early returns and prerequisites, reusing existing catalog completeness, discovery state, limitation records and invocation state. Record only the affirmative stage outcomes and facts needed for applicability, eligibility and completeness under CLI-D033–034. Derive FAK and native OKF independently: a completed check may pass or establish a failure; unresolved required applicability or evidence is unconfirmed. A decisive failure settles its own check, not unrelated dependent checks. Preserve independently established results. No diagnostic count establishes coverage; no per-rule ledger, mandatory check counters, scheduler or plugin framework is required.

Replace the unconditional capability limitations, shared capability derivation and always-false completion input together. Audit generalized gaps, early exits, unresolved targets, first blockers, hidden paths, managed-role uncertainty, bounds, narrowed source scope and partial schemas. A positive reverse match or proven orphan concludes its own check; an unresolved possible designation cannot prove an orphan. Informational exclusions and unrequested external retrieval do not alone block completion. Required unresolved evidence does; keep the missing-manifest exit 2. Retain the 03A timestamp occurrence-verification limitation and its existing disclosure.

## Outcome and policy

Use one evaluated result and existing schema, counts, generic location/context and suppression pipeline. Suppression cannot change conformance or evidence; operational failures cannot be suppressed. Terminal hides suppressed details while JSON retains them. CLI-D025 continues to distinguish normative conformance from overall requested completeness; lint remains outside this increment.

| Evidence | Conformance | Complete | Policy passed | Exit |
|---|---|---:|---:|---:|
| Required checks conclude, no violation, policy passes | CONFORMANT | true | true | 0 |
| Required checks conclude, no violation, warning gate fails | CONFORMANT | true | false | 1 |
| Required checks conclude, unsuppressed violation | NONCONFORMANT | true | false | 1 |
| Required checks conclude, violations suppressed, warning gate passes | NONCONFORMANT | true | true | 0 |
| Required evidence or effective policy unavailable, no known violation | UNDETERMINED | false | false | 2 |
| Required evidence or effective policy unavailable, known violation | NONCONFORMANT | false | false | 2 |

## Verification and constraints

Map the archived inventory dispositions to focused fixtures, including malformed versus unavailable evidence, applicability and role boundaries. Exercise each outcome through the built CLI, schema validation and installed package; compare terminal and JSON on the same policy. Verify scope, no writes, no network and no embedded execution. Use existing portable test infrastructure and record actual permission-denial, alias and platform limitations rather than assuming coverage. Preserve the approved D1–D5 and FR-01–03 / FRV dispositions, contract pins, local authorization and resource limits. The existing architecture is the selected approach; extending it with minimal evidence is sufficient for this scope. New infrastructure or dependencies require demonstrated necessity and material deviations require founder consultation.

## Implementation evidence

Existing [coverage inventory](../archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/coverage.md) maps pinned clauses and deferred/N/A dispositions to named maintained scenarios and fixtures; 03A closure records its verified implementation. The new INC03 CLI fixtures exercise the six outcome rows and schema/terminal agreement. Existing CAT/MSI and native OKF fixtures retain coverage of local roles, invalid versus unavailable inputs, encoding, conditional metadata, reserved files, scope and independent findings; installed-package checks exercise both plain and opaque-selection success without network access.

Local dogfooding assessed both the CLI repository and the separately selected local upstream FAK base: each reported CONFORMANT, complete and policy passed, exit 0, with zero findings. These results do not establish coverage by themselves. The pinned comparator was not rerun. Cross-platform evidence and any unavailable permission or alias setup must be recorded at review.

On Linux x64, Node 24.22.3/npm 11.19.1, locked installation, all 75 regressions with `FAK_REQUIRE_PERMISSION_DENIAL=1`, and installed-package checks passed. Strict validation passed for this change, six maintained specifications and five archived changes; the new report example validates against the existing schema. Fifty local document links and 13 distinct delta scenarios were checked. [CI run 53100748009](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/53100748009) passed Linux (Node 24.15.0 and 24.x), macOS and Windows (Node 24.15.0), on implementation commit `9a7172cbf936e9cc54d656f481df8cdb50910f26`. Windows emitted seven warnings that ACL changes did not deny access; those cases remain unverified there. The CI log download was unavailable, so exact Windows skip counts could not be independently read from logs.

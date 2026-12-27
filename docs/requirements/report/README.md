---
type: Requirements
title: Proposed JSON assessment report
description: Review the report schema and sample incomplete and suppressed-violation results.
x-fak-source-id: assessment-report-proposal-source.e803dfc4-2a64-461b-96f6-d2d00a0072da
tags:
- mvp
- requirements
---

# Proposed JSON assessment report 0.1.0-draft.1

The [schema](report.schema.json) is an independently versioned proposal under CLI-D022. It is a local Draft 2020-12 document. It describes final stdout in JSON mode. CLI-D021 verbose pre-policy events remain on stderr and are outside this contract. No CLI emits this proposal yet.

| Section | Meaning |
|---|---|
| `toolVersion`, `reportVersion`, `specification` | Independent tool, report and assessed-contract versions. Include immutable FAK and OKF revisions when loaded. Omit unavailable values. An unsupported declaration can be disclosed without inventing a supported snapshot. |
| `scope`, `limitations` | Describe the selected local assessment and incomplete or excluded work. Locations are scope-appropriate and omit restricted details. A limitation can be reported even when the assessment never established a root. |
| `lintRequested`, `policy` | Record requested lint, effective mode and warning gate. Apply policy after evaluating normative facts. |
| `capabilities` | FAK, native OKF and lint summaries. COMPLETE includes completed checks that found violations. UNCONFIRMED means required work is outstanding. NOT_REQUESTED and NOT_APPLICABLE distinguish skipped optional work and known ineligibility. Explain non-complete statuses. |
| `occurrences` | All detected occurrences, including suppressed ones, with stable code, classification, severity, contextual message and optional location or relationship context. Operational failures are nonsuppressible. |
| `summary` | One evaluated summary shared by terminal and JSON. Group by type, category, severity and code using only observed groups. The counters count occurrences. |

The schema checks shape and several cross-field invariants. Implementation tests must also verify that each dimension sums to the total, reported equals detected minus suppressed, metadata matches the diagnostic registry, and status/exit follows [CLI conformance and policy rules](../cli-contract.md#local-policy-versus-conformance). Any known normative violation produces NONCONFORMANT irrespective of suppression or incomplete work. Without a known violation, incomplete required normative work yields UNDETERMINED. Required incomplete work takes exit 2 and policyPassed false. A complete assessment takes exit 0 when effective policy is satisfied or exit 1 otherwise. Requested eligible lint can affect completeness while normative conformance remains established.

| Example | Expected summary |
|---|---|
| [Incomplete with an established violation](incomplete-with-violation.json) | NONCONFORMANT, incomplete, policy failed, exit 2. A reliable source identity mismatch survives an unreadable candidate. |
| [Complete with a suppressed violation](suppressed-violation.json) | NONCONFORMANT, complete, policy passed, exit 0. The occurrence remains visible in JSON and is counted as suppressed. |

These synthetic examples use illustrative codes and a provisional specification revision. They test report semantics and do not establish a diagnostic inventory, artifact format, CLI release or runtime check ledger.

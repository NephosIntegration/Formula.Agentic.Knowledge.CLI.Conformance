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

The [schema](report.schema.json) is an independently versioned proposal under CLI-D022. It is a local Draft 2020-12 document. It describes final stdout in JSON mode. The implementation emits this draft shape and derives completion from required evidence. The [03B change](../../../openspec/changes/archive/2027-01-01-increment-03b-assessment-completion/proposal.md) is archived after founder implementation approval; PR #15 awaits merge. Future CLI-D021 verbose pre-policy events remain outside this final stdout contract.

| Section | Meaning |
|---|---|
| `toolVersion`, `reportVersion`, `specification` | Independent tool, report and assessed-contract versions. Include immutable FAK and OKF revisions when loaded. Omit unavailable values and omit the object if nothing was established. A known unsupported declaration does not imply a supported snapshot. |
| `scope`, `limitations` | Record only established scope. Invalid arguments can prevent selecting any root. Invalid configuration may leave a previously established root reportable. Limitations describe unavailable or excluded work and may be present without an established scope. Locations omit restricted details. |
| `lintRequested`, `policy` | Include lint intent when known and the policy only when its effective mode and warning gate are established. A failed config or parsing error does not justify substituting defaults. Apply effective policy after evaluating normative facts. |
| `capabilities` | FAK, native OKF and lint summaries. COMPLETE includes completed checks that found violations. UNCONFIRMED means applicable work or its applicability could not be established. An invocation failure can block assessment before it starts. NOT_REQUESTED and NOT_APPLICABLE require known intent or ineligibility. Give a reason for non-complete statuses. |
| `occurrences` | All detected occurrences, including suppressed ones, with stable code, classification, severity, contextual message and optional location or relationship context. Operational failures are nonsuppressible. |
| `summary` | One evaluated summary shared by terminal and JSON. Group by type, category, severity and code using only observed groups. The counters count occurrences. |

## Application acceptance invariants

Apply these rules to the assembled report in implementation tests. The schema checks shape and simpler cross-field constraints. See [CLI conformance and policy rules](../cli-contract.md#local-policy-versus-conformance).

1. Preserve known scope, intent and contract facts after an early stop. Omit what could not be established. If invocation or configuration prevents assessment, report a nonsuppressible operational occurrence, relevant blocked capabilities and exit 2. Include no invented effective policy or default root.
2. Attribute a limitation to each affected capability. An unreadable or unclassifiable candidate can leave both FAK and applicable native OKF unconfirmed. Where OKF was independently completed or does not apply, use that established status. Uncertain ownership or a potentially eligible unseen designation leaves reverse integrity unconfirmed. It cannot justify an orphan occurrence. Preserve independent violations alongside the limitation.
3. Derive classification and severity from the diagnostic definition. NORMATIVE requires an established violation. OPERATIONAL is nonsuppressible. ADVISORY and NORMATIVE occurrences can be suppressed only by an eligible effective policy. A gate or suppression cannot change classification, severity, normative completeness or lint eligibility.
4. Set conformance to NONCONFORMANT for any established normative violation, including a suppressed occurrence or one found before an incomplete assessment. Without an established violation, use CONFORMANT only when required normative work is complete. For this validation-only slice, CONFORMANT also requires an established scope, effective policy and other required report evidence. Use UNDETERMINED when the applicable evidence is incomplete and there are no established violations. Under CLI-D025, later eligible lint can affect overall completeness while normative conformance remains established.
5. A startup failure, missing effective policy or unconfirmed required work makes the overall report incomplete, with policyPassed false and exit 2. A complete assessment requires established scope and effective policy. Derive policy satisfaction from unsuppressed normative violations and the effective warning gate. A complete assessment takes exit 0 when effective policy is satisfied or exit 1 otherwise.
6. Preserve every detected occurrence and derive each count dimension from that same list. The sum across each dimension equals the total, and reported equals detected minus suppressed.

| Example | Expected summary |
|---|---|
| [Complete conformant assessment](conformant.json) | CONFORMANT, complete, policyPassed true, exit 0. |
| [Invalid invocation](invalid-invocation.json) | UNDETERMINED, incomplete, policyPassed false, exit 2. Scope, requested lint and effective policy are unavailable. |
| [Invalid effective configuration](invalid-config.json) | UNDETERMINED, incomplete, policyPassed false, exit 2. A known root and lint intent are retained. The invalid configuration never becomes effective policy. |
| [Incomplete with an established violation](incomplete-with-violation.json) | NONCONFORMANT, incomplete, policyPassed false, exit 2. A candidate leaves FAK membership and OKF applicability uncertain. The reliable source mismatch survives without an inferred orphan. |
| [Complete with a suppressed violation](suppressed-violation.json) | NONCONFORMANT, complete, policy passed, exit 0. The occurrence remains visible in JSON and is counted as suppressed. |

These synthetic examples use illustrative codes. The examples that establish a specification use the [approved FAK implementation pin](../../planning/implementation-proposal.md#supported-specification-baseline). Startup failures still omit facts they could not establish. The examples exercise report semantics and do not claim runtime behavior or a CLI release.


## Native OKF diagnostic inventory

PR #13's FR-03 review replaces `FAK-VALIDATE-NORMATIVE-INVALID_OKF_DOCUMENT` and `FAK-VALIDATE-NORMATIVE-INVALID_OKF_RESERVED_FILE`, introduced during that draft, with the following identifiers. Every row uses the prefix `FAK-VALIDATE-NORMATIVE-` and ERROR severity. The [registry](../../../src/diagnostics.ts) defines suppression eligibility. Existing diagnostics from earlier increments retain their identities.

| Identifier suffix | Established failure |
|---|---|
| `INVALID_OKF_URI_REFERENCE` | Applicable native field or recognized link has invalid URI-reference syntax. |
| `INVALID_OKF_TIMESTAMP` | Applicable timestamp violates the pinned date or date-time form. |
| `INVALID_OKF_ACTOR` | Complete actor field violates both permitted actor forms. |
| `INVALID_OKF_COMPUTATION_RUNTIME` | Required computation runtime is absent or has the wrong type. |
| `INVALID_OKF_COMPUTATION_PARAMETER` | Complete parameter entry has an invalid name, type or required flag. |
| `INVALID_OKF_EXECUTOR_RECEIPT` | Supplied receipt fails its list-of-field-names representation. |
| `INVALID_OKF_UTF8` | Applicable body or established reserved document has invalid UTF-8. |
| `CONFLICTING_OKF_COMPUTATION_FORMS` | A supplied computation path competes with an inline computation block. |
| `INVALID_OKF_INDEX_STRUCTURE` | Established index role violates section, grouping or subordinate frontmatter rules. |
| `INVALID_OKF_LOG_STRUCTURE` | Established log violates frontmatter, date or ordering rules. |
| `INVALID_OKF_BUNDLE_METADATA` | Established root metadata has invalid logical or defined-field representation. |

Specific suppression filters reporting after assessment. An invalid timestamp suppression leaves an invalid URI visible, and every occurrence remains in JSON. Unavailable evidence and processing-limit limitations remain independent from these normative identifiers.

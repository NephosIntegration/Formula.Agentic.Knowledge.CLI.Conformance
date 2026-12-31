---
type: Requirements
title: Specification-to-assessment matrix
description: Trace applicable rules to evidence, incomplete outcomes and acceptance scenarios.
x-fak-source-id: assessment-matrix-source.05988c6f-24d8-499f-875c-7ea3804582f9
tags:
- mvp
- requirements
---

# Specification-to-assessment matrix

Review with the [approved immutable baseline and scope](../planning/implementation-proposal.md#supported-specification-baseline). This matrix groups related checks by evidence and outcome. The [Increment 03 clause inventory](../../openspec/changes/increment-03-normative-coverage-and-assessment-completion/coverage.md) records the merged baseline through 02B and CLI-D030, verification evidence and proposed dispositions. The report summarizes assessment capabilities and diagnostic occurrences. It does not require a runtime check ledger.

| FAK / OKF reference | Scope and evidence | Intended assessment and unavailable evidence | Scenario or coverage |
|---|---|---|---|
| FAK §§1, 2, 6 | Selected invocation, manifest, declared version and local contract assets | Report scope and applicability. Distinguish invalid declaration, unsupported version and missing evidence. Preserve independent results. | [Lifecycle and reliability](requirements.md#assessment-lifecycle-and-reliability-cli-d008-d023025-d031036), EC-013/018/019 |
| FAK §§3.1–3.2, OKF §§3–4 | Applicable UTF-8 Markdown, exact delimiter, bounded YAML and projected record | Use a shared safe Core parse, exact fields, independent role checks and matching schemas. Known syntax or shape errors are violations. Limits or unavailable input leave dependent work unconfirmed. | [Pinned OKF scenarios](requirements.md#pinned-okf-validation-cli-d037), upstream structural examples |
| FAK §§3.3–3.5, 4.1, 5.1–5.3 | Authorized catalog, reliable marker, identities, eligible local relationships and locators | Check structure, role, duplicates, advertisements and managed ID matches. Honor exact names and anchors. Avoid inferring absence or uniqueness after partial inspection. | EC-001–003, EC-008/012/015–017/040 |
| [FAK §5.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#55-base-membership-and-reverse-integrity) | Established membership, managed-source identity and eligible canonical designations in the owning catalog | Match destination and identity. Confirm an orphan only after ownership and absence are established. Keep independent memberships separate. Uncertain evidence leaves dependent checks unconfirmed. Increment 02B uses the operator’s asserted local scope and defers candidate-specific assessment of other bases’ catalog evidence. | [Upstream MEM-01–08](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/examples/conformance/0.1.0-draft.1/README.md#membership-and-reverse-integrity-cases), [reverse reconciliation](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/ba251723e196458f31912ae0521420abe024f707/openspec/specs/fak-conformance-assessment/spec.md#requirement-reverse-managed-source-reconciliation) |
| CLI-D007, CLI-D031, CLI-D036 | Bounded boundary evidence and authorized catalog routes for one selected base | Do not attribute established independent artifacts or child-internal diagnostics. Distinguish a confirmed unmarked document, unreadable or malformed marker, invalid marked manifest, unresolved identity or boundary, and unresolved actual catalog containment. Keep explicit forward dependencies separately scoped. | [CLI-D007 scenarios](requirements.md#reverse-integrity-and-nested-bases-cli-d007-upstream-13), EC-006/010 |
| FAK §§3.5, 4.2, 5.3 | Local declarations for references, redirects and external targets | 02A checks declaration encoding and unit continuity before retrieval and currently reports a generalized unresolved-target limitation. Increment 03 will review which same-base checks are required and retain external resolution, registry evaluation and transitive retrieval outside the selected assessment. | EC-011/015/017 and upstream local continuity cases |
| FAK §§5.2–5.4, 6 | Authorized local access, available role/location evidence, detected host limits | No unauthorized fetch, content execution, persistence or repair. Keep attribution when reporting source evidence. Verify resolved scope before reads or descent and stop active traversal cycles per CLI-D036. Do not present skipped required work as passed. | [Bounded assessment](requirements.md#read-only-and-bounded-assessment-cli-d036), EC-041–042 |
| FAK §2; pinned OKF rules imposed by FAK | Identified applicable FAK subject and shared parse; body only as needed | 02B probes applicable reserved-name claims and hidden paths independently of catalog eligibility. Increment 03 proposes the remaining native document, version and applicable reserved-file checks. Document assessment and identified bundle scope are independent. Standalone bundle validation and consumer implementation remain deferred. | POC-01, [CLI-D037](../decisions/decision-register.md#cli-d037--native-okf-validation-integration) |
| CLI-D012–022, D024–025, D034 | Assessed occurrences, availability and effective invocation policy | One summary preserves findings after suppression. CLI-D030 is merged for mismatch attribution. The current baseline reports incomplete assessment with exit 2. Increment 03 proposes deriving completion from specific required evidence. Eligible requested lint may affect completeness without altering normative conformance. | [Report proposal and examples](report/README.md) |

Rule-specific line attribution, parser limits and native OKF rule interpretations remain review tasks. Increment 03 supplies the proposed rule inventory. Lifecycle ingestion, automated feedback, publisher workflows and general provider retrieval are outside this CLI scope.

## Filename evidence in Increment 02A

| Applicable rule | Evidence and coverage |
|---|---|
| FAK §§3.3, 5.2 and 6 | Exact recorded `knowledge.md` at the selected root. Proven absence or wrong kind is normative. A verified exact entry with a denied or unresolved target leaves content unconfirmed. NAME-01, NAME-03–04 and NAME-10/12. |
| FAK §§3.4, 5.1 and 5.5 | Exclude the established manifest and registry artifacts, keeping unrelated catalog entries of either basename eligible. Probe the exact manifest entry at relevant nested boundaries. NAME-06–09. Registry assessment in NAME-02/05/11 and the registry part of NAME-12 are outside 02A. |
| FAK §§3.1 and 6 | Local processing limits leave dependent checks unverified. Independently reliable defects remain reportable. MSI-016. |

[Upstream filename cases NAME-01–12](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/examples/conformance/0.1.0-draft.1/README.md#file-backed-manifest-and-registry-names)

## First invocation-to-result slice

The following table records the original foundation scope and pin assumptions. These OpenSpec assessments and verification obligations trace the [foundation change](../../openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md). Requirement headings identify the associated assessment behavior. The CLI requirements and edge cases remain the reference for full MVP coverage.

| Proposed behavior | Approved requirements and decisions | Normative applicability | Verification obligations |
|---|---|---|---|
| [Exact base selection and single-operation interface](../../openspec/specs/cli-invocation/spec.md) | UC-001, UC-003, CLI-D005/006/012/028/031/036 | FAK §§3.3, 5.3, 6. FAK requires exact `knowledge.md` at a file-backed base root. Exact-root invocation is the CLI convention. | EC-013/014 and CLI-D027/028 cases. Test argument combinations, help/version, true missing root and no upward search. |
| [Effective base configuration](../../openspec/specs/cli-invocation/spec.md#requirement-effective-base-configuration) | UC-003, CLI-D009–016/026–029 | FAK §3.2 permits extension attributes. CLI policy is outside normative FAK/OKF assessment. | EC-032/034–039. Test invalid and empty explicit config, strict bypass, warning gate, suppression and unreadable configuration. |
| [Bounded manifest evidence](../../openspec/specs/manifest-assessment/spec.md#requirement-bounded-manifest-evidence) | UC-001, CLI-D004–006/008/023–024/031–037 | FAK §§3.1, 5.3, 6 and pinned OKF §§3–4 for representation. Catalog filename and reserved-name rules in FAK §5.1 were outside the foundation and are implemented in 02A. | EC-012/018/019/041/042. Test exact manifest spelling, bounded reads, indirection and denied/read-race limitations with verified platform fixtures. |
| [Manifest contract recognition](../../openspec/specs/manifest-assessment/spec.md#requirement-manifest-contract-recognition) | UC-001, CLI-D008/023–024/033/035/037 | FAK §§2, 3.1–3.3 and manifest/common schemas. Pinned OKF §§3–4 apply to inspected representation facts. Bundle rules remain unconfirmed where applicable. | EC-017/018/019/022/038/043. Test projected records, malformed versus unsupported versions, no remote fetch, and unavailable packaged assets. |
| [Incomplete scope and final reports](../../openspec/specs/assessment-reporting/spec.md) | UC-003/004, CLI-D008/010–022/025/030/034–035 | FAK §6 requires evidence and disclosure of unverified checks. Summary and exit mapping follow CLI decisions. | EC-019/028/034/039 and report invariants. Test one JSON result, reconciled counts, suppressed details, and violations preserved in incomplete results. |

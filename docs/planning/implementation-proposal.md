---
type: Plan
title: fak-conform MVP implementation proposal
description: Review the approved FAK implementation baseline, implementation increments and release gates.
x-fak-source-id: implementation-preparation-source.5564f49d-57aa-45ea-8afe-2dfc93286e05
tags:
- mvp
- planning
---

# fak-conform MVP implementation proposal

**Review state.** The foundation and local collection increments have recorded implementation evidence. Increment 02B is prepared for final founder review. Further implementation, publishing and platform support claims require separate authorization and evidence.

## Supported specification baseline

| Role | Revision |
|---|---|
| Current project knowledge contract | FAK `0.1.0-draft.1` at the [pre-refinement snapshot](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md). |
| CLI implementation baseline | Approved, unreleased FAK `0.1.0-draft.1` at `2f1719c4ef6b740ec09335633ca76e1d126ebd4a`, the [FAK PR #21 merge](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/pull/21). [Prose](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md) · [Schemas](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/schemas/README.md) · [Traceability](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/TRACEABILITY.md) · [Verification](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/VERIFICATION.md) · [Examples](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/examples/conformance/0.1.0-draft.1/README.md). |
| OKF representation | v0.3 at [`dfef2d1572aba0f9a1b7d305f6cf02836b62cce1`](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md), inherited from the FAK snapshot. |

The approved snapshot fixes the manifest and registry directory-entry names and defines filename, role and boundary evidence without altering the record schemas or the pinned OKF version. The pin defines the assessment target. A compatibility claim still requires implementation and verification. A runtime invocation uses local version-matched assets. The CLI adopts a new revision only through reviewed development changes.

### Post-merge adoption

[FAK PR #19](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/pull/19) merged at `ba251723e196458f31912ae0521420abe024f707`. It records the synchronized OpenSpec requirements for [independent membership](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/ba251723e196458f31912ae0521420abe024f707/openspec/specs/fak-scoped-discovery/spec.md#requirement-independent-base-membership) and [reverse reconciliation](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/ba251723e196458f31912ae0521420abe024f707/openspec/specs/fak-conformance-assessment/spec.md#requirement-reverse-managed-source-reconciliation), and the [archived change](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/ba251723e196458f31912ae0521420abe024f707/openspec/changes/archive/2026-12-27-mature-base-membership/proposal.md). This is adoption evidence. That evidence applies to the earlier membership refinement from PR #18.

[Issue #13](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/13#issuecomment-8139639102) is closed for the specification gap. The reviewed PR head's specification bundle and conformance corpus match the approved merge. CLI-D007 and the [assessment matrix](../requirements/assessment-matrix.md) track the current pin. Earlier report examples and research retain their original provenance.

Review future compatibility updates against the immutable prose, schemas, pinned OKF, examples and verification evidence. Record the proposed scope and limitations and coordinate formal CLI release with upstream designation.

The MVP evaluates one explicitly selected authorized local base. The CLI excludes implicit child assessment, external dependency retrieval, registry federation, standalone OKF bundle validation, writes and content execution. CLI-D007 allows a separately authorized local ownership inquiry for a specific managed-source candidate as evidence for the selected assessment. Under CLI-D036, skipped unsafe or unavailable routes disclose affected required work. Report partial assessment using the [proposed JSON contract](../requirements/report/README.md). See the [technology baseline and focused schema evidence](../../research/ajv-compatibility/README.md).

The [bounded adoption inventory](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/4955338072ebcf8962b84a4efaa06ddd07b3985f/specification/versions/0.1.0-draft.1/VERIFICATION.md#bounded-adoption-inventory) found a local-only evidence limit in the adopter base. A remote designation can name the same repository path. Without verified destination equivalence, do not infer either a confirmed match or an orphan. The CLI does not fetch that URL to resolve the uncertainty.

## Reviewable increments

The [OpenSpec foundation change](../../openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md) records the implementation and verification of increments 1 and 2. The [Increment 02A archive](../../openspec/changes/archive/2026-12-30-implement-increment-02a-catalog-forward-integrity/design.md) records completed catalog discovery, selected-base membership and forward managed-source integrity. The [Increment 02B archive](../../openspec/changes/archive/2026-12-30-catalog-and-managed-source-integrity/design.md) records completed local reverse reconciliation within the operator-asserted scope, [verification at the approved revision](../../openspec/changes/archive/2026-12-30-catalog-and-managed-source-integrity/design.md#approved-implementation-revision), and deferred work.

| Increment | Deliverable and evidence | Decisions due |
|---|---|---|
| 1. Engineering foundation | Establish reviewed development workflow, package and test conventions, local contract asset handling and CI. | Authorize the increment, choose exact dependency versions and initial Node/OS support policy. |
| 2. Invocation-to-result slice | Exact-root selection, permitted local read, manifest projection and one representative rule through report and exit. Exercise complete, invalid and incomplete runs. | Report draft shape, initial operational limits, artifact reference privacy and Windows invocation strategy. |
| 3. Normative coverage | Increments 02A and 02B completed bounded catalog discovery, membership, forward integrity and local reverse reconciliation within the operator-asserted scope. | Whole-base assessment remains incomplete. Candidate-specific other-base inquiry, broader relationship resolution and applicable OKF coverage remain outstanding. |
| 4. Policy and reporting | Embedded, explicit and strict policy, suppression, aggregates, stderr trace and stable JSON examples. | External config shape, suppression ID matching, report version and compatibility policy. |
| 5. Native OKF and optional lint | Extend shared parser facts to the applicable OKF rules, add only reviewed lint checks. Use the optional Python comparator only on synthetic fixtures. | OKF edge interpretations, first lint inventory and gate details. |
| 6. Diagnostic knowledge | Stabilize codes with registry metadata and generated FAK diagnostic knowledge. | Code catalog, identity generation and update policy. |
| 7. Platform and release verification | Windows, Linux and macOS scope, case, filesystem and read-only tests, clean package install and bin invocation, clean-room dogfood and coordinated release review. | Exact supported matrix, rights and notices, package name, published version pair and release approval. |

Keep outstanding [EC-040–043](../requirements/edge-cases.md#windows-follow-up-fixtures) and [membership scenarios](../requirements/requirements.md#reverse-integrity-and-nested-bases-cli-d007-upstream-13) in the platform backlog. The 02B verification records exercised boundary, reverse inspection, denied-read and indirection cases, with Windows fixture setup skips identified by environment. The [Windows POC](../../research/poc-01-okf-windows/README.md) and [Linux POC](../../research/poc-01-okf/README.md) remain comparative research.

---
type: Plan
title: MVP roadmap and decision gates
description: Track the approved direction, outstanding research, upstream governance and criteria before
  production implementation.
x-fak-source-id: roadmap-source.ed5a39b3-2281-4f28-9038-34590d5db5d9
tags:
- planning
- mvp
- governance
---

# MVP roadmap and review gates

This roadmap tracks review gates for the established conformance repository. Production implementation and publishing require separate authorization. The [implementation proposal](implementation-proposal.md) records the approved, unreleased specification pin and seven reviewable increments. See [seed review](seed-review.md) and [technology evidence](../research/technology-evidence.md).

| Concern | Readiness / next action |
|---|---|
| A01 Product identity/repository | CLI-D001 establishes the independent repository and executable. FAK PR #18 approved the matching upstream D029 ownership boundary. |
| A02 Principles | Founder-directed ENG-DOC-01, PEP/PND/PIE, SOLID and read-only guardrails recorded. |
| A03 Capability boundaries | Local conformance assessment with optional advisory lint. Sibling tools are deferred. |
| A04 Logical architecture | CLI-D023–037 direction is recorded in the architecture and C4 views. |
| A05 Technology selection | Founder accepted the MVP technology families. Targeted Ajv evidence and POC-01 research are recorded. The foundation pins Commander, yaml and Ajv and establishes Node 24.15.0 as the tested floor. Further supported-platform and release claims remain subject to verification. |
| A06 Contract/versioning | The CLI emits the independently versioned draft report shape. Formal release and compatibility commitments remain pending. |
| A07 Discovery/resolution | Exact root and local scope approved. FAK §5.5 resolves the specification gap in issue #13. CLI-D007 defines the assessment direction. [Increment 02A](../../openspec/changes/archive/2026-12-30-implement-increment-02a-catalog-forward-integrity/design.md) completed bounded catalog discovery, selected-base membership and forward integrity. [Increment 02B](../../openspec/changes/archive/2026-12-30-catalog-and-managed-source-integrity/design.md) completed local reverse reconciliation within the operator-asserted scope. Other-base catalog inquiry and broader resolution remain deferred. |
| A08 Validation | [Increment 03A](../../openspec/changes/archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/closure.md) is merged. Founder-approved [Increment 03B](../../openspec/changes/archive/2027-01-01-increment-03b-assessment-completion/closure.md) implements evidence-derived completion and merged in [PR #15](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/15). |
| A09 Lint | The founder accepted [Increment 04](../../openspec/changes/archive/2027-01-02-increment-04-optional-linting/closure.md) and its specifications are synchronized. PR #16 awaits founder merge. The [Increment 03 candidate inventory](../../openspec/changes/archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/lint-candidates.md) has [explicit candidate dispositions](../../openspec/changes/archive/2027-01-02-increment-04-optional-linting/design.md#candidate-dispositions) in the archive. Artifact-level eligibility and catalog-entry suppression are deferred. |
| A10 Diagnostics/exit | The CLI evaluates effective policy and evidence-derived completion in one summary. CLI-D030 mismatch attribution remains intact. Increment 04 implements the CLI-D021 stderr stream and lint integration. |
| A11 Filesystem assessment | Increments 02A and 02B exercised read-only, bounded filesystem assessment. [02B verification](../../openspec/changes/archive/2026-12-30-catalog-and-managed-source-integrity/design.md#approved-implementation-revision) records actual local NTFS denial evidence and remaining fixture setup limits. |
| A12 Distribution | npm bin packaging is selected. Clean installed-package checks passed through Increment 04 on Linux, macOS and Windows. Registry name, release runtime floor and supported platform matrix remain open. |
| A13 Testing/dogfooding | The [Increment 04 closure](../../openspec/changes/archive/2027-01-02-increment-04-optional-linting/closure.md) records cross-platform CI, founder-reported Windows acceptance, and the accepted file-symlink and hosted ACL setup limits. Diagnostic knowledge generation remains deferred. |
| A14 MVP boundary | Reconcile traceability and material risks; independent review and founder authorization before implementing. |

## Ordered next milestones

The seed and POC research are recorded in [seed review](seed-review.md) and [technology evidence](../research/technology-evidence.md). The foundation checklist records the completed manifest-slice checks. Broader production verification follows the later increments.

1. **Use the merged Increment 03 baseline.** PR #13 delivered 03A normative coverage and PR #15 delivered 03B evidence-derived completion. The [03B closure](../../openspec/changes/archive/2027-01-01-increment-03b-assessment-completion/closure.md) records acceptance and the Windows file-symlink limitation. The [adoption record](implementation-proposal.md#post-merge-adoption) records the contract pins and upstream issue #13 outcome.
2. **Founder merge of Increment 04.** The founder approved `bfe78c4`. [Acceptance evidence](../../openspec/changes/archive/2027-01-02-increment-04-optional-linting/closure.md) is recorded and the change is archived.
3. **Review outstanding MVP scope and release readiness.** Decide whether catalog-entry suppression (CLI-D029) and registry-generated diagnostic knowledge (CLI-D014) should gate the first release. Confirm supported runtime and OS versions, registry name, clean installations, report compatibility, licensing and notices. Complete the clean-room adopter exercise and any remaining selected-base verification the founder requires before separately authorizing publication.

The [implementation proposal](implementation-proposal.md#reviewable-increments) preserves the original work breakdown. The numbered milestones above reflect current delivery and approval status. Candidate-specific other-base inquiry, external retrieval, standalone OKF assessment and version notices remain deferred. Treat the accepted Windows file-symlink and timestamp-occurrence evidence limits as recorded in the Increment 03 closures.

## Production verification planning

Carry [EC-040–043](../requirements/edge-cases.md#windows-follow-up-fixtures) into the supported-platform plan. Derive discovery expectations from the pinned FAK contract and run the same mixed-case fixtures on Windows, Linux and macOS when available. Use fixtures with the necessary file-link, junction and denied-read capabilities. Record blocked setup separately from assessed behavior. Exercise clean dependency provisioning and actual manifest assessment through the installed CLI on all three platforms. Record optional pinned Python comparator provisioning separately from production installation.

## Deferred possibilities

Standalone OKF bundle validation is deferred beyond MVP. Explore adoption/curation/consumption skills, complementary tools, future unified entry point, artifact-level lint eligibility, published revision-bound assessment evidence, standalone binary, richer lint, and downstream integrations only when concrete needs justify them. No obligation to build.

[Upstream #5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/5) clean-room adopter exercise: versioned spec/schemas/examples, starter and quickstart, create manifest/canonical managed source, deliberately introduce and correct ID mismatch, second reader follows catalog, optional two-base registry exercise. This is not an MVP requirement for registry resolution by fak-conform.

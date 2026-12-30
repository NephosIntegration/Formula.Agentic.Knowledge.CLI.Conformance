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
| A05 Technology selection | Founder accepted the MVP technology families. Targeted Ajv evidence and POC-01 research are recorded. Exact production pins, the Node floor and supported platform verification remain open. |
| A06 Contract/versioning | Independent report versioning is approved. The report schema and examples are proposed. Formal releases and compatibility claims remain pending. |
| A07 Discovery/resolution | Exact root and local scope approved. FAK §5.5 resolves the specification gap in issue #13. CLI-D007 defines the assessment direction. [Increment 02A](../../openspec/changes/archive/2026-12-30-implement-increment-02a-catalog-forward-integrity/design.md) completed bounded catalog discovery, selected-base membership and forward integrity. [Increment 02B](../../openspec/changes/archive/2026-12-30-catalog-and-managed-source-integrity/design.md) completed local reverse reconciliation within the operator-asserted scope. Other-base catalog inquiry and broader resolution remain deferred. |
| A08 Validation | Define a specification-backed FAK/OKF rule inventory, regression fixtures and parsing bounds. Verify on supported platforms. |
| A09 Lint | Additive advisory; choose practical artifact-level vs whole-base gate; first lint inventory pending. |
| A10 Diagnostics/exit | Core approved semantics; category/severity/code inventory, exact JSON/schema and config shapes pending. |
| A11 Filesystem assessment | Increments 02A and 02B exercised read-only, bounded filesystem assessment. [02B verification](../../openspec/changes/archive/2026-12-30-catalog-and-managed-source-integrity/design.md#approved-implementation-revision) records actual local NTFS denial evidence and remaining fixture setup limits. |
| A12 Distribution | npm bin packaging is selected. Clean installed-package checks passed for 02B on Linux, macOS and Windows. Registry name, release runtime floor and supported platform matrix remain open. |
| A13 Testing/dogfooding | Local assessment regressions through 02B have recorded coverage. Broader platform scenarios, clean-room dogfooding and generated diagnostic knowledge design remain pending. |
| A14 MVP boundary | Reconcile traceability and material risks; independent review and founder authorization before implementing. |

## Ordered next milestones

The seed and POC research are recorded in [seed review](seed-review.md) and [technology evidence](../research/technology-evidence.md). The foundation checklist records the completed manifest-slice checks. Broader production verification follows the later increments.

1. **Confirm the implementation baseline.** The [adoption record](implementation-proposal.md#post-merge-adoption) distinguishes the approved PR #18 merge pin from PR #19's OpenSpec archive and records the issue #13 outcome. Use that pin when reviewing the first increment's local asset plan.
2. **Review the implemented foundation.** See the [OpenSpec foundation change](../../openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md) for platform and dependency choices, assessment scope, test conventions and implementation evidence.
3. **Review Increment 02B and authorize further work separately.** The [increment archive](../../openspec/changes/archive/2026-12-30-catalog-and-managed-source-integrity/design.md) records the implemented reverse scope. The [implementation proposal](implementation-proposal.md#reviewable-increments) lists remaining rule coverage, policy, diagnostics and cross-platform checks.
4. **Review release readiness.** Confirm supported runtime and OS versions, clean installations, report contract, compatible specification snapshot, licensing and notices before coordinated release.

## Production verification planning

Carry [EC-040–043](../requirements/edge-cases.md#windows-follow-up-fixtures) into the supported-platform plan. Derive discovery expectations from the pinned FAK contract and run the same mixed-case fixtures on Windows, Linux and macOS when available. Use fixtures with the necessary file-link, junction and denied-read capabilities. Record blocked setup separately from assessed behavior. Exercise clean dependency provisioning and actual manifest assessment through the installed CLI on all three platforms. Record optional pinned Python comparator provisioning separately from production installation.

## Deferred possibilities

Standalone OKF bundle validation is deferred beyond MVP. Explore adoption/curation/consumption skills, complementary tools, future unified entry point, artifact-level gating if MVP chose whole-base, published revision-bound assessment evidence, standalone binary, richer lint, and downstream integrations only when concrete needs justify them. No obligation to build.

[Upstream #5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/5) clean-room adopter exercise: versioned spec/schemas/examples, starter and quickstart, create manifest/canonical managed source, deliberately introduce and correct ID mismatch, second reader follows catalog, optional two-base registry exercise. This is not an MVP requirement for registry resolution by fak-conform.

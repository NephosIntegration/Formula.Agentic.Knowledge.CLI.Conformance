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

This roadmap tracks review gates for the established conformance repository. Production implementation and publishing require separate authorization. The [implementation proposal](implementation-proposal.md) defines the provisional specification pin and seven reviewable increments. See [seed review](seed-review.md) and [technology evidence](../research/technology-evidence.md).

| Concern | Readiness / next action |
|---|---|
| A01 Product identity/repository | CLI-D001 founder-approved independent repository and name; reconcile upstream D029 via reviewed change. |
| A02 Principles | Founder-directed ENG-DOC-01, PEP/PND/PIE, SOLID and read-only guardrails recorded. |
| A03 Capability boundaries | Conformance-only initial product; deferred sibling tools. |
| A04 Logical architecture | CLI-D023–037 direction is recorded in the architecture and C4 views. |
| A05 Technology selection | Founder accepted the MVP technology families. Targeted Ajv evidence and POC-01 research are recorded. Exact production pins, the Node floor and supported platform verification remain open. |
| A06 Contract/versioning | Independent JSON report contract approved; schema, initial versions, compatibility and supported matrix pending. |
| A07 Discovery/resolution | Exact root and local scope approved. Proposed upstream §5.5 resolves the issue #13 design pending review and repinning. |
| A08 Validation | Define a specification-backed FAK/OKF rule inventory, regression fixtures and parsing bounds. Verify on supported platforms. |
| A09 Lint | Additive advisory; choose practical artifact-level vs whole-base gate; first lint inventory pending. |
| A10 Diagnostics/exit | Core approved semantics; category/severity/code inventory, exact JSON/schema and config shapes pending. |
| A11 Security | Read-only, scope and rejection of symlinks. Production case handling, junctions, denied reads, races and limits require verification. |
| A12 Distribution | npm candidate; package registry name, Node minimum, installation and platform matrix pending. |
| A13 Testing/dogfooding | Cataloged seed, prior POCs and EC-001–043. Production tests and generated diagnostic knowledge design are pending. |
| A14 MVP boundary | Reconcile traceability and material risks; independent review and founder authorization before implementing. |

## Ordered next milestones

1. **Review and adopt the architectural knowledge seed.** Confirm public content, licensing choice and statuses; inspect catalog and identity checks. Use a branch/PR or reviewed initial commit as appropriate to the new repository. Maintain adopted knowledge here rather than parallel authority. Do not mark the Space retired until adoption is confirmed.
2. **Review the upstream contract and D029 amendment.** The [upstream draft PR](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/pull/18) proposes file-backed membership and independent tooling governance. After review, repin the approved immutable source and reconcile any differences. Track upstream issues #14 (tool extensions), #15 (knowledge-based docs), #16 (independent assessment/producer evidence), and #17 (governance) separately.
3. **Record POC-01 research completion.** Merged [PR #2](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/2) cataloged the [original Linux research](../../research/poc-01-okf/README.md). The bounded [Windows follow-up](../../research/poc-01-okf-windows/README.md) completed with recorded setup limits. [CLI-D037](../decisions/decision-register.md#cli-d037--native-okf-validation-integration) remains the approved OKF direction. Track other technology selections individually.
4. **Independent readiness review.** Reconcile the pinned FAK and OKF specifications, rule inventory, dependency choices, requirements and scenarios, diagnostic semantics, resource bounds and scope. Plan regression fixtures and cross-platform verification. Record accepted deviations and actual blockers. Avoid treating #13-dependent behavior as normative until approved.
5. **Review OpenSpec implementation proposal.** Establish the project's OpenSpec workflow when authorized; reference upstream conformance-assessment, scoped-discovery, artifact-contract and identity/relationship specifications, without duplicating normative authority. Trace project behaviors to decisions, meaningful scenarios and acceptance criteria. Do not initialize empty framework folders or implement prior to approval.
6. **Review the proposed implementation increments.** Begin with engineering foundations and one invocation-to-result slice once authorized. Sequence the remaining work using the [implementation proposal](implementation-proposal.md#reviewable-increments), including read-only, partial report and cross-platform tests.
7. **Release readiness:** supported platform/runtime/install checks, versioned report schema, independent-assessment caveats, clean-room adopter walkthrough, credible CI, licensing/notices and reviewed versioning. Preserve generated diagnostic knowledge identities and scope. No publication merely because a test passes.

## Production verification planning

Carry [EC-040–043](../requirements/edge-cases.md#windows-follow-up-fixtures) into the supported-platform plan. Derive discovery expectations from the pinned FAK contract and run the same mixed-case fixtures on Windows, Linux and macOS when available. Use a pre-provisioned Windows runner with the required file-link, junction and denied-read fixture capabilities. Record blocked setup separately from assessed behavior. Verify clean dependency provisioning and installed CLI invocation on the supported matrix once a package exists. Record optional pinned Python comparator provisioning separately from production installation.

## Deferred possibilities

Standalone OKF bundle validation is deferred beyond MVP. Explore adoption/curation/consumption skills, complementary tools, future unified entry point, artifact-level gating if MVP chose whole-base, published revision-bound assessment evidence, standalone binary, richer lint, and downstream integrations only when concrete needs justify them. No obligation to build.

[Upstream #5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/5) clean-room adopter exercise: versioned spec/schemas/examples, starter and quickstart, create manifest/canonical managed source, deliberately introduce and correct ID mismatch, second reader follows catalog, optional two-base registry exercise. This is not an MVP requirement for registry resolution by fak-conform.

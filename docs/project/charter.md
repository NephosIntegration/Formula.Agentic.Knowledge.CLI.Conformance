---
type: Project Charter
title: Project charter and MVP scope
description: Understand product motivation, stakeholder needs, scope and non-goals before planning new
  capabilities.
x-fak-source-id: charter-source.2aff4897-d765-4fbf-8e4c-8fd24701e1dc
tags:
- project
- mvp
- adoption
---

# Project charter

## Purpose

Lower the friction of independent adoption and ongoing maintenance of Formula.Agentic.Knowledge. Deliver optional deterministic tooling for validating a local FAK knowledge base and, when asked, advisory linting for better knowledge organization, usability and human/agent consumption. FAK remains technology independent; conformance does not require this tool.

The product is the independent `fak-conform` CLI, not a generalized knowledge-management platform. It should make local adoption approachable while preserving explicit identity, catalog, representation and scope semantics.

## Stakeholders and expected value

| Stakeholder | Need |
|---|---|
| New adopter | Start from an authorized local copy and use straightforward, actionable conformance checks. |
| Knowledge maintainer | Identify determinable violations and optional quality improvements without rewriting artifacts. |
| CI pipeline | Deterministic exit status, reproducible scope, strict or explicitly controlled policy and machine-readable output. |
| Independent consumer / agent | Inspect third-party local knowledge before consumption, including producer suppressions, while retaining explicit assessment limits. |
| Independent implementer | A usable FAK contract without dependency on this CLI, Node or the project's tooling. |

The founder's earlier catalog-plus-Markdown ingestion/adoption, curation and consumption experience motivates deterministic checks alongside agentic workflows rather than replacing those workflows. This project should dogfood FAK: architecture, requirements, evidence, decisions and eventual diagnostic guidance form a maintained knowledge base.

## MVP scope

- One local, read-only assessment of an explicitly selected root, validation by default and optional additive advisory lint.
- Applicable FAK/OKF structures and in-scope relationships under supported contract revisions; no external retrieval, nested/transitive full assessment or arbitrary binary inspection.
- Bounded, pragmatic assessment; explicit completeness, conformance and local acceptance; structured diagnostics, suppression, terminal/JSON reports and optional verbose output with exit status.
- Cross-platform intent; maintainable single deployable application and targeted unit/integration tests.
- Documentation of engineering caveats, independent assessment and versioning. Registry-driven diagnostic knowledge is an approved direction; exact generation timing is deferred.

## Non-goals

Hosted service, MCP server, public SDK, plugin framework, automatic repair, authoring/adoption commands, indexing/search/ranking, remote federation, content execution, arbitrary binary analysis, semantic truth/authority/trust certification, security assurance, exhaustive recovery, coverage-accounting infrastructure, or unified dispatcher. Future capabilities must not compromise the independent tool. Standalone executables and publication of revision-bound conformance badges are deferred.

## Authority and governance

[Upstream issue #10](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/10) records the exploration goal. [Issue #5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/5) defines the adopter path. FAK owns the normative specification, schemas and release designation. The independent CLI repository owns its implementation, diagnostics, research and distribution under [CLI-D001](../decisions/decision-register.md#cli-d001--product-identity-and-repository-boundary). The [implementation proposal](../planning/implementation-proposal.md) records the approved upstream pin for planned support and the review gates for implementation and release.

Read the [decision register](../decisions/decision-register.md), [engineering principles](../engineering/principles.md) and [roadmap](../planning/roadmap.md).

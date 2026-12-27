---
type: Engineering Standard
title: Engineering principles and practices
description: Apply approved founder engineering guidance, PEP, PND, SOLID, human-first code documentation
  and review controls.
x-fak-source-id: principles-source.ecc66464-5656-48aa-b7c7-3bd851685d67
tags:
- engineering
- architectural-principles
- agentic-engineering
---

# Engineering principles and practices

These project practices govern maintainer and agent work, not FAK normative artifact conformance. The authoritative foundation definitions remain [upstream](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/docs/foundations/01-foundations.md); reuse rather than redefining them.

| Principle | Application to fak-conform |
|---|---|
| Progressive Extensibility Principle (PEP) | Address the actual MVP need; maintain simple extension seams; do not build future infrastructure, public packages, general schedulers or plugins for hypothetical needs. |
| Principle of Necessary Determinism (PND) | Enforce only necessary deterministic contract constraints; leave semantic judgment, relevance and trust to humans/agents. Do not transform project conventions into universal rules. |
| Principle of Intellectual Elevation (PIE) | Human judgment, review and maintainability matter; leave understandable evidence and source code rather than relying on the original agent. |
| Knowledge normalization and representation independence | Preserve authoritative relationships and avoid duplicate sources of truth; do not tie FAK contracts to an executable or runtime. |
| SOLID, proportionately applied | Design cohesive self-contained responsibilities and explicit contracts. Use testable composition and practical fallbacks, not prescribed class counts. |

## Source documentation and tests

Adopt the upstream [ENG-DOC-01](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/docs/engineering/source-documentation.md) standard. Maintained source, scripts, test code and schemas must support human understanding: substantial module/routine documentation, teaching-oriented comments on non-obvious language/library idioms, behavior and caveats, and guidance for operation/change. Maintain them with behavior. Unit tests are required; integration scenarios are encouraged where useful. Tests must distinguish verified behavior, fixtures merely created, and unverified platforms.

## Architecture governance

Use TOGAF-oriented concerns and C4 context/container/component/code views as appropriate. Preserve editable DOT and its rendered PNG together; Mermaid is suitable for simple flows. Code-level diagrams follow actual code rather than speculative classes. Architecture is guidance, not inflexible implementation prescription. Allow pragmatic reversible choices and simpler fallback paths; record deviations, evidence and rationale. Pause and discuss alternatives with the founder before a significant refactor or abandoning agreed direction.

Use OpenSpec for behavioral evolution once its process is established; preserve decision and acceptance references, update requirements/scenarios in the same reviewed change. Do not mutate an upstream specification as part of implementing a CLI decision. No speculative work, unapproved external writes, commits, merges or package publications.

Knowledge curation: follow the upstream [knowledge authoring standard](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/docs/engineering/knowledge-organization-and-authoring.md). Each maintained knowledge asset has a responsibility; use FAK entries to reference whole sources or useful selections. Keep evidence and recommendation separate and never rewrite historical observations as later success.

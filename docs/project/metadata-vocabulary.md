---
type: Reference
title: Project metadata vocabulary
description: Explain how catalog classification, domain, tags and decision statuses support discovery
  without granting authority.
x-fak-source-id: metadata-vocabulary-source.2011bf39-91a8-4ab8-8b80-1c1be2bc51f1
tags:
- metadata
- catalog
- governance
---

# Project metadata vocabulary

This is the optional collection-specific vocabulary advertised by the manifest. FAK does not make it universal. Native OKF type describes the document kind, native tags describe cross-cutting topics, and FAK catalog role expresses the relationship (canonical, reference or redirect).

| Attribute | Meaning |
|---|---|
| classification | Discovery kind: charter, principle, standard, decision, architecture, requirements, reference, research, plan, scenario. |
| domain | Primary discovery domain: project, architecture, decisions, engineering, requirements, research, planning. |
| purpose | Manifest-level description of why this base exists (project-knowledge). |

The terms are local and open, not required enums. Prefer a few relevant lowercase kebab-case tags (e.g., architecture, validation, lint, diagnostics, versioning, governance, security, agentic-engineering, mvp, testing, research). Attributes and tags do not confer permission, source authority or normative obligations.

## Decision, maturity and evidence statuses

The decision register identifies founder-approved decisions, founder-directed intentions, proposals, superseded details and explicitly open questions. These statuses refer to the substance of engineering decisions, not publication maturity, OKF's lifecycle field, or evidence verification events. A seed review or PR merge does not mean that every proposed question is decided. Report observation, inference and untested claims separately. Do not assign a native OKF verification event without actual evidence.

## Identity conventions

Use distinct stable base, unit and source identities. Readable hyphenated descriptors plus UUIDs are an authoring convention; only identity component comparison follows the applicable FAK contract. Preserve identities through revisions, moves and descriptor changes. Directory or filename is not participation, authority or equality. FAK source locators anchor at the manifest; relative Markdown hyperlinks anchor at the containing document.

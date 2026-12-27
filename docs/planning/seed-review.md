---
type: Review Record
title: Seed adoption review and provenance
description: Review migration scope, historical source provenance, validation evidence and limitations
  before adopting in the public repository.
x-fak-source-id: seed-review-source.3c45aeb8-3ccb-4af9-b12a-7f6822d1c38e
tags:
- planning
- provenance
- validation
---

# Seed adoption review

Prepared 2026-12-26 (founder local date). This documentation-only seed proposes adoption of the established CLI architecture as project knowledge. It is not a new engineering decision, an approved stack, release, or working tool.

## Inputs and curation

- Working Space pages: Project Charter, Architectural Decisions, Architecture, Requirements & Acceptance Scenarios, Edge Cases & Test Scenarios, Planning, Research; consulted in their current 2026-12-26 state. Original private page links and raw conversation records are not published in this seed. Their individual decision approvals, proposals, trace, meaningful scenarios and open questions were consolidated. This is curated, not a verbatim export.
- Upstream FAK repository main observed at 8ed20e78318c80506e621947ecc900f789597483, with current [release index](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/README.md), [draft specification](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md) and companion schemas. It is unreleased. FAK D029 still describes tools/validator; founder approved CLI separation, upstream approval/reconciliation pending.
- Original C4 baseline: context/container/component DOT+PNG. Revised diagrams in this seed preserve the logical scope and explicitly show reports, stderr and exit; update unified pipeline and shared facts. The older PNGs are superseded, not committed alongside current ones.
- Codex technology-validation ZIP: original research report and complete POC files/test log/lockfile are retained, organized under research. Source zip SHA-256: 868b85a306d8094aff88d4741282e08adb5d323dfe96a0ed55b62764dc465917. Report body is preserved except removal of the private Space URL and conversion of two historical archive links to labeled text; managed source frontmatter added. No generated build artifacts, package caches or node_modules included. Original results not independently rerun.
- No proprietary employer material, raw transcript or private access URL is intentionally imported. Review all public content and licensing before publishing. No LICENSE is selected by this seed: the founder should choose, confirm rights/notices and add the intended license explicitly (upstream FAK uses Apache-2.0, but this seed does not choose it for a separate repository).

## Reconciliation

- Individual CLI-D001–036 identifiers retained. Earlier blanket proposed statement is not treated as controlling where later specific approvals exist; D002/D004 original proposal history remains distinct from later incorporated direction. D007 is open upstream; D013/D015 provisional aspects retained.
- CLI-D028 supersedes validate/lint subcommands; canonical examples use single operation with optional --lint.
- CLI-D010/027 supersede earlier waiver and strict-default terminology; default embedded policy, explicit config and strict override are clear. CLI-D029 supersedes source self-suppression; CLI-D030 defines relationship context.
- CLI-D025 refines completeness versus normative conformance, CLI-D034 supersedes proposed quantitative check accounting; D035/D036 bound failure and filesystem processing.
- Exact resource limits, normative orphan rule, stack/OKF integration, diagnostic inventory, precise report/config schema, platform and release criteria remain open.
- The base/unit/source IDs allocated here are new project identities, not reused upstream IDs. Source locators are manifest-relative, catalog entry body links file-relative; selected ADR passages share a source identity and keep independent unit IDs.

## Approval checklist

- Review README, scope, repository identity, license and contributor/agent guidance; adopt this seed through the founder's normal repository review workflow.
- Inspect decisions, especially outstanding upstream D029 and #13, plus new documentation authority transition. Confirm which working artifact becomes canonical after merge.
- Ensure the public repository does not receive secrets or restricted source material. Review imported POC code separately from production code; no root package tooling has been initialized.
- Run applicable schema, discovery, identity and OKF checks against the exact imported revision; record limitations and distinguish artifact checks from role conformance. A successful seed check does not certify factual or security properties.

## Seed checks

Checks performed locally on this seed before packaging (2026-12-26):

- FAK 0.1.0-draft.1 upstream JSON schemas: the manifest and all 50 individual catalog-entry instances passed. Custom consistency checks confirmed 14 unique managed sources, distinct identities, matching source references, home/vocabulary resolution, all managed sources cataloged, and valid selected headings for all 36 decision units.
- Relative Markdown links and anchors: 277 checks, zero issues. No symlinks or root production package/build scaffold. All 11 archived POC files matched the supplied originals byte-for-byte.
- Pinned OKF validator at revision dfef2d1572aba0f9a1b7d305f6cf02836b62cce1: exit 0; 89 Markdown files examined, zero errors, five W120 advisory warnings for ordinary non-concept Markdown (AGENTS.md, CONTRIBUTING.md, README.md, research/poc/README.md, research/poc/upstream/ACCESS-NOTES.md). Plain non-concept Markdown is permitted by OKF §11.1.
- These are scoped artifact checks, using a Python YAML safe-loader for generated frontmatter and schema checks, not an exhaustive FAK assessment or production parser evaluation. No original POC tests were rerun, nor were Windows behavior, all normative rules, factual assertions, or security properties certified. The original POC test results remain historical evidence. No full fak-conform validator exists yet.

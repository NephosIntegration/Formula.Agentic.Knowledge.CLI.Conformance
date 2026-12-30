---
type: Test Scenarios
title: Edge cases and test-design register
description: Find EC-001–043 and decision-specific candidate tests for scope, diagnostics, policy,
  failure and filesystem behavior.
x-fak-source-id: edge-cases-source.9d99d3b6-0506-4a8d-8d1b-f54d70f2c4de
tags:
- testing
- validation
- security
---

# Edge cases and test-design register

Stable working EC identifiers are preserved. These are scenario inputs and intended test expectations, not executed tests. Normative expectations require trace to the applicable specification; CLI choices are distinct from unresolved upstream questions. Refer to [acceptance scenarios](requirements.md) and [decision register](../decisions/decision-register.md).

| ID | Scenario | Expected behavior / status | Trace |
|---|---|---|---|
| EC-001 | Flat manifest/catalog/source layout, catalog locator . | Layout alone is valid | SPEC §§3.3, 5.1–5.2 |
| EC-002 | Catalog deeper than a source | Resolve source relative to manifest; layout alone valid | SPEC §5.2 |
| EC-003 | Separate catalog and docs directories | Layout alone valid | SPEC §§3.3, 5.2 |
| EC-004 | Ordinary uncataloged Markdown / unrelated asset | Absence of entry alone is not a violation | CLI-D007 |
| EC-005 | Managed source marker without designating relationship | Under pinned §5.5, report an orphan only when ownership is established and sufficient inspection rules out an eligible designation. Missing evidence leaves absence unconfirmed. | CLI-D007, FAK #13 |
| EC-006 | Nested independent example base | Establish independence using sufficient CLI boundary evidence. Exclude the subtree from selected-base membership without assessing child conformance or reporting its internal diagnostics. | CLI-D006/D007, FAK §5.5 |
| EC-007 | Multiple levels of nested bases | Counts and reconciliation proposed, not required | CLI-D007 |
| EC-008 | Multiple units designate a single managed source | No one-to-one restriction; evaluate each applicable identity relationship | SPEC §3.5, CLI-D030 |
| EC-009 | Two bases designate shared source | An external designation does not transfer ownership or replace the owning base's qualifying relationship. No external fetch in MVP. | FAK §5.5, CLI-D006 |
| EC-010 | Parent catalog root . overlaps nested catalog | Exclude artifacts of a confirmed independent subtree. When actual containment of the parent's declared catalog cannot be determined, stop dependent discovery and disclose the limitation. | SPEC §5.1–5.3, CLI-D007/D036 |
| EC-011 | External target unavailable | No external retrieval; report target resolution unassessed, local declarations assessed | CLI-D006 |
| EC-012 | Unreadable eligible artifact | Incomplete inspection; no inferred absence | SPEC §5.1 |
| EC-013 | Run from selected subdirectory with reliably absent exact manifest entry | Normative entry failure and exit 2 without upward search | CLI-D005/D012 |
| EC-014 | Explicit --base-path selects another root | Assess that selected base only | CLI-D005/D006 |
| EC-015 | Managed relationship and source identity mismatch | Normative violation when reliably compared | SPEC §3.5 |
| EC-016 | Multiple independent invalid entries | Report practical reliable findings | CLI-D008 |
| EC-017 | Invalid prerequisite blocks dependent check | No fabricated cascading finding; unconfirmed as applicable | CLI-D008/D033 |
| EC-018 | Unparseable manifest prevents establishing scope | Safe termination, reason and exit 2 if required assessment incomplete | CLI-D008/D012/D035 |
| EC-019 | Resource exhaustion or internal exception | Safe incomplete outcome, partial results where practical | CLI-D035 |
| EC-020 | Malformed entry blocks source relationship | Other independent entries remain eligible | CLI-D008 |
| EC-021 | Invalid source, independent catalog IDs | Reliable independent facts can be used | CLI-D008 |
| EC-022 | Invalid artifact with usable unrelated fact | Do not require entire artifact validity unnecessarily | CLI-D033 |
| EC-023 | Conformant entry lacks helpful navigation | No normative violation; candidate lint rule may advise | CLI-D003 |
| EC-024 | Lint encounters normative violation | Preserve normative classification and lint eligibility | CLI-D003 |
| EC-025 | Former advisory becomes normative in later contract | Applicable version determines classification; no retroactive duplication | CLI-D003 |
| EC-026 | Artifact A conformant, B invalid | Preferred artifact-level gate or declared whole-base MVP alternative | CLI-D003 |
| EC-027 | Structure valid but required relationship invalid | Not eligible for dependent lint | CLI-D003 |
| EC-028 | No findings but incomplete required validation | Not a successful validation or lint prerequisite | CLI-D003/D025 |
| EC-029 | No config | All applicable built-in lint rules eligible when requested and gated | CLI-D009 |
| EC-030 | Suppress one known lint code across artifacts | Other findings remain reportable | CLI-D009 |
| EC-031 | Lint suppression names normative code | Cannot suppress normative occurrence by lint configuration; exact mismatch diagnostic open | CLI-D009/D010/D015 |
| EC-032 | Unknown/retired suppression code | Nonblocking suppressible COMMON advisory, warning gate applicable | CLI-D016 |
| EC-033 | Suppressed advisory becomes normative | Lint code/config cannot hide normative violation | CLI-D003/D010 |
| EC-034 | Malformed effective lint config | Configuration failure / exit 2 | CLI-D012 |
| EC-035 | Embedded manifest suppression only | EMBEDDED applies actual policy | CLI-D027 |
| EC-036 | Explicit policy conflicts with manifest | Explicit replaces embedded; no merge | CLI-D027 |
| EC-037 | Explicit empty suppressions | Overrides embedded; no default merge | CLI-D027 |
| EC-038 | Unknown permitted tool attributes | Do not invent normative violation | SPEC §3.2 |
| EC-039 | Normative violation suppressed | Remains nonconformant; local exit may be 0 if complete, lint eligibility unchanged | CLI-D010/D012/D003 |

## Additional test candidates by decision

| Trace | Cases to implement when relevant |
|---|---|
| CLI-D011/012 | Default warning, warning gate, suppressed-only warning, all/mixed normative suppressions, incomplete plus known violation, missing manifest/config/access/exception, intentionally unassessed external target. |
| CLI-D013/014 | Stable originating code across lint toggle, full exact-code suppression, duplicate registry definitions, COMMON stable, deterministic knowledge generation and identity stability, removal policy, no runtime generation. |
| CLI-D015/016 | Severity unchanged, known nonsuppressible code named even when not detected, malformed identifier distinction, unknown/typo/newer/retired code advisory, known but unused code, common.suppress and explicit replacement, no recursive warning evaluation. |
| CLI-D017–020 | Three duplicate entries three occurrences, repeated code at distinct locations, missing optional location, context-specific suppression, zero or mixed findings, JSON retains all, every grouping reconciles, booleans real booleans, normalized registry metadata. |
| CLI-D021/022 | JSON parseable stdout with verbose stderr and pre-policy events including later-suppressed; same final results/exit; report schema success/failure; compatible vs breaking changes; no fabricated contract version. |
| CLI-D023/024 | Oversized body with valid metadata; required body inaccessible; optional/eligible lint unconfirmed; shared source fact reuse, unavailable vs absent, change/disappearance between loads; upstream tool failure vs normative finding. |
| CLI-D025/026 | Normative complete but eligible lint incomplete; same resource unneeded without --lint; ineligible lint vs unconfirmed; same code different approved catalog contexts; suppression still executes checks; no skip. |
| CLI-D027/028 | Strict and config conflict; strict plus warning gate; malformed embedded tool policy ignored in strict without ignoring normative envelope; help/version, unknown positional commands, explicit/empty config; consumer report comparison. |
| CLI-D029/030 | Foreign source self-suppression ignored; distinct relationship contexts, entry-local no redundant context, invocation-level no location/context, omit unavailable type, strict reports both. |
| CLI-D031 | Self-reference, cycles, symlinks/junctions, overlapping roots, partial discovery and the [CLI-D007 boundary evidence cases](requirements.md#reverse-integrity-and-nested-bases-cli-d007-upstream-13). Test marked invalid, reliably unmarked and unclassifiable manifests separately. Test proven independence despite unrelated child defects and uncertain actual catalog containment. |
| CLI-D032–034 | Sequential invocation with changed facts/policy; successful check no diagnostic; unknown applicability not false; unavailable prerequisite; one rule multiple codes; no mandatory per-check count; suppression independent. |
| CLI-D035/036 | Malformed YAML/recognized loader exceptions vs unexpected errors; independent recovery without speculative mechanisms; preserve partial report; later run reveals further findings; internal/external links and junctions, traversal, binaries ignored, permission denied, deep/oversized YAML, invalid encoding, huge file counts, concurrent changes; assert zero target writes. |

## Windows follow-up fixtures

These candidates follow from the [Windows POC-01 evidence](../../research/poc-01-okf-windows/README.md). Their expectations come from [pinned FAK §5.1](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#51-catalog-discovery-and-filesystem-boundaries) and the existing CLI decisions.

| ID | Scenario | Expected behavior / status | Trace |
|---|---|---|---|
| EC-040 | Marked catalog files with `.md` and mixed-case suffixes, exact `index.md` and `log.md`, and variants `Index.md` and `Log.md`. Use separate directories for case-only variants on case-insensitive volumes. | Discover exact lowercase `.md` only. Exclude exact reserved basenames at any depth. Marked variants such as `Index.md` and `Log.md` remain eligible. Verify the result independent of enumeration order. Report a scope limitation where the host cannot distinguish exact path spellings. | SPEC §5.1, CLI-D037 |
| EC-041 | Synthetic internal and external file symlinks, a dangling link, directory symlinks and junctions, and an index symlink to a synthetic sibling. | Resolve an explicitly selected root alias and eligible same-directory manifest file aliases. Leave external, nested or dangling manifest destinations unconfirmed. In the catalog increment, verify actual catalog containment, case and dot-name exclusions, independent-base boundaries and active descent cycles. Distinguish fixture setup blocks from assessed behavior. | CLI-D036 |
| EC-042 | Permission-denied eligible file or catalog directory with an independently confirmed violation elsewhere. | Report incomplete required inspection and preserve the confirmed violation. Do not infer absence from denied access. Distinguish a denied read from a test runner that could not establish the intended permissions. | SPEC §5.1, CLI-D035/036, extends EC-012 |
| EC-043 | Clean locked POC dependency provisioning, unavailable optional Python/PyYAML, and clean installed CLI invocation once packaging exists. | Record exact versions, lockfile install and invocation results. Report an unavailable comparator as a setup limitation. Verify installed production CLI behavior independently across supported platforms under the existing dependency boundary. | CLI-D037, roadmap A12 |

## Fixture strategy

Use temporary synthetic bases, including EC-001: knowledge.md, entry.md, source.md; EC-002: knowledge.md, source.md, metadata/catalog/entry.md, with manifest-relative source locator; EC-006/010: parent root . overlaps nested manifests/catalogs. Record fixture layout, relevant frontmatter, invocation, expected diagnostics, conformance/completeness, classification and trace. Static fixtures useful when complete expected behavior is fixed; generated fixtures useful for mechanics. Include clean and intentionally invalid cases. Do not place marked sample fixtures in the seed's active catalog or add a nested test base before scope rules are reviewed. Keep test evidence separate from mere fixture generation.

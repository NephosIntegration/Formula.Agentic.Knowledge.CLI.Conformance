## Context

The selected-base manifest, verified local contract assets, policy and final-report pipeline already exist. The foundation can inspect a bounded prefix of a regular file, parse YAML Core, preserve independently reliable facts and identify some filesystem changes. Its path handling currently serves root selection, the exact root manifest and operator configuration. The proposed work extends those capabilities at their demonstrated seams. [Foundation design and evidence](../archive/2026-12-29-establish-fak-conform-foundation/design.md) · [CLI architecture](../../../docs/architecture/architecture.md)

### Authority and traceability

The pinned prose and companion schemas jointly govern FAK. The pinned OKF applies where FAK adopts its representation. The OpenSpec deltas specify observable CLI behavior for these requirements. Decisions and EC identifiers below retain their existing meaning. New scenario IDs are local to this change.

| Subject | Normative source | CLI direction and scenario trace |
|---|---|---|
| Contract recognition, bounded frontmatter, role projection | [FAK §§2, 3.1–3.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/SPEC.md#2-versions-and-okf-applicability), [pinned schemas](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/tree/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/schemas), [OKF v0.3 §§3–4](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md#3-bundle-structure) | CLI-D024/D037. CAT-002, CAT-008, MSI-001–002 |
| Catalog and manifest advertisements | [FAK §§3.3, 5.1–5.3](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/SPEC.md#51-catalog-discovery-and-filesystem-boundaries) | CLI-D005/D006/D031/D036. EC-001–003/010/012–014/018/040–042. CAT-001–005, CAT-010 |
| Identity and forward relationships | [FAK §3.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/SPEC.md#35-catalog-entries-and-sources), [§§4.1–4.2](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/SPEC.md#41-identifiers-and-responsibilities), §§5.2–5.3 | CLI-D006/D008/D033. EC-008/011/015–017/020–022. CAT-008–010, MSI-001–004 |
| Membership and reconciliation | [FAK §5.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/SPEC.md#55-base-membership-and-reverse-integrity), [informative MEM-01–08](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/examples/conformance/0.1.0-draft.1/README.md#membership-and-reverse-integrity-cases) | CLI-D007/D031/D036. EC-004–010/012. CAT-004–007, MSI-004–010. EC-007 needs pruning at the first established boundary and no descendant-base counters. |
| Evidence, scope and safety | [FAK §§5.2–5.5, 6](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/SPEC.md#6-assessment-and-evidence) | CLI-D008/D024/D032–036. EC-012/016–022/041–042. CAT-003–005, MSI-003/007–010, RPT-001–002 |

[Decision register](../../../docs/decisions/decision-register.md) · [Requirements and existing acceptance scenarios](../../../docs/requirements/requirements.md) · [Assessment matrix](../../../docs/requirements/assessment-matrix.md) · [Edge-case register](../../../docs/requirements/edge-cases.md)

## Goals / Non-Goals

Apply the pinned rules to one selected base with bounded, read-only evidence. Keep catalog participation, source ownership, authorization and per-relationship identity distinct. Reuse invocation-scoped facts, preserve established violations, and make the reasons for unconfirmed work visible.

The initial scope excludes registry and transitive lookup, external retrieval, child-base conformance, content execution, selector interpretation, arbitrary attachment scanning, repair and in-base caching. Leave broader applicable OKF checks and lint as visible follow-on coverage. CLI-D036 relies on ordinary Node filesystem operations and OS permissions. Isolation and consistent snapshots remain the operator's responsibility.

## Decisions

These are implementation proposals under existing CLI-D identifiers. The founder review gates below identify the decisions still open.

### A. Share a bounded local evidence path

Keep the single invocation and exact root selection. Resolve the catalog locator and supported local source locators from the selected manifest directory. Accept catalog locator `.` and optional directory trailing slash. Interpret `.` and `..` component by component across indirection, with literal percent signs. Check exact spelling through directory enumeration and check resolved containment using path components. The catalog walk requires both selected scope and actual catalog containment. Check discovery exclusions on the route and actual destination relative to the catalog root. An explicit locator does not inherit catalog discovery filename filters.

Extend existing regular-file and observed-change handling for metadata. Cache only the useful invocation-local facts for repeat access to the same resolved destination. Keep the active descent path for cycles and retain enough route information to assess eligibility and overlapping boundaries. A repeated route to a destination off the active path is distinguishable from a cycle. Start with straightforward traversal and a few per-invocation collections. Set bounded enumeration, depth, candidate and byte budgets in the shared limits module after platform fixture review. Failed scope checks, permission, churn or limits carry reasons into dependent checks. [CLI-D024/D032/D035/D036](../../../docs/decisions/decision-register.md)

### B. Establish membership before attribution

Use bounded proof of a distinct base, such as a reliably identified manifest declaration with a valid distinct base identity and independently supportable root boundary. A same-identity copy, conflicting marker, unreadable or unclassifiable metadata cannot establish independence by itself. A conventional `knowledge.md` is a cheap probe point. Reliable absence of its marker removes that probe as evidence of a boundary. A proven child root is pruned before catalog or reverse scanning, including aliases into it. This still applies if unrelated child fields are invalid or its own catalog is unresolved. Record parent impact from uncertain routes. Do not emit child-internal diagnostics or seek deeper child manifests inside a proven boundary.

Keep catalog probes scoped to the evidence needed for catalog membership, including relevant ancestors of deep catalog routes. Use the same boundary evidence when enumerating managed candidates within selected scope, including outside a split catalog. Forward dependencies remain separately authorized and never change membership. Authorization of the selected root permits consideration of evidence within it, while ownership still needs affirmative collection evidence.

### C. Keep entry facts and relationship outcomes distinct

Use reliable marker presence to recognize participation and the projected `catalog-entry` and `managed-source` schemas for record shape. Bundle byte-for-byte copies from the same pin in implementation and verify their local references and digests with the existing contract loader. Share parsed YAML for applicable native OKF document checks. Inventory rule applicability and disclose deferred OKF rules and version discrepancies. An independently reliable fact can support a separate check when an unrelated part of the artifact fails.

Use opaque identity components for matching. Report observed catalog collisions without requiring complete inventory. Check manifest advertisements against local canonical/reference eligibility and independently check reference/redirect unit-address continuity. Skip transitive lookup. Source locators may be external or ambiguous. Use supported local interpretation only when established. Unknown, conflicting or unsupported interpretation remains unverified. A reliably missing managed-source file leaves retrieval and identity unverified under §5.3. It differs from an assessed source whose required marker is absent or whose identity mismatches.

### D. Reconcile using positive and negative evidence independently

The source marker makes a document a candidate. Evaluate owned candidates against eligible canonical managed relationships in the selected catalog. A usable positive designation must establish the same destination and exact source identity component. Multiple unit designations may qualify. The comparison starts with the verified resolved destination and reliable identity facts. Retain uncertainty where alias equivalence cannot be established.

| Evidence for an individual source | Reverse disposition |
|---|---|
| Source reliably belongs elsewhere or applicability is reliably absent | Outside selected reverse assessment or not applicable, as appropriate. |
| Managed candidate with unresolved ownership | Unconfirmed, even if no designation was found. |
| Owned source and one established eligible match | Source's reverse check passes even with unrelated inventory gaps. |
| Owned source, no match found, and a potentially eligible match remains unchecked | Unconfirmed. |
| Owned source and sufficient evidence rules out every eligible match | Orphan violation. |

A denied candidate may hide any designation. A reliably known reference, redirect or unmanaged role cannot supply one. A mismatch at a fully checked destination disqualifies that relationship and is independently reportable when applicable. It cannot establish source ownership or rule out other designations. An unresolved locator with a compatible ID, including a remote spelling that could designate the same resource, can block absence. Rule out irrelevant gaps only with reliable disqualifying evidence. Begin with a conservative inventory gap and simple per-source filters. Add finer accounting only where required to preserve an established answer. A positive match still requires eligibility evidence, and does not erase a separate collision, forward failure or catalog limitation.

### E. Deliver in two verifiable slices

One OpenSpec change keeps boundary and evidence semantics in one review. Two implementation slices expose different behaviors and let the founder authorize catalog/forward work without committing to unresolved reverse ownership criteria. Slice A exercises manifest → catalog → membership → forward relationship → report, with reverse reconciliation explicitly outstanding. Slice B adds candidate ownership and reverse proof using the same observed catalog facts. A catalog-only slice would leave the locator and eligibility seam untested with real source relationships. A single all-at-once implementation would defer platform feedback and entangle unresolved evidence rules with basic discovery. Split the implementation PRs if the founder authorizes the slices separately. Keep this proposal open until approved scope has been implemented and verified.

## Risks / Trade-offs

- **Ownership evidence.** The contract deliberately leaves the evidence method open. Broader automatic inference would improve coverage at the cost of false ownership and orphan findings. Prefer unconfirmed outcomes on ordinary unmatched candidates until a reliable method is approved.
- **Portable observation.** Case-insensitive hosts, links and junctions, permission setup and filesystem changes can prevent reliable observation. Record observed case behavior, fixture provisioning and unsupported operations separately. Reuse the existing CI and installed tarball harness. [Foundation workflow](../../../.github/workflows/foundation.yml)
- **False cascades.** Incomplete evidence can affect entry validity, relationship eligibility and absence in different ways. Keep established evidence available to independent checks and describe actual gaps in the existing report. Avoid additional report fields, per-check counters or dependency infrastructure unless review establishes a concrete requirement.

## Open Questions

1. **Founder approval before Slice A.** Approve the two-slice delivery and first-slice boundary probe. Confirm which declaration and resolved-root facts establish distinct governance, how aliases and same-identity copies are handled, and which catalog-root contradictions are proven invalid versus unconfirmed. The candidate approach uses reliable scoped manifest facts and distinct identity, with an explicit unconfirmed case when those facts cannot settle the boundary.
2. **Founder approval before Slice B.** Specify the affirmative local evidence that can establish ownership of a marked, unmatched source. A verified collection declaration with independently established extent is one option if a suitable existing declaration can be demonstrated. A dedicated owner field, staging convention or blanket root-ownership assumption would go beyond this proposal. Until the evidence source is approved, use controlled proof inputs for reconciliation tests and keep such real filesystem ownership cases unconfirmed. Require at least one approved end-to-end orphan fixture before claiming orphan detection works in the installed CLI.
3. **Founder approval before Slice B.** Confirm narrow eligibility for a canonical designation with unrelated representation defects or catalog identity collisions, and review destination equivalence for aliases and hard links. Prove resolved-path equivalence where available and leave ambiguous equivalence unconfirmed. Do not treat mere ID equality, an unresolved remote path or content equality as proof. Escalate material prose/schema ambiguities for upstream review before hard-coding outcomes.
4. **Implementation review for the relevant slice.** Confirm practical traversal budgets, the applicable OKF rule inventory and coverage gaps, and diagnostic meanings and relationship context before stabilization. Review the three-platform evidence, including any setup skips, before making compatibility claims.

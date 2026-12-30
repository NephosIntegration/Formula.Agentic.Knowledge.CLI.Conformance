## Context

Reuse the maintained catalog, membership, forward integrity and reporting capabilities for candidate-specific reverse reconciliation. [Increment 02A design and evidence](../archive/2026-12-30-implement-increment-02a-catalog-forward-integrity/design.md) · [CLI architecture](../../../docs/architecture/architecture.md)

### Authority and traceability

The pinned prose and companion schemas jointly govern FAK. The pinned OKF applies where FAK adopts its representation. The OpenSpec deltas specify observable CLI behavior for these requirements. Decisions and EC identifiers below retain their existing meaning. New scenario IDs are local to this change.

| Subject | Normative source | CLI direction and scenario trace |
|---|---|---|
| Contract recognition, bounded frontmatter, role projection | [FAK §§2, 3.1–3.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#2-versions-and-okf-applicability), [pinned schemas](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/tree/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/schemas), [OKF v0.3 §§3–4](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md#3-bundle-structure) | CLI-D024/D037. CAT-002, CAT-008, MSI-001–002 |
| Catalog and manifest advertisements | [FAK §§3.3, 5.1–5.3](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#51-catalog-discovery-and-filesystem-boundaries) | CLI-D005/D006/D031/D036. EC-001–003/010/012–014/018/040–042. CAT-001–005, CAT-010 |
| Identity and forward relationships | [FAK §3.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#35-catalog-entries-and-sources), [§§4.1–4.2](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#41-identifiers-and-responsibilities), §§5.2–5.3 | CLI-D006/D008/D033. EC-008/011/015–017/020–022. CAT-008–010, MSI-001–004 |
| Membership and reconciliation | [FAK §5.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#55-base-membership-and-reverse-integrity), [informative MEM-01–08](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/examples/conformance/0.1.0-draft.1/README.md#membership-and-reverse-integrity-cases) | CLI-D007/D031/D036. EC-004–010/012. CAT-004–007, MSI-004–015. EC-007 needs pruning at the first established boundary and no descendant-base counters. |
| Evidence, scope and safety | [FAK §§5.2–5.5, 6](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#6-assessment-and-evidence) | CLI-D008/D024/D032–036. EC-012/016–022/041–042. CAT-003–005, MSI-003/007–015, RPT-001–003 |

[Decision register](../../../docs/decisions/decision-register.md) · [Requirements and existing acceptance scenarios](../../../docs/requirements/requirements.md) · [Assessment matrix](../../../docs/requirements/assessment-matrix.md) · [Edge-case register](../../../docs/requirements/edge-cases.md)

## Goals / Non-Goals

Apply the pinned rules to one selected base with bounded, read-only evidence. Keep catalog participation, source ownership, authorization and per-relationship identity distinct. Reuse invocation-scoped facts, preserve established violations, and make the reasons for unconfirmed work visible.

The initial scope excludes registry and transitive lookup, external dependency retrieval, other-base conformance, content execution, selector interpretation, arbitrary attachment scanning, repair and in-base caching. Leave broader applicable OKF checks and lint as visible follow-on coverage. CLI-D036 relies on ordinary Node filesystem operations and OS permissions. Isolation and consistent snapshots remain the operator's responsibility.

## Decisions

These are implementation proposals under existing CLI-D identifiers. The founder review gates below identify the decisions still open.

Reuse the established [catalog assessment](../../specs/catalog-assessment/spec.md) and [forward managed-source integrity](../../specs/managed-source-integrity/spec.md) requirements. The reverse inquiry adds only the scoped evidence needed to resolve ownership and designation.

### Reconcile using positive and negative evidence independently

Reverse discovery begins with affirmative evidence of the exact top-level `x-fak-source-id` frontmatter marker. Reuse reliable parsed facts and use bounded, metadata-only probes where the selected collection evidence and authorized scope justify them. Do not recursively inventory arbitrary Markdown as potential knowledge units or use an unrestricted tree scan as fallback. An OKF `type`, `title`, a catalog-entry marker by itself, a marker-shaped string in the body, physical location, a conventional filename and lack of a designation provide no substitute for the managed-source marker. Reliably unmarked files are outside orphan detection. A reliably present but invalid marker remains eligible for applicable representation findings. An unreadable or ambiguous probe can leave required discovery unconfirmed without creating a managed-source candidate. Disclose any required discovery outside what the approved evidence method can cover.

Establish ownership using affirmative collection evidence. Evaluate selected-base owned candidates against eligible canonical managed relationships in the selected catalog. The catalog-entry walk under FAK §5.1 and the forward checks of explicit dependencies remain separate. A usable positive designation must establish the same destination and exact source identity component. Multiple unit designations may qualify. The comparison starts with the verified resolved destination and reliable identity facts. Retain uncertainty where alias equivalence cannot be established.

| Evidence for an individual source | Reverse disposition |
|---|---|
| Candidate-specific evidence places the source in another base without an unresolved selected-base ownership claim, or applicability is reliably absent | Outside selected reverse assessment or not applicable, as appropriate. |
| Managed candidate with unresolved ownership, including conflicting evidence or an inconclusive inquiry into a plausible other base | Unconfirmed, even if no designation was found. |
| Owned source and one established eligible match | Source's reverse check passes even with unrelated inventory gaps. |
| Owned source, no match found, and a potentially eligible match remains unchecked | Unconfirmed. |
| Owned source and sufficient evidence rules out every eligible match | Orphan violation. |

A denied eligible catalog entry probe may conceal a designation. This is an inventory gap for an already established source and does not classify the unreadable file as a managed source. A reliably known reference, redirect or unmanaged role cannot supply one. A mismatch at a fully checked destination disqualifies that relationship and is independently reportable when applicable. It cannot establish source ownership or rule out other designations. An unresolved locator with a compatible ID, including a remote spelling that could designate the same resource, can block absence. Rule out irrelevant gaps only with reliable disqualifying evidence. Begin with a conservative inventory gap and simple per-source filters. Add finer accounting only where required to preserve an established answer. A positive match still requires eligibility evidence, and does not erase a separate collision, forward failure or catalog limitation.

#### Candidate-specific local ownership inquiry

If evidence already settles ownership, use it. When a marked candidate may instead belong to another base, consider relevant bases discoverable from the candidate’s directory context and existing authorized boundary observations. Establish each base’s identity and boundary from reliable manifest evidence. Keep the inquiry within independently authorized local locations, checking actual containment and permission at every hop. Selection and physical proximity do not authorize a neighboring root. Do not widen permission through a declaration, a registry or a link. A plausible but unauthorized, unresolved or unreachable location remains an evidence gap where it matters to ownership.

Inspect the other base’s declared catalog just in time for this candidate. Apply the pinned catalog eligibility filters and resolve potential managed canonical designations from that base’s manifest directory. Inspect only the frontmatter, relationship fields and destination evidence needed to compare the already identified source. Stop when sufficient evidence settles the inquiry, including on a qualifying match if it settles ownership. Reuse bounded catalog and path helpers without starting another assessment or following other bases’ references, redirects or dependencies. A directory walk inside an authorized catalog is scoped to the candidate and does not initiate discovery of further bases or sources. Report only the impact on the selected assessment. Keep the inquiry free of other-base diagnostics and conformance claims.

An eligible other-base designation can corroborate that the source belongs elsewhere when combined with sufficient membership evidence. If the selected base’s ownership is established, the other designation cannot replace the owning catalog’s obligation. If ownership or eligibility remains unresolved, including conflicting ownership evidence, report the affected reverse check as unconfirmed. Failure to find a match elsewhere does not establish selected-base ownership. This applies FAK §5.5 using the access limits in §§5.1–5.3 and CLI-D036. It adds no ownership convention or universal FAK requirement.

### Delivery status

Slice A is implemented and verified in [Increment 02A](../archive/2026-12-30-implement-increment-02a-catalog-forward-integrity/design.md). Slice B proposes candidate ownership, bounded local inquiry and reverse proof using the same catalog and filesystem capabilities. Implementation requires separate founder approval.

## Risks / Trade-offs

- **Ownership evidence.** The contract deliberately leaves the evidence method open. Broader automatic inference would improve coverage at the cost of false ownership and orphan findings. Keep ownership unconfirmed for marked, unmatched candidates until a reliable method is approved.
- **Portable observation.** Case-insensitive hosts, links and junctions, permission setup and filesystem changes can prevent reliable observation. Record observed case behavior, fixture provisioning and unsupported operations separately. Reuse the existing CI and installed tarball harness. [Foundation workflow](../../../.github/workflows/foundation.yml)
- **False cascades.** Incomplete evidence can affect entry validity, relationship eligibility and absence in different ways. Keep established evidence available to independent checks and describe actual gaps in the existing report. Avoid additional report fields, per-check counters or dependency infrastructure unless review establishes a concrete requirement.

## Open Questions

1. **Founder approval before Slice B.** Specify the affirmative local evidence that can establish ownership of a marked, unmatched source, and approve the relevant directory scope, independent authorization and budgets for the candidate-specific inquiry. A verified collection declaration with independently established extent is one option if a suitable existing declaration can be demonstrated. A dedicated owner field, staging convention or blanket root-ownership assumption would go beyond this proposal. Until the evidence source is approved, use controlled proof inputs for reconciliation tests and keep such real filesystem ownership cases unconfirmed. Require at least one approved end-to-end orphan fixture before claiming orphan detection works in the installed CLI.
2. **Founder approval before Slice B.** Confirm narrow eligibility for a canonical designation with unrelated representation defects or catalog identity collisions, and review destination equivalence for aliases and hard links. Prove resolved-path equivalence where available and leave ambiguous equivalence unconfirmed. Do not treat mere ID equality, an unresolved remote path or content equality as proof. Escalate material prose/schema ambiguities for upstream review before hard-coding outcomes.
3. **Implementation review for the relevant slice.** Confirm practical traversal budgets, the applicable OKF rule inventory and coverage gaps, and diagnostic meanings and relationship context before stabilization. Review the three-platform evidence, including any setup skips, before making compatibility claims.

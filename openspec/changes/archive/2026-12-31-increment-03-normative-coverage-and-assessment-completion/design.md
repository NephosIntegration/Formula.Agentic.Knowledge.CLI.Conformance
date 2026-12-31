# Design

## Baseline and authority

CLI main is `91c6b86e8af7f0ba73c9002de3ebdf4b13a80e0a`. The [FAK contract and schemas](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/tree/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1) are draft `0.1.0-draft.1` at `2f1719c4ef6b740ec09335633ca76e1d126ebd4a`. [OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md) is pinned at `dfef2d1572aba0f9a1b7d305f6cf02836b62cce1`. Normative authority comes from those pins. The [inventory](coverage.md) distinguishes that authority, approved CLI policy and observed evidence.

## Source selection

The canonical managed and unmanaged schema branches both accept an optional string with `minLength: 1`. There is no deterministic interpretation grammar. Preserve the stored text and apply only schema constraints. Validate the independently applicable managed destination and ID when reliable, even if selection is structurally invalid. An invalid managed relationship remains ineligible for reverse designation under MSI-020. Keep source-unavailable gaps and CLI-D030 mismatch attribution. Never echo opaque selection text in diagnostics.

Remove the selection-specific limitation from `assessSource` in `src/catalog-assessment.ts`. Detect a reliably present selection declaration in either canonical source branch, independently of retrieval. Disclose once in the existing scope description in JSON and terminal that the selected passage was outside verification and that source evidence applies to the source as a whole. FAK §§3.5 and 6 distinguish the unverified passage from the assessed declaration and integrity evidence. This disclosure leaves required coverage and conformance unchanged.

## Native OKF representation and bundle context

Apply document rules to the selected manifest, participating catalog documents, and positively marked or explicitly designated managed sources where applicable. Use existing bounded YAML and verified file reads. Keep independent OKF facts when FAK projection fails. Unmanaged sources can be non-OKF. Inspect ordinary nonparticipating Markdown only where necessary for discovery and scope.

Discover exact lowercase `index.md` candidates in the authorized directories of the existing bounded assessment, including the selected root. Reuse directory-entry, containment, boundary and read evidence. Respect independently identified bases, resolved destinations and source-scope limits. An ordinary index without frontmatter is allowed and does not by itself identify a bundle. Use OKF §§2, 8 and 8.1 to distinguish bundle-root evidence, ordinary indexes and unconfirmed evidence. Evidence that reliably identifies bundle metadata can establish a boundary, including eligible extension-only root frontmatter under MSI-026. Preserve MSI-022–026, including ambiguity when evidence cannot establish the index role. Absence of metadata never violates the pin by itself. Where the enclosing bundle and subdirectory role are established, apply §8's subdirectory rule. A FAK manifest and an index listing supply no substitute for bundle and membership evidence, respectively.

Apply applicable reserved-file rules in the identified bundle context, including §8's index grouping structure, §9's log structure, chronology and ISO date headings, and the prohibition on log frontmatter. Allow conforming Markdown forms and avoid imposing the examples' exact headings, list punctuation, description text, or bold action labels. An absent optional index is valid. Disclose applicable explicit version differences independently of assessed pinned results under FAK §2. A known exclusion or reliably ordinary index supplies no coverage gap on its own. An unclassifiable candidate only blocks completion when a required applicability or eligibility decision depends on it. Keep document, reserved-file and whole-bundle claims separate.

Use bounded streaming UTF-8 validation where full UTF-8 Markdown is required under OKF §4. Reuse the same authorized, change-checked reads and avoid buffering unrelated bodies. Check deterministic native obligations on the applicable subject. Use the §5 timestamp forms, §11.2 tolerated optional values and §10.2 required runtime for Attested Computation. Validate applicable §6 URI-reference syntax on recognized OKF links and URI fields. For provenance resources, FR-01 applies syntax checks only when an explicit scheme establishes URI intent, preserving descriptive and relative spellings as allowed scope representations. Broken destinations remain permitted. Use §4.2 and §5.1 when a claim-attribution footnote is identifiable from the representation. Do not infer author intent or require citations for every claim. Use bounded body evidence for the applicable structural rules in §§8–10, including supplied §10.3 inline or file representations. Absence of both forms establishes non-attestability alone. A missing optional attester or a computation file that cannot be followed supplies no violation merely on consumer attestability grounds. Evaluate optional shapes against §11.2 before assigning a violation. The [candidate lint inventory](lint-candidates.md) records guidance separately.

## Local FAK relationships

Validate each relationship according to its role in FAK §§3.5, 4.1–4.2 and 5.2–5.5.

- **Reference and redirect.** Validate the complete typed address, decode identities once and check unit continuity from the entry. Check the declared shape of any direct base hint and apply the local manifest locator rules when it is established as a local file locator. Retain explicit registry qualification. The pin requires identity verification after independently authorized retrieval. The address and hint alone require no separate target-existence scan, whether the address names the selected base or another base. Use already established catalog evidence for locally provable identity, duplicate and eligibility facts. A matching declaration gives no assurance about the destination or verified hops.
- **Managed canonical source.** Validate its projected declaration and distinct source identity. Use the verified authorized destination and compare the marker's identity. Preserve local reverse reconciliation and disclose unavailable evidence needed to assess the managed relationship, including when remote retrieval is outside this increment.
- **Unmanaged canonical source.** Validate the declared source role, location and selection and the absence of a FAK source ID. Apply the local locator rules where a local interpretation is established. The schema allows provider-native locators. Do not require proof of existence, managed identity or OKF conformance for an unmanaged destination. Never widen the search to guess a locator's meaning.

Replace the generalized unresolved-target flag with evidence of applicable checks and the scope of unrequested retrieval. General-purpose destination validation and link traversal remain outside the design.

## Evidence and reporting

Have the existing manifest and collection paths return or record affirmative completion of the work they own, with focused reasons for skipped or blocked prerequisites. Reuse the existing catalog completeness and discovery state with explicit outcomes for stages that can stop early. Derive FAK and native OKF independently. A capability is COMPLETE when its required checks finish with passes or established failures. It is UNCONFIRMED when relevant applicability or evidence is unresolved. Use NOT_APPLICABLE or NOT_REQUESTED only when established and with a reason. A known exclusion records scope. It blocks completion only if it leaves an otherwise required check unresolved. Under CLI-D033 a rule outcome records whether the check passed, failed, remained unconfirmed or did not apply. Occurrences are reportable observations and can have a different cardinality. Under CLI-D034 carry only facts needed for eligibility and completion, alongside existing occurrence counts. Use no per-rule ledger, mandatory check counts, scheduler or plugin framework.

Replace the unconditional FAK and OKF limitations in `collectEvidence`, the shared capability derivation in `evaluate`, and the always-false argument at the CLI entry point together, after coverage lands. Establish why work was skipped even when no occurrence is emitted. A decisive failure settles its own check. An invalid prerequisite can still leave a different required check unconfirmed. Preserve the approved missing-manifest exit 2. Audit each current generalized gap, including `unresolvedTargets`, the first-blocker heuristic, hidden-path results, invalid versus unknown managed roles, breached bounds, narrowed scope and partially available schemas. Stop safely and retain reliable facts under CLI-D035/036. Apply suppression downstream and render a single evaluated report under CLI-D010/012/020/025/030/034.

| Evidence | Conformance | Complete | Policy passed | Exit |
|---|---|---|---|---|
| Required checks finish, no violation, effective policy passes | CONFORMANT | true | true | 0 |
| Required checks finish, no violation, warning gate fails | CONFORMANT | true | false | 1 |
| Required checks finish, known unsuppressed violation | NONCONFORMANT | true | false | 1 |
| Required checks finish, all violations suppressed and warning gate passes | NONCONFORMANT | true | true | 0 |
| Required evidence or effective policy is unavailable, no known violation | UNDETERMINED | false | false | 2 |
| Required evidence or effective policy is unavailable, known violation | NONCONFORMANT | false | false | 2 |

Both renderers use the same evaluated data. JSON retains suppressed occurrences and generic location/context. Terminal omits suppressed occurrence detail. Keep the current report schema and distinguish scope disclosure from a blocking limitation. Confirm capability-specific completion even when another capability or invocation evidence forces exit 2.

## Founder decisions

D1–D5 are settled for this planning change.

1. **D1 Selection.** Validate each declaration and applicable source integrity. Disclose the scope of passage verification once without making opacity a completion blocker.
2. **D2 Bundle evidence.** Discover exact in-scope indexes and distinguish bundle evidence from ordinary directory indexes. Apply only the pinned requirements.
3. **D3 OKF.** Enforce applicable deterministic normative requirements. Record helpful guidance separately for the follow-on lint increment.
4. **D4 Local relationships.** Apply each role's contract. Verify local facts within approved authorization without adding a generic link validator.
5. **D5 Identity history.** Assess the selected snapshot under FAK §§1.1, 4.1 and 6. Preserve findings about observed collisions and competing canonical mappings within scope. Historical stability and claims outside the selected snapshot require different evidence.

No material interpretation blocks this planning review. Reopen a settled decision only if a concrete conflict in the pins or implementation evidence requires it. Keep any affected required check unconfirmed until the conflict is resolved.

## Delivery sequence

Preserve the approved two-PR implementation strategy. PR #13 implements 03A selection and normative coverage with bounded fixtures and conservative incomplete reporting. The founder authorized final synchronization and archival of this completed slice while retaining the [approved 03B handoff](deferred-03b.md). The evidence-derived completion design above and its full acceptance matrix remain outstanding; they are not synchronized into maintained requirements by this archival. Keep the existing invocation state and local infrastructure under PEP, PND, SOLID and CLI-D035–037. PR #13 must pass founder review and be merged before separately authorized 03B work begins. No production behavior changes in final cleanup.


## Founder exception review FR-01–FR-03

The [coverage review](coverage.md#fr-01fr-03-founder-review-dispositions) records exact pinned sections and the implemented dispositions. Native diagnostics use specific registry entries for naturally independent failures. Required runtime, timestamp, actor and supplied URI checks preserve optional-family tolerances.

Index sections may contain no entries, while an established index still needs a section. Conditional future guidance for an exact index without bundle metadata acknowledges ordinary subdirectory indexes and does not infer a root from the filename. Founder-approved FR-02 loads an explicit operator file once before dependent reads. Two invocation-scoped Markdown budgets control retained structural text and aggregate body reading. Streaming decoding removes the redundant per-document body ceiling. Existing warning policy remains downstream from validators.

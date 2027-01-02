# managed-source-integrity Specification

## Purpose

Define forward assessment of local managed-source relationships and reverse reconciliation of managed sources within the operator's asserted scope.

## Requirements

### Requirement: Forward managed-source identity

The CLI SHALL assess supported local canonical managed locators from the manifest directory and verify permission and actual destinations before retrieval. It SHALL check the managed marker and compare source identity components exactly when evidence permits. It SHALL disclose dependent gaps and keep dependencies separate from ownership and discovery. It SHALL avoid external or transitive retrieval.

#### Scenario: MSI-001 Manifest-relative identity match

- **GIVEN** entries in a deep catalog designate `docs/manual%20notes.md`, relative to the manifest, with distinct unit identities and source descriptors
- **AND** the reachable source at that literal path has the same source identity component as both designations
- **WHEN** the base is assessed
- **THEN** both identity checks pass independently without decoding the percent sign or anchoring at the entries
- **AND** metadata-only checks need no full body read

#### Scenario: MSI-002 Reliable mismatch and missing marker

- **GIVEN** one reachable managed source declares a different identity component and another reachable Markdown document reliably lacks the required marker
- **WHEN** the relevant forward checks run
- **THEN** each relationship has an established finding for its own condition
- **AND** these findings alone do not establish any orphan

#### Scenario: MSI-003 Unavailable or unapproved destination

- **GIVEN** declarations use a remote URL, an unsupported or ambiguous locator, a locally missing file, and a route that would leave authorized scope through indirection before a subsequent parent step
- **WHEN** the CLI assesses the relationships
- **THEN** it assesses the local declaration and discloses which retrieval and identity checks remain unconfirmed
- **AND** it does not make network requests, guess an interpretation, or read outside scope

#### Scenario: MSI-004 Explicit dependency across an independent boundary

- **GIVEN** a selected-base canonical entry names a managed source in an established independent subtree
- **WHEN** the base is assessed
- **THEN** the dependency must be independently authorized for forward inspection, otherwise the dependent check remains unconfirmed
- **AND** the explicit route alone does not enroll that source or subtree in parent reverse assessment, and does not trigger child validation

#### Scenario: MSI-016 Managed-source YAML projection reaches a processing limit

- **GIVEN** projection of otherwise valid YAML frontmatter reaches the local value or depth ceiling
- **WHEN** the CLI cannot establish the source mapping
- **THEN** dependent checks remain unverified without a fabricated normative violation
- **AND** independently established metadata and relationship violations remain reportable

### Requirement: Affirmative managed-source discovery

The CLI SHALL admit reverse candidates only when bounded, authorized frontmatter evidence establishes the exact top-level `x-fak-source-id` marker. It SHALL use bounded recursive metadata probes in the operator’s asserted scope, exclude reliably unmarked Markdown and prune identified independent bases. An inconclusive probe SHALL disclose affected required discovery without creating a candidate.

#### Scenario: MSI-011 Managed-source marker cannot be established

- **GIVEN** an authorized, relevant probe cannot establish whether a document has the managed-source marker because the metadata is unreadable, changed or truncated by a limit
- **WHEN** reverse discovery runs
- **THEN** the CLI discloses the affected discovery gap without classifying the document as a managed-source candidate or reporting an orphan for it

### Requirement: Source discovery representation boundaries

The CLI SHALL inspect authorized reserved Markdown names for claims and report a representation finding for any recognized claim there. It SHALL probe authorized hidden Markdown for document evidence independently of OKF bundle eligibility. It SHALL disclose known bundle exclusions and leave bundle-dependent checks unverified where eligibility cannot be established.

#### Scenario: MSI-022 Reserved Markdown names can contain invalid source claims

- **GIVEN** the source scope contains an `index.md` and a `log.md` with managed-source markers, and an ordinary unmarked log
- **WHEN** the CLI checks source evidence, including an explicit designation to a marked reserved file
- **THEN** it reports representation findings for the marked reserved documents and rejects the designation
- **AND** it reports neither a source violation for the unmarked log nor an orphan for a reserved document

#### Scenario: MSI-023 Authorization and bundle membership of hidden paths

- **GIVEN** a dot-prefixed managed-source route is authorized within the selected base
- **WHEN** the CLI assesses it by default or under an explicit source-root assertion
- **THEN** it probes the document for a managed-source marker and reports independently established representation findings
- **AND** it reports a known bundle exclusion and rules out the affected designation even through aliases and explicit source-root selection
- **AND** it leaves bundle-dependent checks unverified when relevant bundle evidence is unreadable or unclassifiable
- **AND** it does not infer ownership or report an orphan from bundle exclusion alone

#### Scenario: MSI-025 Hidden document evidence is unreadable within an identified bundle

- **GIVEN** a hidden Markdown document is authorized for probing but its frontmatter cannot be read, and the applicable bundle exclusion is established
- **WHEN** the CLI assesses reverse integrity
- **THEN** it reports the document inspection gap separately from the known bundle exclusion
- **AND** it preserves independently established representation and orphan findings for other sources

#### Scenario: MSI-026 Extension metadata and ambiguous index evidence

- **GIVEN** a hidden source has both an apparent catalog designation and an ancestor `index.md`
- **WHEN** the index has independently established bundle metadata or well-formed extension-only frontmatter
- **THEN** the CLI rules out that designation and preserves any independent representation findings on the index
- **AND** an index without frontmatter supplies no local boundary evidence
- **AND** malformed, unreadable or role-ambiguous frontmatter leaves bundle-dependent eligibility unverified when no other evidence establishes the boundary
- **AND** the CLI reports no orphan from a known exclusion or an unresolved boundary alone

### Requirement: Evidence-based reverse reconciliation

The CLI SHALL use the operator's scope assertion and reliable boundary evidence to establish ownership separately from candidate status. An eligible canonical designation matching destination and identity SHALL satisfy reverse integrity despite unrelated gaps. The CLI SHALL report an orphan only with established ownership and absence of every eligible match. Otherwise it SHALL disclose dependent uncertainty.

#### Scenario: MSI-005 One or several eligible designations

- **GIVEN** membership of a managed source is established and two eligible canonical entries with distinct unit identities designate its actual destination with the matching source identity
- **WHEN** the source is reconciled, including a run with an unrelated unreadable entry
- **THEN** its reverse check is satisfied in both runs, with no one-to-one restriction or orphan finding
- **AND** any remaining catalog inventory limitation still appears in the report

#### Scenario: MSI-006 Established orphan alongside ordinary Markdown

- **GIVEN** the operator invokes assessment at a valid base root and that assertion covers a reliably marked source with established selected-base membership
- **AND** sufficient inspection rules out every eligible matching designation
- **AND** nearby documents lack designations and contain plain Markdown, ordinary OKF frontmatter, or a marker lookalike in the body, with no top-level `x-fak-source-id`
- **WHEN** reverse reconciliation runs
- **THEN** it reports an orphan for the owned managed source only
- **AND** the other documents are excluded from reverse reconciliation regardless of their names or placement

#### Scenario: MSI-007 Incomplete inspection with a separate violation

- **GIVEN** a source has established ownership and no observed match, but a denied, changed, unreadable or budget-limited eligible catalog entry or catalog directory could conceal one
- **AND** another relationship has a proven mismatch
- **WHEN** the CLI assesses the base
- **THEN** reverse reconciliation for the unmatched source remains unconfirmed without an orphan finding
- **AND** the independent mismatch is retained

#### Scenario: MSI-008 Same identity at the wrong destination and ineligible roles

- **GIVEN** an owned source has no eligible matching designation after sufficient inspection
- **AND** apparent alternatives include the same source ID at another actual file, a mismatching ID at its own file, an unmanaged entry, a reference, a redirect and a declaration in another base
- **WHEN** the source is reconciled
- **THEN** none satisfies the reverse requirement and the source is an orphan
- **AND** the reliable forward mismatch remains an independent finding

#### Scenario: MSI-009 Uncertain ownership or ambiguous candidate

- **GIVEN** an unmatched marked source sits below a plausible but unconfirmed boundary, or its only candidate ownership evidence is its marker and physical location
- **WHEN** the CLI assesses the selected base
- **THEN** reverse integrity is unconfirmed for that candidate, even with an otherwise complete catalog
- **AND** it reports no orphan

#### Scenario: MSI-010 Unresolved destination equivalence

- **GIVEN** a canonical managed declaration with a compatible source identity uses a remote or unresolved locator that could designate the same resource as an owned unmatched local source
- **WHEN** local-only reconciliation cannot establish or rule out destination equivalence
- **THEN** the reverse check remains unconfirmed without an orphan finding or remote fetch

#### Scenario: MSI-013 Ownership would require broader investigation

- **GIVEN** evidence is insufficient to resolve whether the marked candidate belongs to an independent base
- **WHEN** the CLI assesses the selected base
- **THEN** the affected reverse check remains unconfirmed without an orphan finding
- **AND** the CLI does not inspect another base’s catalog or expand its assessment scope

#### Scenario: MSI-015 Selected-base ownership is already established

- **GIVEN** the asserted source scope and reliable boundary evidence establish ownership and the inspected catalog lacks an eligible designation
- **WHEN** the CLI performs reverse reconciliation
- **THEN** it reports an orphan without consulting neighboring catalogs

### Requirement: Reliable canonical designation evidence

The CLI SHALL require the native OKF Catalog Entry role, the FAK canonical role and a managed relationship that satisfies the pinned closed source mapping. It SHALL compare resolved destinations and exact source identities. It SHALL retain independent representation and identity-collision findings. It SHALL leave materially uncertain relationships or destination equivalence unverified.

#### Scenario: MSI-017 Independent relationship evidence survives unrelated defects

- **GIVEN** a canonical managed entry with an unrelated representation defect reliably designates the same source destination and identity
- **WHEN** a duplicate unit identity is found without a competing canonical relationship for that unit
- **THEN** the designation satisfies the reverse check and the independent defects remain reportable
- **AND** competing canonical claims that make the designation ambiguous leave the affected reverse check unverified

#### Scenario: MSI-019 Resolved-path evidence and aliases

- **GIVEN** multiple symbolic routes reach one verified source destination within scope
- **WHEN** reverse discovery processes them
- **THEN** it assesses the source once and accepts a qualifying match through any of those routes
- **AND** a multiply linked source without a verified match at its resolved path remains unverified

#### Scenario: MSI-020 Structurally invalid relationship cannot designate an owned source

- **GIVEN** an owned source's actual destination and identity match a canonical entry whose managed source mapping contains an unknown property or an invalid optional value
- **WHEN** the CLI assesses the relationship
- **THEN** it retains the structural validation failure and rules out that designation
- **AND** reports an orphan only if it has ruled out every eligible alternative
- **AND** an absent optional property alone does not invalidate a designation

#### Scenario: MSI-021 Relationship eligibility cannot be established

- **GIVEN** an owned source has a plausible matching canonical relationship, but the applicable schema or necessary relationship evidence is unavailable
- **WHEN** no other eligible match is established
- **THEN** the CLI leaves reverse integrity unverified without an orphan finding and retains any independently established failure

#### Scenario: MSI-024 Both catalog roles are required for designation eligibility

- **GIVEN** a marked catalog document supplies matching managed-source identity and destination evidence
- **WHEN** the native role is missing or wrong, or the FAK role is noncanonical
- **THEN** the relationship does not satisfy reverse integrity and applicable validation findings remain reportable
- **AND** when role evidence is inconclusive and no eligible alternative is established, reverse integrity remains unverified
- **AND** a missing title alone does not disqualify a relationship with established roles, identity and destination

### Requirement: Completion evidence from bounded reverse reconciliation

The CLI SHALL treat established positive matches and established orphans as concluded reverse checks. It SHALL identify evidence gaps that affect required discovery, ownership, destination equivalence or designation eligibility. A known exclusion SHALL block completion only where required checks remain unresolved.

#### Scenario: MSI-027 Established local orphan with otherwise complete evidence

- **GIVEN** an owned managed concept lacks an eligible canonical designation and all evidence needed to establish ownership and absence is available
- **WHEN** the CLI assesses its local base
- **THEN** it counts the orphan as a confirmed normative violation
- **AND** the completed orphan check supplies no coverage limitation of its own

#### Scenario: MSI-028 Preserve a positive match without inferring an unrelated orphan

- **GIVEN** an established owned source has a matching designation at its actual destination
- **AND** another candidate might be designated by unreadable catalog evidence
- **WHEN** reverse reconciliation runs
- **THEN** the positive match remains established and the unmatched candidate's reverse check remains unconfirmed
- **AND** no orphan is inferred from the unreadable catalog evidence

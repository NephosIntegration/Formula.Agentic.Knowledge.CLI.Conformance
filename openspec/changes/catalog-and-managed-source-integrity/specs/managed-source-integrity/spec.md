## ADDED Requirements

### Requirement: Affirmative managed-source discovery

The CLI SHALL admit reverse candidates only when bounded, authorized frontmatter evidence establishes the exact top-level `x-fak-source-id` marker. It SHALL exclude reliably unmarked Markdown and avoid recursively inventorying arbitrary Markdown as potential knowledge units. An inconclusive probe SHALL disclose affected required discovery without creating a candidate.

#### Scenario: MSI-011 Managed-source marker cannot be established

- **GIVEN** an authorized, relevant probe cannot establish whether a document has the managed-source marker because the metadata is unreadable, changed or truncated by a limit
- **WHEN** reverse discovery runs
- **THEN** the CLI discloses the affected discovery gap without classifying the document as a managed-source candidate or reporting an orphan for it

### Requirement: Evidence-based reverse reconciliation

The CLI SHALL establish ownership independently of managed-source candidate status. An owned source SHALL pass with any eligible canonical managed entry in its base matching actual destination and identity, even with unrelated inventory gaps. The CLI SHALL report an orphan only with established ownership and absence of every eligible match, and SHALL disclose dependent uncertainty.

#### Scenario: MSI-005 One or several eligible designations

- **GIVEN** membership of a managed source is established and two eligible canonical entries with distinct unit identities designate its actual destination with the matching source identity
- **WHEN** the source is reconciled, including a run with an unrelated unreadable entry
- **THEN** its reverse check is satisfied in both runs, with no one-to-one restriction or orphan finding
- **AND** any remaining catalog inventory limitation still appears in the report

#### Scenario: MSI-006 Established orphan alongside ordinary Markdown

- **GIVEN** a reliably marked valid managed source has affirmative selected-base ownership evidence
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

### Requirement: Candidate-specific local ownership evidence

When ownership of a marked candidate may lie elsewhere, the CLI SHALL check relevant independently identifiable local bases only within authorized scope. It SHALL gather only evidence needed to establish ownership and an eligible canonical managed designation matching actual destination and source identity. It SHALL stop when the candidate's status is settled or the bounds are reached. It SHALL avoid global, registry or network discovery and transitive assessment.

#### Scenario: MSI-012 Matching designation helps establish ownership elsewhere

- **GIVEN** ownership of a marked candidate may lie with a relevant nested or neighboring base
- **AND** the other base is independently identifiable and authorized for the inquiry
- **WHEN** its membership evidence and an eligible canonical managed designation with the same destination and identity establish that the source belongs elsewhere
- **THEN** the CLI excludes the source from selected-base orphan findings
- **AND** it stops the inquiry once the evidence settles the candidate, without expanding selected-base discovery

#### Scenario: MSI-013 Unavailable or inconclusive other-base evidence

- **GIVEN** a marked candidate may belong to a plausible other base
- **AND** the necessary location is unauthorized or the evidence is denied, changed, conflicting, or beyond the inspection budget
- **WHEN** ownership or designation eligibility remains unresolved after considering authorized evidence
- **THEN** the selected reverse check remains unconfirmed and no orphan is reported
- **AND** the CLI does not read unauthorized targets or widen the search

#### Scenario: MSI-014 False matches do not settle alternative ownership

- **GIVEN** an inquiry finds a canonical managed declaration with the right source ID at a different destination and another declaration with a different ID at the candidate's actual destination
- **AND** an ordinary OKF document and a registry-marked document are present but neither declares a FAK base
- **WHEN** no other evidence settles ownership of the source
- **THEN** neither designation establishes a qualifying match and neither document establishes a base
- **AND** failure to find a match elsewhere leaves ownership unconfirmed without an orphan finding

#### Scenario: MSI-015 Selected-base ownership is already established

- **GIVEN** a marked source is established as owned by the selected base and its catalog lacks an eligible designation after sufficient inspection
- **AND** a neighboring base could designate the same source
- **WHEN** the CLI performs reverse reconciliation
- **THEN** the other base's designation cannot discharge the selected base's reverse obligation
- **AND** the CLI reports the selected-base orphan without initiating an alternate-ownership inquiry

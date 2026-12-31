# Managed-source integrity delta

## ADDED Requirements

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

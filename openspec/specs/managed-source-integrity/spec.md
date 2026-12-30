# managed-source-integrity Specification

## Purpose

Define forward assessment of eligible local managed-source designations and their source identities.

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

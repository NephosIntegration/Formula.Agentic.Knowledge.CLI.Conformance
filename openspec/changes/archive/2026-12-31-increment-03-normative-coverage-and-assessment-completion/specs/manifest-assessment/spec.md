# Manifest assessment delta

## ADDED Requirements

### Requirement: Independent manifest representation evidence

The CLI SHALL distinguish a reliably established manifest representation violation from unavailable evidence. It SHALL preserve observable native OKF results when the declared FAK version or applicable packaged schema prevents version-specific projection checks.

#### Scenario: MAN-001 Reliably malformed frontmatter versus bounded evidence

- **GIVEN** one selected manifest has an opening delimiter and a reliable end of file without a closing delimiter
- **AND** a separate selected manifest has a frontmatter read that stops at a local resource ceiling before it can establish a closing delimiter
- **WHEN** the CLI assesses each base
- **THEN** it reports the established missing delimiter violation in the first base and an unconfirmed read in the second
- **AND** it reports dependent catalog or managed-source work as unconfirmed whenever the required manifest evidence is unavailable

#### Scenario: MAN-002 Unsupported FAK declaration and independent OKF facts

- **GIVEN** the selected manifest has a well-formed unsupported FAK version and reliable native representation evidence
- **WHEN** the CLI assesses it
- **THEN** it discloses that FAK version-dependent assessment is blocked
- **AND** it preserves independent native OKF results established within the assessment's authorized scope
- **AND** it does not imply that applicable document checks on unreadable or unidentified artifacts completed

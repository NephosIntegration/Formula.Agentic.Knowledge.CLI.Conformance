# manifest-assessment Specification

## Purpose

Define how the foundation CLI inspects and validates the selected root manifest using bounded reads and the pinned FAK contract.

## Requirements

### Requirement: Bounded manifest evidence

The CLI SHALL find the exact root entry by enumeration and read only an eligible regular file directly in the resolved root directory. Proven absence or a wrong-kind exact entry SHALL produce a normative representation failure. It SHALL disclose unresolved or out-of-scope destinations and distinguish confirmed absence from denied, changed, oversized or inconclusive evidence. It SHALL limit input to required metadata and perform assessment read-only without external retrieval.

#### Scenario: Exact spelling on a case-insensitive volume

- **GIVEN** reliable enumeration shows only `Knowledge.md`
- **WHEN** the operator selects that root
- **THEN** the CLI reports the required entry violation without substituting the differently spelled file

#### Scenario: Same-directory manifest alias

- **GIVEN** the exact manifest entry resolves to a regular file directly in the selected root
- **WHEN** the CLI assesses the manifest
- **THEN** it reads the destination and evaluates its content independently
- **AND** relative paths anchor at the selected base root

#### Scenario: Out-of-scope or unresolved manifest destination

- **GIVEN** the exact manifest entry resolves outside the root directory, into a descendant directory, or cannot resolve
- **WHEN** the CLI attempts manifest assessment
- **THEN** it reports the dependent work as unconfirmed
- **AND** it leaves out-of-scope content unread and does not report the exact entry as absent

#### Scenario: Denied read or inconclusive route

- **GIVEN** a required candidate cannot be read safely under current permissions or the route cannot be reliably classified
- **WHEN** assessment attempts to establish evidence
- **THEN** it leaves the dependent work unconfirmed and exits 2
- **AND** it does not infer absence

#### Scenario: Observed change during read

- **GIVEN** file evidence changes during bounded inspection and the CLI detects the change
- **WHEN** it produces the assessment report
- **THEN** the dependent manifest assessment remains unconfirmed

#### Scenario: Metadata limit reached

- **GIVEN** the CLI cannot establish complete frontmatter within the configured resource limits
- **WHEN** assessment reaches a limit
- **THEN** it reports the limitation without inferring a syntax or shape violation from truncated input

#### Scenario: Body and other artifacts are outside the slice

- **GIVEN** readable complete frontmatter followed by a large body and unrelated files
- **WHEN** the CLI assesses manifest metadata
- **THEN** it does not require materializing the entire body or evidence from other base artifacts for this metadata check
- **AND** it creates no files or caches in the base

#### Scenario: Selected root lacks a required manifest entry

- **GIVEN** reliable inspection finds no exact `knowledge.md` in the selected root or establishes that the entry is a directory
- **WHEN** the CLI assesses the selected root
- **THEN** it reports an established representation violation without seeking another manifest

### Requirement: Manifest contract recognition

The CLI SHALL check reliable evidence for the applicable manifest envelope and logical data rules before projecting the record. It SHALL distinguish an invalid version declaration from a supported declaration and a well-formed unsupported version. For a supported version it SHALL apply the matching packaged structural contract offline. It SHALL preserve independent violations when version-dependent or asset-dependent checks cannot run.

#### Scenario: Supported record

- **GIVEN** a readable root manifest declares `0.1.0-draft.1`, uses the applicable envelope and has a valid projected record
- **WHEN** the matching verified assets are available
- **THEN** the CLI reports no manifest structural violation
- **AND** it reports assessed specification provenance and outstanding capability scope

#### Scenario: Invalid recognized manifest

- **GIVEN** evidence reliably establishes manifest data with malformed YAML, a logical data violation, duplicate projection fields or an invalid projected property
- **WHEN** the CLI assesses the applicable rule
- **THEN** an established violation is reported
- **AND** checks whose prerequisites failed are left unconfirmed when applicable

#### Scenario: Numeric representation and independent shape checks

- **GIVEN** a recognized manifest contains ordinary finite decimals in open metadata that round-trip at the supported precision
- **WHEN** the CLI assesses the record
- **THEN** those decimals do not by themselves produce a precision limitation

#### Scenario: Numeric type is known despite limited precision

- **GIVEN** a finite YAML number's exact value cannot be retained and the field requires a string
- **WHEN** the CLI assesses the manifest
- **THEN** it reports the independently established type violation and identifies the precision limitation
- **AND** it leaves checks requiring the exact magnitude unconfirmed

#### Scenario: Invalid declared version

- **GIVEN** reliable manifest evidence establishes that the version is absent or malformed
- **WHEN** the declaration is checked
- **THEN** the CLI reports the established violation and performs no version-specific schema selection

#### Scenario: Well-formed unsupported version

- **GIVEN** the recognized manifest declares a well-formed version outside the supported set
- **WHEN** the declaration is checked
- **THEN** version-dependent work is unconfirmed and the unsupported declaration is disclosed
- **AND** unsupported status alone does not establish a normative violation

#### Scenario: Required packaged asset missing or invalid

- **GIVEN** the manifest declares a supported version but the package cannot load or verify a required schema or reference
- **WHEN** the CLI attempts structural assessment
- **THEN** it reports a nonsuppressible operational failure and unconfirmed structural work
- **AND** it retains any independent violation and never retrieves a replacement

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

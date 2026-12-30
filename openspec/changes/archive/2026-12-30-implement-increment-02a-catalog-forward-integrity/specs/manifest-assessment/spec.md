## MODIFIED Requirements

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

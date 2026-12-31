# CLI invocation delta

## ADDED Requirements

### Requirement: Explicit operator Markdown budgets

The CLI SHALL load and validate explicit operator configuration once before dependent assessment, reusing its prepared policy for downstream evaluation. Only explicit operator configuration SHALL override Markdown structural and aggregate byte budgets. Assessed knowledge SHALL have no authority over either budget. Omitted fields SHALL use built-in defaults. Configured values SHALL be positive safe-integer byte counts, with intrinsic string and processing constraints checked during execution.

#### Scenario: RES-001 Explicit budgets and precedence

- **GIVEN** an operator file specifies valid structural or aggregate byte budgets and the base contains embedded resource settings
- **WHEN** the CLI assesses the base with that explicit file
- **THEN** the explicit budgets apply before dependent reads and omitted values use built-in defaults
- **AND** embedded resource settings have no effect
- **AND** explicit suppression replaces embedded policy without a second configuration read

#### Scenario: RES-002 Invalid resource configuration

- **GIVEN** an explicit file has an unknown limit key or a nonpositive, fractional, unsafe or nonnumeric byte count
- **WHEN** the CLI validates the operator configuration
- **THEN** it reports a configuration failure and establishes no effective policy
- **AND** it blocks body reads while retaining independently established findings from bounded metadata assessment

#### Scenario: RES-003 Resource exhaustion preserves evidence

- **GIVEN** an authorized document exceeds the configured structure or aggregate byte budget
- **WHEN** the CLI assesses it
- **THEN** it discloses the affected unconfirmed evidence without inferring a normative violation from the exhausted budget
- **AND** independent violations survive suppression in JSON and cannot make the incomplete assessment complete

#### Scenario: RES-004 Streaming beyond the former document ceiling

- **GIVEN** an authorized Markdown body exceeds four MiB within the aggregate allowance and has an invalid UTF-8 byte after that point
- **WHEN** streaming decoding inspects the full body
- **THEN** it reports the established encoding failure
- **AND** a separately reached structural text budget leaves structure unconfirmed

#### Scenario: RES-005 Explicit configuration reused after content changes

- **GIVEN** the explicit file has been loaded and validated before assessment
- **AND** it changes after dependent artifact reads start
- **WHEN** final policy is applied
- **THEN** the invocation uses the prepared policy and budgets from its single validated read
- **AND** it does not reread configuration during collection or final policy evaluation

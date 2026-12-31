# Assessment reporting delta

## ADDED Requirements

### Requirement: Managed-source identity mismatch attribution

For each established managed-source identity mismatch, the CLI SHALL identify the resolved source as the occurrence location and the declaring catalog entry as its context using generic artifact references when safe to report. Terminal details SHALL show the same references for unsuppressed occurrences. JSON SHALL retain the references on suppressed occurrences. (CLI-D030)

#### Scenario: RPT-004 Shared source with two mismatched designations

- **GIVEN** two catalog entries designate the same inspected source and its identity differs from both declarations
- **WHEN** the CLI reports both violations
- **THEN** it emits two mismatch occurrences with the same source location and distinct catalog contexts
- **AND** terminal details identify the same source and each declaring catalog entry
- **AND** independent findings and reverse reconciliation results are preserved

#### Scenario: RPT-005 Suppressed mismatch for a single designation

- **GIVEN** one catalog entry designates a source with a different observed identity
- **WHEN** effective policy suppresses the mismatch code
- **THEN** JSON retains the suppressed occurrence with the source location and catalog context
- **AND** the terminal omits the mismatch detail and agrees with the JSON summary and exit status

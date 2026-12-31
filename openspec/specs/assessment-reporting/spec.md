# assessment-reporting Specification

## Purpose

Derive and present one terminal or JSON assessment result for the foundation CLI, including observed findings, evidence limits, effective policy, and exit status.

## Requirements

### Requirement: Incomplete scope and normative outcome

The CLI SHALL disclose remaining required FAK and applicable OKF work. For this slice, CONFORMANT SHALL require a complete assessment without established normative violations. An established normative violation SHALL yield NONCONFORMANT regardless of completeness or suppression. Otherwise an incomplete assessment SHALL yield UNDETERMINED. Incomplete reports SHALL have `complete: false`, `policyPassed: false` and exit 2.

#### Scenario: Manifest passes while broader work remains

- **GIVEN** the manifest structure passes and no normative violation has been established
- **WHEN** the slice reports the selected base
- **THEN** FAK and applicable OKF remain unconfirmed with reasons and conformance is UNDETERMINED
- **AND** the process exits 2

#### Scenario: Normative checks finish but required report evidence is missing

- **GIVEN** normative checks finish without a known violation but scope, effective policy, or other required evidence is unconfirmed
- **WHEN** the CLI derives the final summary
- **THEN** conformance is UNDETERMINED, completeness and policy satisfaction are false, and exit is 2

#### Scenario: Established violation survives incomplete work

- **GIVEN** a manifest violation has been established and other required work remains incomplete
- **WHEN** the CLI reports the result
- **THEN** conformance is NONCONFORMANT and the result exits 2
- **AND** the violation survives in JSON even if an eligible local policy suppressed its terminal detail

#### Scenario: Startup or processing failure

- **GIVEN** a failure prevents further reliable assessment
- **WHEN** the CLI produces a final report
- **THEN** it reports the operational failure and affected limitations
- **AND** it retains reliable facts and established violations where practical and omits unavailable fields

### Requirement: Consistent final reports

The CLI SHALL derive one final summary and exit status for terminal and JSON. For reliable JSON intent, stdout SHALL contain one schema-valid report with all occurrences and observed counts by type, category, severity and code. Terminal SHALL filter suppressed details. Operational failures SHALL be nonsuppressible. The report SHALL distinguish executable, report and assessed-contract versions and omit unavailable facts where allowed by the report contract.

#### Scenario: Empty diagnostic list on a partial assessment

- **GIVEN** no diagnostic occurrences but required work remains unconfirmed
- **WHEN** the operator requests JSON
- **THEN** the diagnostic counts are zero and the report still describes coverage limitations and exits 2

#### Scenario: Suppressed and unsuppressed findings are counted consistently

- **GIVEN** the same assessment can produce suppressed and unsuppressed occurrences
- **WHEN** final reports are rendered
- **THEN** JSON includes all occurrences with their suppression status and all count dimensions reconcile
- **AND** the terminal shows only unsuppressed individual details with the same summary outcome and exit

#### Scenario: JSON intent on invalid invocation

- **GIVEN** a standalone `--json` option is reliably identifiable and another argument is invalid
- **WHEN** assessment cannot begin
- **THEN** stdout contains only the final JSON report
- **AND** unavailable scope and policy are omitted

### Requirement: Catalog and source evidence in the assessment report

The CLI SHALL report catalog and managed-source findings and scope limitations through the existing diagnostic, policy and summary pipeline. It SHALL distinguish unassessed retrieval from evidence gaps affecting required work, retain proven violations despite incompleteness or suppression, disclose outstanding required coverage and leave assessed files unchanged.

#### Scenario: RPT-001 Incomplete evidence with a proven collection violation

- **GIVEN** a catalog or source violation is established and some required work remains unconfirmed
- **WHEN** the CLI renders the assessment in terminal and JSON modes
- **THEN** it reports the limitation, `complete: false`, NONCONFORMANT, `policyPassed: false` and exit 2
- **AND** JSON retains a suppressed normative occurrence with its policy evaluation where suppression applies

#### Scenario: RPT-002 Successful checks in a partial slice

- **GIVEN** the current slice establishes no violation and broader required FAK or applicable OKF work remains unimplemented or unconfirmed
- **WHEN** the CLI reports the assessment
- **THEN** it identifies the remaining scope, reports UNDETERMINED and exits 2
- **AND** the invocation leaves the assessed files and directory contents unchanged and makes no network requests or unauthorized reads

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

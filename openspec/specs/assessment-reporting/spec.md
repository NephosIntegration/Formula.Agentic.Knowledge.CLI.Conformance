# assessment-reporting Specification

## Purpose

Derive and present one terminal or JSON assessment result for the CLI, including observed findings, evidence limits, lint capability, effective policy, and exit status. Define verbose pre-policy diagnostics on stderr.

## Requirements

### Requirement: Incomplete scope and normative outcome

The CLI SHALL disclose required evidence gaps and derive FAK and OKF capability status independently. It SHALL report NONCONFORMANT for any established normative violation, regardless of suppression. Otherwise, it SHALL report CONFORMANT if required normative and invocation evidence is complete, or UNDETERMINED if incomplete. Overall completeness SHALL also account for eligible requested lint. An incomplete assessment SHALL report `complete: false`, `policyPassed: false` and exit 2.

#### Scenario: Manifest passes while broader work remains

- **GIVEN** the manifest structure passes and no normative violation has been established
- **WHEN** an assessment with incomplete required evidence reports the selected base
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

### Requirement: Complete selected-base assessment

The CLI SHALL establish that required normative work and effective policy are complete before issuing a successful assessment under CLI-D012. It SHALL use affirmative stage evidence under CLI-D033–034 and SHALL NOT infer completeness from diagnostic counts. Rule outcomes and diagnostic occurrences SHALL remain distinct. It SHALL render one evaluated result in terminal and JSON, preserving existing counting, policy, suppression and CLI-D030 attribution.

#### Scenario: INC03-001 Fully assessed conformant local base

- **GIVEN** an authorized local base has a valid supported manifest, fully inspected catalog, eligible designation for its managed concept, applicable OKF document checks concluded, and valid effective policy
- **WHEN** the CLI runs from the installed package
- **THEN** FAK and native OKF are COMPLETE for the assessed scope
- **AND** the report is CONFORMANT, complete true, policy passed and exit 0

#### Scenario: INC03-002 Required evidence unavailable with zero findings

- **GIVEN** some applicable required check cannot conclude and there is no confirmed normative violation
- **WHEN** the CLI reports the evidence
- **THEN** it explains the affected capability gap and reports UNDETERMINED, complete false, policy failed and exit 2
- **AND** independent completed capability evidence is preserved

#### Scenario: INC03-003 Confirmed violation with and without suppression

- **GIVEN** required checks conclude and a normative violation is confirmed
- **WHEN** the CLI runs first without suppression and then with eligible effective suppression for all violations
- **THEN** both runs report NONCONFORMANT and complete true
- **AND** the unsuppressed run fails policy and exits 1
- **AND** the suppressed run passes policy and exits 0 when the warning gate is satisfied
- **AND** JSON retains suppressed occurrences and their generic references while the terminal omits their details

#### Scenario: INC03-004 Confirmed violation with incomplete assessment

- **GIVEN** a confirmed normative violation and an unrelated unavailable required check
- **WHEN** the CLI reports both with eligible suppression of the violation
- **THEN** the report remains NONCONFORMANT, complete false, policy failed and exit 2
- **AND** JSON retains the suppressed violation and both renderers disclose the evidence gap

#### Scenario: INC03-005 Consistent read-only portable assessment

- **GIVEN** equivalent supported local fixtures on Windows, Linux and macOS with exact entry names and authorized local inputs
- **WHEN** the CLI runs in terminal and JSON modes under the same policy on each platform
- **THEN** the summary, occurrence counts and process exit agree across modes and equivalent platform evidence
- **AND** no assessed file or directory contents change and no network, unauthorized reads or embedded execution occur

### Requirement: Lint capability and warning policy

The CLI SHALL report known lint intent and capability in the existing report fields. Untaken, ineligible, completed and unconfirmed lint SHALL use NOT_REQUESTED, NOT_APPLICABLE, COMPLETE and UNCONFIRMED respectively. Terminal and JSON SHALL disclose requested lint status and reasons for skipped or unconfirmed work. Only unconfirmed eligible lint SHALL add a LINT evidence limitation and prevent overall completion.

#### Scenario: LINT-012 Eligible lint remains unconfirmed

- **GIVEN** required normative and invocation evidence is complete and validation passes
- **AND** eligible requested lint cannot conclude
- **WHEN** the report is finalized
- **THEN** lint is UNCONFIRMED, FAK and OKF remain COMPLETE and conformance remains CONFORMANT
- **AND** overall completion and policy satisfaction are false and exit is 2

### Requirement: Lint warning policy

Lint advisories SHALL use the existing occurrence counting and suppression pipeline. An unsuppressed WARNING SHALL fail the warning gate on an otherwise complete assessment. The gate SHALL preserve diagnostic severity and normative conformance.

#### Scenario: LINT-011 Advisory warning gate and JSON report

- **GIVEN** required validation and lint complete with one lint warning and no other finding
- **WHEN** the operator runs `fak-conform --lint --json` with and without `--fail-on-warnings`
- **THEN** both runs emit one schema-valid report with lintRequested true, lint COMPLETE, conformance CONFORMANT and complete true
- **AND** exit is 0 without the gate, 1 with the unsuppressed warning and gate, and 0 with the warning suppressed
- **AND** JSON retains the suppressed occurrence and its classification and terminal filters its detail

### Requirement: Pre-policy verbose diagnostics

When `--verbose` is set for an assessment, the CLI SHALL stream detected occurrences to stderr as DETECTED events when collected, including those subsequently suppressed, and SHALL emit assessment progress to stderr. Final assessment stdout SHALL continue to carry only its terminal or JSON report. Verbosity SHALL preserve the final findings, summary, policy and process exit.

#### Scenario: LINT-013 Verbose detection precedes final report

- **GIVEN** an assessment detects a finding that effective policy will suppress
- **WHEN** the operator runs `fak-conform --lint --json --verbose`
- **THEN** stderr delivers its DETECTED event while the assessment is still in progress
- **AND** stdout contains one schema-valid final report, retaining the suppressed occurrence and matching the result and exit of the same command without verbosity

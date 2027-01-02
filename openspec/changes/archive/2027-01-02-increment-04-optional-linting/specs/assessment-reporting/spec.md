## MODIFIED Requirements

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

## ADDED Requirements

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

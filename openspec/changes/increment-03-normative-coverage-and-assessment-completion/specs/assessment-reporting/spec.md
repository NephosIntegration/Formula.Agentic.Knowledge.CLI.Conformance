# Assessment reporting delta

## MODIFIED Requirements

### Requirement: Incomplete scope and normative outcome

The CLI SHALL disclose required evidence gaps and derive applicable FAK and OKF capability status independently. Any established normative violation SHALL yield NONCONFORMANT regardless of completeness or suppression. Without a known violation, a complete assessment SHALL yield CONFORMANT and an incomplete assessment SHALL yield UNDETERMINED. An incomplete assessment SHALL report `complete: false`, `policyPassed: false` and exit 2.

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

## ADDED Requirements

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

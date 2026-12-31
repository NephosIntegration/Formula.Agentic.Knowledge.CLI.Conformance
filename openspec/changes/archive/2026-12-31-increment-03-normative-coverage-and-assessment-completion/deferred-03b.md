# Increment 03B — Approved deferred handoff

Increment 03A is complete and its specifications are synchronized on archival. The original two-PR strategy remains approved. This handoff preserves the unimplemented completion requirements, scenarios and verification tasks from the combined plan; it is not a maintained behavior specification or authorization to begin the second implementation PR. Founder approval remains required after PR #13 is reviewed and merged. No new increment or implementation scope is introduced.

03A retains conservative incomplete reporting. Empty diagnostics do not establish completeness. Preserve CLI-D030 and CLI-D033–037, suppression, independent findings and the existing report contract. The [design](design.md#evidence-and-reporting) outcome table describes the pending second slice. The accepted timestamp occurrence-verification limitation is outside MVP; do not introduce authoritative leap-second calendar verification. Preserve unavailable required evidence without turning it into a normative violation or resolving it by suppression.

The following original verification tasks cover the combined completion goal. 03A-specific verification is recorded in [tasks](tasks.md) and [closure evidence](closure.md); these remaining acceptance obligations must be reviewed for the second PR rather than inferred from 03A results.

## 3. Second implementation PR — Evidence-derived completion

- [ ] 3.1 Trace all early exits and incomplete prerequisites. Record completion separately for FAK and native OKF, using only evidence required under CLI-D033–034. Replace unconditional limits with specific required evidence gaps. Keep informational scope exclusions outside the completion gate.
- [ ] 3.2 Exercise all design outcome rows through the built CLI and validate JSON against the existing schema. Assert process exit and terminal/JSON agreement. Include invalid effective policy, narrowed source scope, denied mandatory evidence, complete suppressed violation and mixed incomplete/violation cases.
- [ ] 3.3 Verify exact input scope, no writes, no network, and no embedded execution. Confirm installed-package behavior and update affected guidance, maintained requirements and report examples at implementation review.

## 4. Verification and handoff

- [ ] 4.1 Map the proposed scenarios and every inventory disposition to focused unit/CLI fixtures and upstream cases where applicable. Test FAK malformed versus unavailable evidence, supported versus unsupported declarations, native UTF-8, conditional metadata, reserved context, and no role crossover.
- [ ] 4.2 Run locked `npm ci`, `npm test` and `npm run test:package` through the existing Linux, macOS and Windows workflow with Node 24.15.0/npm 11.12.1 and the existing Linux Node 24.x job. Record exact revision, runtimes, passes, failures and skipped setup.
- [ ] 4.3 Use LF and CRLF, exact filename and mixed case, non-ASCII/percent paths, symlinks and Windows junctions, no-write diff of the assessed tree, actual non-elevated permission denials and existing concurrent-change fixtures. On Windows exercise local NTFS with `FAK_REQUIRE_PERMISSION_DENIAL=1` and verify file alias capability separately. Treat any inability to exercise those cases as unverified.
- [ ] 4.4 Exercise an installed executable with a simple valid local base and with opaque selections. Verify CONFORMANT, complete=true, policyPassed=true and process exit 0 for each. Exercise programmatic read-only/offline checks and compare JSON with terminal on the same inputs and policy.
- [ ] 4.5 Repeat founder dogfooding without treating zero findings as coverage. Compare purpose-built fixtures, optional pinned comparator evidence and observed CLI results separately. No upstream validator is needed at runtime.
- [ ] 4.6 Run strict OpenSpec validation, verify doc links and scenario IDs, and record the final verification limits for founder review before any lifecycle transition.


## Deferred assessment-reporting delta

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

## Deferred managed-source completion delta

# Managed-source integrity delta

## ADDED Requirements

### Requirement: Completion evidence from bounded reverse reconciliation

The CLI SHALL treat established positive matches and established orphans as concluded reverse checks. It SHALL identify evidence gaps that affect required discovery, ownership, destination equivalence or designation eligibility. A known exclusion SHALL block completion only where required checks remain unresolved.

#### Scenario: MSI-027 Established local orphan with otherwise complete evidence

- **GIVEN** an owned managed concept lacks an eligible canonical designation and all evidence needed to establish ownership and absence is available
- **WHEN** the CLI assesses its local base
- **THEN** it counts the orphan as a confirmed normative violation
- **AND** the completed orphan check supplies no coverage limitation of its own

#### Scenario: MSI-028 Preserve a positive match without inferring an unrelated orphan

- **GIVEN** an established owned source has a matching designation at its actual destination
- **AND** another candidate might be designated by unreadable catalog evidence
- **WHEN** reverse reconciliation runs
- **THEN** the positive match remains established and the unmatched candidate's reverse check remains unconfirmed
- **AND** no orphan is inferred from the unreadable catalog evidence

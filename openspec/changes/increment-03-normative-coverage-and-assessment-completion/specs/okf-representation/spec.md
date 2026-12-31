# OKF representation delta

## ADDED Requirements

### Requirement: Native OKF document representation

The CLI SHALL assess the pinned OKF document requirements imposed by FAK for each applicable manifest, participating catalog document and managed-source concept. It SHALL reuse bounded authorized parsing evidence and SHALL keep reliable document results independent of FAK projection, optional consumer behavior and any bundle claim.

#### Scenario: OKF-001 Independently confirmed representation violation

- **GIVEN** a participating FAK artifact has an invalid UTF-8 byte in its assessed Markdown representation or a proven malformed frontmatter delimiter
- **WHEN** the CLI can establish the defect within authorized bounded evidence
- **THEN** it reports a normative representation violation
- **AND** it preserves independently established FAK findings and reports any dependent evidence gaps separately

#### Scenario: OKF-002 Conditional native frontmatter

- **GIVEN** an applicable managed concept declares `type: Attested Computation` without the required runtime
- **AND** another concept has an unfamiliar type and extension keys, omitted optional families or §11.2 tolerated values
- **WHEN** the CLI assesses native representation
- **THEN** it reports the applicable mandatory representation violation and accepts the tolerated case
- **AND** it executes no computation, attester or embedded instructions

#### Scenario: OKF-003 Applicable explicit OKF version differs

- **GIVEN** an applicable OKF version declaration differs from the FAK pin
- **WHEN** the CLI assesses a FAK document under the pin
- **THEN** it discloses the discrepancy and any required compatibility still unverified
- **AND** it preserves independent results and emits no normative violation solely for the version difference

### Requirement: Independent reserved-file and bundle context

The CLI SHALL apply relevant reserved filename and bundle-boundary rules to FAK subjects within authorized scope. It SHALL evaluate applicable reserved-file content requirements in established relevant bundle context and keep document, reserved-file and whole-bundle claims distinct.

#### Scenario: OKF-004 Known relevant bundle and reserved artifacts

- **GIVEN** an identified bundle relevant to a FAK artifact contains an applicable nested index with frontmatter and an applicable log with an invalid date heading
- **WHEN** the CLI assesses their reserved-file roles
- **THEN** it reports the established representation failures under the pinned rules
- **AND** it does not enroll unrelated Markdown for OKF bundle assessment or use the index to establish FAK membership

#### Scenario: OKF-005 Absent optional index and established hidden exclusion

- **GIVEN** a simple selected FAK base has no applicable bundle and no index
- **AND** a separate fixture contains an identified bundle with an authorized dot-prefixed managed-source candidate
- **WHEN** the CLI assesses the fixtures
- **THEN** it imposes no index or bundle-coverage obligation on the simple base
- **AND** it preserves independent document evidence in the bundle fixture while applying the known bundle exclusion to the hidden candidate
- **AND** it does not infer an orphan from exclusion alone

#### Scenario: OKF-006 Inconclusive boundary evidence

- **GIVEN** an unreadable or ambiguous index could change a required managed-source eligibility decision
- **WHEN** the CLI cannot establish the relevant bundle boundary from available evidence
- **THEN** it discloses the affected unconfirmed work
- **AND** it keeps independent findings and issues no whole-bundle claim

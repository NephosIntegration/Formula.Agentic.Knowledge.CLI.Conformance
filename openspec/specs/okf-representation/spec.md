# okf-representation Specification

## Purpose

Define applicable native OKF document representation and bounded reserved-file assessment within the selected FAK knowledge base, without claiming standalone or whole-bundle conformance.

## Requirements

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

The CLI SHALL discover exact `index.md` candidates in the bounded, authorized assessment scope and distinguish bundle-root evidence from ordinary directory indexes. It SHALL apply the pinned reserved filename and bundle-boundary requirements to applicable FAK subjects. It SHALL evaluate applicable reserved-file content requirements in established relevant bundle context and keep document, reserved-file and whole-bundle claims distinct.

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

#### Scenario: OKF-007 Discover exact indexes and accept ordinary directory indexes

- **GIVEN** authorized discovery encounters an exact bundle-root index with identifying frontmatter, a nested ordinary `index.md` without frontmatter and a differently spelled `Index.md`
- **WHEN** the CLI classifies potential bundle evidence within the selected assessment
- **THEN** it recognizes the exact root evidence and treats the ordinary nested index according to its reserved role
- **AND** the ordinary index's lack of frontmatter creates neither a violation nor a coverage gap
- **AND** the differently spelled name does not substitute for an exact `index.md` candidate

#### Scenario: OKF-008 Optional bundle metadata is absent

- **GIVEN** other evidence identifies the root of a bundle and an applicable root index omits optional frontmatter
- **WHEN** the CLI applies the pinned reserved-file rules
- **THEN** it accepts the absent frontmatter when the remaining index representation satisfies §8
- **AND** a recommendation to declare bundle metadata creates no normative violation

#### Scenario: OKF-009 Representation syntax without destination traversal

- **GIVEN** an assessed document declares an applicable native path field with provably malformed URI-reference syntax
- **AND** a separate recognized Markdown link has valid syntax and points to an unavailable destination
- **WHEN** the CLI assesses applicable OKF representation
- **THEN** it reports the established syntax violation
- **AND** an unavailable link destination alone creates neither a violation nor incomplete normative coverage

#### Scenario: OKF-010 Missing computation and ordinary relative provenance

- **GIVEN** an Attested Computation has a valid runtime and neither computation form
- **AND** its provenance includes ordinary relative resources and natural-language scope descriptors
- **WHEN** representation checks run
- **THEN** absence of computation alone supplies no normative failure
- **AND** descriptive relative provenance remains accepted while malformed explicit URI syntax is reported without retrieving any destination

#### Scenario: OKF-011 Unresolved index with independently assessed documents

- **GIVEN** a candidate index has unclassifiable bundle evidence and a visible managed document has a confirmed representation defect
- **WHEN** the CLI assesses the authorized scope
- **THEN** an OKF limitation retains the unresolved reserved-file applicability for completion assessment
- **AND** the independent document finding survives without a normative violation inferred from uncertainty

#### Scenario: OKF-012 FR-01 Descriptive provenance tolerance

- **GIVEN** source resources include a malformed scheme-prefixed URL, relative path-like strings, a percentage and a natural-language scope
- **WHEN** native provenance checks run
- **THEN** the malformed explicit URI is reported with the URI diagnostic
- **AND** relative prefixes, separators, periods and percent signs alone establish no normative URI intent
- **AND** the descriptive resources remain accepted without retrieval

#### Scenario: OKF-013 FR-03 Targeted suppression

- **GIVEN** native evidence establishes independent timestamp, actor and URI violations
- **WHEN** effective policy suppresses only the timestamp diagnostic and enables the warning gate
- **THEN** JSON retains each finding with only the timestamp marked suppressed
- **AND** actor and URI details remain visible and normative conformance remains NONCONFORMANT

#### Scenario: OKF-014 Optional entries and index sections

- **GIVEN** optional native metadata entries lack required keys and an established index has a section heading without entries
- **WHEN** applicable native checks run
- **THEN** the incomplete optional entries are tolerated and the entry-free index section is accepted
- **AND** a separately established index without sections or with ungrouped entries has an index-structure violation

#### Scenario: OKF-015 Competing computation forms

- **GIVEN** an Attested Computation supplies both a file reference and a fenced inline Computation block
- **WHEN** the CLI assesses the representation
- **THEN** it reports the conflicting computation forms
- **AND** it neither retrieves the file nor executes the inline block

#### Scenario: OKF-016 FRV-02 Role evidence precedes metadata validation

- **GIVEN** an exact index has a known non-absent defined bundle metadata field with a wrong-typed YAML value
- **WHEN** the CLI identifies its applicable bundle role
- **THEN** it preserves the original YAML type and reports the independent metadata type violation
- **AND** the malformed field alone does not make intended bundle-role evidence unconfirmed

#### Scenario: OKF-017 FRV-02 Optional metadata and genuine uncertainty

- **GIVEN** one root index has valid optional metadata and another has only absent metadata or genuinely unclassifiable role evidence
- **WHEN** bundle assessment runs
- **THEN** valid supplied metadata is accepted and absent optional values establish no violation
- **AND** genuinely unresolved role evidence retains a specific limitation without inventing a bundle boundary

#### Scenario: OKF-018 FRV-01 Impossible leap-second placement

- **GIVEN** a native timestamp uses second 60 at a local time that does not correspond to UTC month-end 23:59
- **WHEN** the CLI applies the RFC 3339 component and offset rules
- **THEN** it reports the specific timestamp violation without consulting an external leap-second calendar

#### Scenario: OKF-019 FRV-01 Plausible leap-second placement

- **GIVEN** a native timestamp uses second 60 at a local time corresponding to UTC month-end 23:59
- **WHEN** authoritative leap-second occurrence verification is outside the founder-approved MVP scope
- **THEN** the CLI retains a specific OKF occurrence-verification limitation
- **AND** it emits no normative violation solely from that unavailable evidence
- **AND** independently established field violations remain reportable

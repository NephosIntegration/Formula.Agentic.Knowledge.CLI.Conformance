## ADDED Requirements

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

#### Scenario: RPT-003 Ownership evidence from another base

- **GIVEN** a bounded local inquiry consults relevant evidence from another base that also contains invalid or unreadable content
- **WHEN** the CLI reports its selected assessment
- **THEN** the scope and conformance result apply only to the selected base
- **AND** the report includes any impact on the selected candidate's reverse check without importing other-base conformance diagnostics or claiming other-base validation

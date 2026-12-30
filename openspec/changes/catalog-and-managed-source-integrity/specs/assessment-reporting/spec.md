## ADDED Requirements

### Requirement: Selected-base reporting for reverse ownership inquiries

The CLI SHALL report only the impact of a targeted other-base inquiry on selected-base assessment. It SHALL exclude other-base conformance findings and claims from the report.

#### Scenario: RPT-003 Ownership evidence from another base

- **GIVEN** a bounded local inquiry consults relevant evidence from another base that also contains invalid or unreadable content
- **WHEN** the CLI reports its selected assessment
- **THEN** the scope and conformance result apply only to the selected base
- **AND** the report includes any impact on the selected candidate's reverse check without importing other-base conformance diagnostics or claiming other-base validation

## ADDED Requirements

### Requirement: Managed-source discovery scope

The CLI SHALL treat the selected base root as the operator's default source ownership assertion. A base-relative `--source-root` SHALL narrow the assertion and discovery to its authorized resolved directory within the selected base. The override SHALL preserve manifest-relative catalog and relationship locators. The CLI SHALL disclose omitted or unavailable reverse scope.

#### Scenario: MSI-018 Narrowed source scope preserves forward assessment

- **GIVEN** a supported selected base has catalog designations outside the requested source root
- **WHEN** the operator passes `--source-root`
- **THEN** reverse discovery stays within that authorized root and reports omitted coverage
- **AND** forward assessment preserves its selected base and manifest-relative locators
- **AND** an out-of-scope override leaves reverse assessment unconfirmed without widening access

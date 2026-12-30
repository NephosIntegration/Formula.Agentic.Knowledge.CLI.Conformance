## ADDED Requirements

### Requirement: Managed-source discovery scope

The CLI SHALL treat the selected base root as the operator's default source ownership assertion. A base-relative `--source-root` SHALL narrow the assertion and discovery to its authorized resolved directory within the selected base. The override SHALL preserve manifest-relative catalog and relationship locators. The CLI SHALL disclose omitted or unavailable reverse scope.

#### Scenario: MSI-018 Narrowed source scope preserves forward assessment

- **GIVEN** a supported selected base has catalog designations outside the requested source root
- **WHEN** the operator passes `--source-root`
- **THEN** reverse discovery stays within that authorized root and reports omitted coverage
- **AND** forward assessment preserves its selected base and manifest-relative locators
- **AND** an out-of-scope override leaves reverse assessment unconfirmed without widening access

## MODIFIED Requirements

### Requirement: Single-operation interface

The executable SHALL validate by default. This slice SHALL support `--base-path`, `--source-root`, `--config`, `--strict`, `--fail-on-warnings`, `--json`, `--help` and `--version`. It SHALL reject positional commands, unknown options, missing required option values and conflicting `--strict` and `--config` with exit 2. Help SHALL describe the slice's available options. Informational requests SHALL finish without assessment.

#### Scenario: Invalid operation with JSON requested

- **WHEN** the operator runs `fak-conform validate --json`
- **THEN** the process exits 2 and emits one JSON failure report
- **AND** no root or effective policy is invented

#### Scenario: Conflicting policy modes

- **WHEN** the operator runs `fak-conform --strict --config policy.yml`
- **THEN** the process exits 2 for invalid invocation before reading configuration

#### Scenario: Unsupported MVP option

- **WHEN** the operator requests `--lint` before the capability is implemented
- **THEN** the CLI reports it as unavailable and exits 2
- **AND** it does not silently perform a different assessment

#### Scenario: Informational invocation outside a knowledge base

- **GIVEN** cwd has no manifest
- **WHEN** the operator runs either `fak-conform --help` or `fak-conform --version`
- **THEN** the corresponding information is printed with exit 0
- **AND** no assessment is performed

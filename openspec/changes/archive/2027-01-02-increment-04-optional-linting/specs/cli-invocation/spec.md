## MODIFIED Requirements

### Requirement: Single-operation interface

The executable SHALL validate by default. It SHALL support `--base-path`, `--source-root`, `--config`, `--strict`, `--fail-on-warnings`, `--json`, `--lint`, `--verbose`, `--help` and `--version`. It SHALL reject positional commands, unknown options, missing required option values and conflicting `--strict` and `--config` with exit 2. Help SHALL describe the available options. Informational requests SHALL finish without assessment.

#### Scenario: Invalid operation with JSON requested

- **WHEN** the operator runs `fak-conform validate --json`
- **THEN** the process exits 2 and emits one JSON failure report
- **AND** no root or effective policy is invented

#### Scenario: Conflicting policy modes

- **WHEN** the operator runs `fak-conform --strict --config policy.yml`
- **THEN** the process exits 2 for invalid invocation before reading configuration

#### Scenario: Unsupported MVP option

- **WHEN** the operator requests an unsupported option such as `--fix`
- **THEN** the CLI reports it as unavailable and exits 2
- **AND** it does not silently perform a different assessment

#### Scenario: LINT-007 Assessment flags preserve one operation

- **WHEN** the operator requests `--lint` with `--strict`, `--fail-on-warnings`, `--json` or `--verbose`
- **THEN** the CLI accepts those flags through the same assessment command
- **AND** positional commands including `fak-conform lint` still fail with exit 2

#### Scenario: Informational invocation outside a knowledge base

- **GIVEN** cwd has no manifest
- **WHEN** the operator runs either `fak-conform --help` or `fak-conform --version`
- **THEN** the corresponding information is printed with exit 0
- **AND** no assessment is performed

## ADDED Requirements

### Requirement: Base-wide lint suppression

The CLI SHALL accept `lint.suppress` in explicit configuration and in embedded manifest policy when lint is requested. It SHALL reuse existing suppression validation, warnings and strict/explicit precedence. A lint identifier SHALL suppress only matching registered suppressible lint occurrences. Suppression SHALL preserve rule execution and eligibility.

#### Scenario: LINT-008 Strict and explicit policy overrides

- **GIVEN** the manifest suppresses a detected lint code and an explicit policy file supplies an empty suppression mapping
- **WHEN** the operator requests lint with default, strict and explicit policy in separate runs
- **THEN** the default run suppresses that occurrence and strict and explicit runs report it
- **AND** detected counts and normative conformance agree across runs

#### Scenario: LINT-009 Malformed or unknown lint suppression

- **GIVEN** a requested lint assessment uses effective policy with a malformed identifier or a known code from the wrong namespace
- **WHEN** policy is evaluated
- **THEN** it reports the existing nonsuppressible configuration failure and exits 2
- **AND** with a well-formed unregistered identifier instead, the existing COMMON advisory warning and warning gate apply
- **AND** a known eligible identifier with no matching occurrence is valid

#### Scenario: LINT-010 Embedded lint policy is inactive during plain validation

- **GIVEN** an otherwise conformant base contains malformed embedded lint settings
- **WHEN** plain validation runs with default embedded policy
- **THEN** the lint settings are ignored and the assessment exits 0 if policy otherwise passes

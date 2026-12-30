# cli-invocation Specification

## Purpose

Define how the CLI accepts an invocation, selects the knowledge-base root and reverse discovery scope, and establishes effective configuration.

## Requirements

### Requirement: Exact base selection

An assessment invocation SHALL select exactly one local root. The CLI SHALL use cwd unless `--base-path <path>` is supplied, resolve a relative override against cwd and look for the exact `knowledge.md` name in the selected directory only. An explicitly selected directory alias SHALL establish its resolved directory as the root.

#### Scenario: Default selection

- **GIVEN** cwd is an authorized root with an exact-name manifest
- **WHEN** the operator runs `fak-conform`
- **THEN** the CLI selects cwd and inspects its manifest candidate

#### Scenario: Explicit override

- **GIVEN** cwd and `./selected` both have manifests
- **WHEN** the operator runs `fak-conform --base-path ./selected`
- **THEN** the selected root is `./selected` relative to cwd
- **AND** the manifest in cwd is left unassessed

#### Scenario: Selected directory alias

- **GIVEN** an operator-selected path resolves through a directory link or junction to a directory with an exact manifest
- **WHEN** the operator supplies that path with `--base-path`
- **THEN** the resolved directory supplies the manifest and limits the assessment scope

#### Scenario: Missing root manifest

- **GIVEN** the selected root has no exact `knowledge.md` after reliable enumeration
- **AND** an ancestor or descendant has one
- **WHEN** the operator invokes assessment
- **THEN** it reports the root manifest could not be identified and exits 2
- **AND** it does not select or read the other manifest

#### Scenario: Selection failure

- **GIVEN** the selected path cannot be resolved as an authorized accessible directory
- **WHEN** the operator invokes assessment
- **THEN** it reports failure to establish the selected root and exits 2
- **AND** it omits an established root from the report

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

### Requirement: Effective base configuration

The slice SHALL evaluate applicable manifest-level configuration unless the operator selects strict or an explicit file. Strict SHALL ignore embedded policy and an explicit file SHALL replace it. Invalid effective configuration SHALL yield a nonsuppressible operational failure and exit 2, retaining reliable independent facts. A well-formed unknown suppression code SHALL produce the approved COMMON warning. Naming a known nonsuppressible code SHALL invalidate effective configuration.

#### Scenario: Explicit operator configuration alias

- **GIVEN** the operator-selected configuration path resolves to a readable regular file
- **WHEN** the CLI evaluates that configuration
- **THEN** it applies the explicit policy while retaining the separately selected assessment root

#### Scenario: Invalid explicit file

- **GIVEN** the root is established and the operator-selected configuration file is malformed
- **WHEN** assessment requests that file
- **THEN** the final report retains the established root and records invalid configuration
- **AND** it omits effective policy and exits 2

#### Scenario: Explicit empty override

- **GIVEN** the manifest's policy suppresses an observed eligible code
- **AND** the operator file supplies a valid empty mapping
- **WHEN** the operator supplies `--config`
- **THEN** effective policy is EXPLICIT and the occurrence is unsuppressed

#### Scenario: Strict ignores embedded configuration

- **GIVEN** embedded tool policy is malformed but readable
- **WHEN** assessment runs with `--strict`
- **THEN** the embedded policy does not cause a configuration error
- **AND** ordinary normative manifest findings remain eligible for reporting

#### Scenario: Operational code configured for suppression

- **GIVEN** an effective policy names a known nonsuppressible operational code
- **WHEN** policy is established
- **THEN** the CLI reports a configuration failure and exits 2 even without a matching occurrence

#### Scenario: Unknown suppression identifier

- **GIVEN** effective policy names a syntactically valid unregistered suppression code
- **WHEN** policy is evaluated
- **THEN** the CLI collects the COMMON advisory warning
- **AND** it keeps WARNING severity and applies the warning gate only to effective policy

### Requirement: Managed-source discovery scope

The CLI SHALL treat the selected base root as the operator's default source ownership assertion. A base-relative `--source-root` SHALL narrow the assertion and discovery to its authorized resolved directory within the selected base. The override SHALL preserve manifest-relative catalog and relationship locators. The CLI SHALL disclose omitted or unavailable reverse scope.

#### Scenario: MSI-018 Narrowed source scope preserves forward assessment

- **GIVEN** a supported selected base has catalog designations outside the requested source root
- **WHEN** the operator passes `--source-root`
- **THEN** reverse discovery stays within that authorized root and reports omitted coverage
- **AND** forward assessment preserves its selected base and manifest-relative locators
- **AND** an out-of-scope override leaves reverse assessment unconfirmed without widening access

# cli-invocation Specification

## Purpose

Define how the CLI accepts an invocation, selects the knowledge-base root and reverse discovery scope, establishes effective configuration, and accepts optional lint and verbose diagnostics.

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

### Requirement: Explicit operator Markdown budgets

The CLI SHALL load and validate explicit operator configuration once before dependent assessment, reusing its prepared policy for downstream evaluation. Only explicit operator configuration SHALL override Markdown structural and aggregate byte budgets. Assessed knowledge SHALL have no authority over either budget. Omitted fields SHALL use built-in defaults. Configured values SHALL be positive safe-integer byte counts, with intrinsic string and processing constraints checked during execution.

#### Scenario: RES-001 Explicit budgets and precedence

- **GIVEN** an operator file specifies valid structural or aggregate byte budgets and the base contains embedded resource settings
- **WHEN** the CLI assesses the base with that explicit file
- **THEN** the explicit budgets apply before dependent reads and omitted values use built-in defaults
- **AND** embedded resource settings have no effect
- **AND** explicit suppression replaces embedded policy without a second configuration read

#### Scenario: RES-002 Invalid resource configuration

- **GIVEN** an explicit file has an unknown limit key or a nonpositive, fractional, unsafe or nonnumeric byte count
- **WHEN** the CLI validates the operator configuration
- **THEN** it reports a configuration failure and establishes no effective policy
- **AND** it blocks body reads while retaining independently established findings from bounded metadata assessment

#### Scenario: RES-003 Resource exhaustion preserves evidence

- **GIVEN** an authorized document exceeds the configured structure or aggregate byte budget
- **WHEN** the CLI assesses it
- **THEN** it discloses the affected unconfirmed evidence without inferring a normative violation from the exhausted budget
- **AND** independent violations survive suppression in JSON and cannot make the incomplete assessment complete

#### Scenario: RES-004 Streaming beyond the former document ceiling

- **GIVEN** an authorized Markdown body exceeds four MiB within the aggregate allowance and has an invalid UTF-8 byte after that point
- **WHEN** streaming decoding inspects the full body
- **THEN** it reports the established encoding failure
- **AND** a separately reached structural text budget leaves structure unconfirmed

#### Scenario: RES-005 Explicit configuration reused after content changes

- **GIVEN** the explicit file has been loaded and validated before assessment
- **AND** it changes after dependent artifact reads start
- **WHEN** final policy is applied
- **THEN** the invocation uses the prepared policy and budgets from its single validated read
- **AND** it does not reread configuration during collection or final policy evaluation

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

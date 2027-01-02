# optional-linting Specification

## Purpose

Define the validation prerequisites and built-in advisory checks for optional linting of a selected local base.

## Requirements

### Requirement: Optional lint requires successful validation

The CLI SHALL run built-in advisory lint only when requested and after the existing selected-base validation and required invocation evidence are complete with zero established normative violations. Eligibility SHALL use raw findings before suppression and SHALL be independent of the warning gate. The checks SHALL use existing authorized assessment evidence within the same scope and budgets. The CLI SHALL disclose skipped lint.

#### Scenario: LINT-001 Advisory mode is opt-in

- **GIVEN** a complete conformant base with an eligible advisory concern
- **WHEN** the operator runs `fak-conform` and then `fak-conform --lint`
- **THEN** both runs report CONFORMANT with the same normative findings and exit 0
- **AND** only the second run collects the lint advisory

#### Scenario: LINT-002 Suppression cannot establish eligibility

- **GIVEN** validation concludes and effective policy suppresses its only normative violation
- **WHEN** the operator requests lint
- **THEN** lint is NOT_APPLICABLE with a reason and no lint check runs
- **AND** the result is complete and NONCONFORMANT with exit 0 if effective policy otherwise passes

#### Scenario: LINT-003 Required validation evidence is missing

- **GIVEN** required validation evidence is unavailable
- **WHEN** the operator requests lint
- **THEN** lint is skipped with a reason and retains no findings
- **AND** the result is incomplete with exit 2 and retains independently established normative findings

### Requirement: Initial built-in advisory checks

The CLI SHALL assess all applicable built-in checks by default once eligible. It SHALL use stable suppressible LINT ADVISORY WARNING definitions and attribute occurrences to their assessed documents. Built-in checks SHALL preserve the existing normative outcomes and leave the assessed base untouched.

#### Scenario: LINT-004 Generation or verification date precision

- **GIVEN** an applicable OKF document has an accepted date-only value in an assessed `generated.at` or `verified[].at` entry
- **WHEN** eligible lint runs
- **THEN** the CLI emits `FAK-LINT-ADVISORY-OKF_DATE_ONLY_PROVENANCE` once for the document and identifies the affected fields
- **AND** the advice suggests using a date-time with offset if the exact time is known
- **AND** absent or ignored optional entries and valid date-times do not trigger that advice

#### Scenario: LINT-005 Established index has no navigation entries

- **GIVEN** an established and valid OKF index has at least one section heading and zero recognized list-link entries
- **WHEN** eligible lint runs
- **THEN** the CLI emits `FAK-LINT-ADVISORY-OKF_INDEX_WITHOUT_ENTRIES` once for that index
- **AND** a valid index with entries or an ordinary Markdown file that happens to be named `index.md` does not trigger that advice

#### Scenario: LINT-006 Eligible lint has no applicable inputs

- **GIVEN** required validation passes and neither built-in check applies
- **WHEN** the operator requests lint
- **THEN** lint completes with zero lint findings, complete true and exit 0 if effective policy passes

---
type: Requirements
title: Product requirements and acceptance scenarios
description: Trace observable MVP behavior, use cases, Gherkin and implementation alternatives back to
  decisions.
x-fak-source-id: requirements-source.2dec7a80-8d79-4ac9-8c7a-4e02249f42d3
tags:
- requirements
- mvp
- testing
---

# Conformance requirements and acceptance scenarios

**Status:** working product requirements derived from recorded decisions. Gherkin is candidate observable acceptance language for a later reviewed OpenSpec change, not implemented tests or upstream normative prose. The [CLI/report contract](cli-contract.md) supplies current command and policy direction. Preserve stable use-case, decision and edge-case references. Do not implement unresolved upstream questions as mandatory conformance.

## Use cases

| ID | Use case | Outcome |
|---|---|---|
| UC-001 | Local validation | Assess an intentionally selected root, report established conformance failures and limits. |
| UC-002 | Maintainer linting | Same normative assessment plus eligible advisory quality findings. |
| UC-003 | Unattended CI | Return deterministic exit status, optional warning gate and effective policy. |
| UC-004 | Machine-readable agent invocation | One stable versioned JSON report, explicit scope, diagnostics, suppression and limitations. |

## Scope and authoritative rules — UC-001 (CLI-D004–008, D028, D031, D036)

```gherkin
Scenario: Assess a base from its root
  Given cwd contains the expected FAK manifest
  When fak-conform executes
  Then it assesses exactly that selected base
  And it does not implicitly select another base

Scenario: Explicit selection
  Given an authorized base exists at ./knowledge
  When fak-conform --base-path ./knowledge executes
  Then it assesses that root instead of cwd

Scenario: No manifest at target
  Given reliable inspection establishes that the target root lacks an exact knowledge.md entry
  When fak-conform executes there
  Then it reports a normative manifest entry violation and exits 2
  And it does not search ancestors or descendants for another root

Scenario: In-scope applicable entities
  Given a base has applicable manifest, catalog, managed sources and vocabulary
  When fak-conform executes
  Then it assesses applicable local structures and relationships
  And it does not infer that unrelated files participate

Scenario: External declaration
  Given a selected base declares an external target
  When fak-conform executes
  Then the local declaration is assessed under the applicable contract
  And no external target is retrieved or assessed
  And external resolution is not represented as verified

Scenario: Valid layout neutrality
  Given a conformant base uses catalog locator . or metadata/catalog
  And its canonical entry names its source relative to the manifest
  When fak-conform executes
  Then that layout alone causes no violation

Scenario: Forward identity mismatch
  Given a local managed relationship designates a source
  And their source identity components are reliably found to differ
  When applicable validation completes
  Then a normative violation is reported

Scenario: Unsupported version is not a fabricated violation
  Given a well-formed but unsupported FAK contract version is declared
  When fak-conform executes
  Then version-dependent checks are unconfirmed
  And any independently established violations remain reportable
```

### Reverse integrity and nested bases (CLI-D007; upstream #13)

Under the [approved implementation baseline](../planning/implementation-proposal.md#supported-specification-baseline), require an owned managed source to reconcile by actual destination and identity with one or more eligible canonical managed designations in its own catalog. An orphan requires sufficient evidence of both ownership and absence. The CLI assesses one selected base. Its own boundary recognition avoids false attribution and is subject to CLI-D036. A positive match can settle one source's reverse check even if the catalog inspection is incomplete.

Use the operator’s source-scope assertion and verified collection evidence to establish membership. The selected manifest directory is the default and the optional base-relative `--source-root` narrows discovery. Physical location and the exact `knowledge.md` name alone are insufficient. Investigate a plausible independent subtree only as necessary for the selected assessment, using a relevant declaration or equivalent reliable evidence. A confirmed independent subtree is excluded from the selected base's catalog and managed-source assessment. Do not enumerate it for reverse reconciliation, assess its overall conformance or include its internal diagnostics. Keep authorized, explicitly designated forward dependencies separate. When a marked candidate’s ownership may be elsewhere, a separate bounded inquiry may consider an eligible designation from a relevant, independently identifiable local base. The designation informs ownership and cannot satisfy the reverse obligation of an established selected-base source. Preserve an unconfirmed result where ownership or designation evidence remains insufficient. Increment 02B defers other-base catalog inquiry. See MSI-013 and MSI-015 for the MVP boundaries.

| Boundary evidence | Selected-base assessment |
|---|---|
| Reliably unmarked document at the expected manifest name | It supplies no marker or boundary. Continue using other reliable membership evidence. |
| Malformed or unreadable content prevents establishing marker presence | Do not treat the document as unmarked. Leave affected membership unconfirmed unless independently established. |
| Reliably marked but invalid manifest | Invalid data does not establish independence or parent ownership. Independently reliable identity and boundary evidence can suffice even if unrelated manifest fields fail. Do not report child-internal diagnostics as selected-base findings. |
| Recognizable manifest but unresolved identity or boundary | Do not claim parent ownership or child exclusion. Report the impact on required checks. |
| Actual containment of a declared catalog locator cannot be established | Do not traverse or attribute its records. The locator-dependent work remains unconfirmed. Independently established base boundaries stay established. |

```gherkin
Scenario: Established orphan and unrelated Markdown
  Given a valid managed source belongs to the selected base
  And sufficient inspection rules out a qualifying canonical managed designation
  When reverse integrity is assessed under the pinned contract
  Then report the source violation
  And the lack of a designation for unmarked Markdown is not a violation

Scenario: Established nested boundary
  Given the selected base uses a flat catalog
  And a descendant root has qualifying evidence of a distinct base
  And the independent base has an invalid internal entry
  When the parent collection is assessed
  Then exclude its entries and sources from the selected collection
  And do not reconcile its sources, assess child conformance or report its internal entry error

Scenario: Conventional filename without a participation marker
  Given an ordinary document is reliably unmarked
  And it uses the expected manifest filename
  When evaluating whether its directory is a separate base
  Then the document supplies no evidence of a boundary

Scenario: Unavailable boundary
  Given an unmatched source may be owned by an unverified nested root
  When the selected base is assessed
  Then affected reverse integrity remains unconfirmed
  And independently established violations remain reportable

Scenario: Unavailable designation
  Given ownership is established for an unmatched managed source
  And a denied local candidate might supply a qualifying designation
  When the selected base is assessed
  Then report the reverse check as unconfirmed
  And do not report an orphan
```

## Pinned OKF validation (CLI-D037)

Apply every normative OKF requirement imposed by the supported FAK contract to the artifacts and relationships in authorized FAK scope. Use the contract's pinned OKF revision and the shared, bounded YAML facts. Standalone OKF bundle validation is beyond MVP. A specification-backed rule inventory must identify applicability, required evidence and outcomes, with regression fixtures and verification across supported platforms. The exact bounds, supported platform matrix and unresolved interpretations require implementation-stage review. [CLI-D037](../decisions/decision-register.md#cli-d037--native-okf-validation-integration)

```gherkin
Scenario: Apply the pinned OKF requirements without Python
  Given a selected FAK base contains an applicable concept with duplicate YAML frontmatter keys
  And Python is unavailable
  When fak-conform assesses the base
  Then it reports the pinned representation violation

Scenario: Keep OKF assessment within FAK scope
  Given an authorized FAK base contains an independently maintained nested base
  And the nested base has been independently established to be outside the selected assessment scope
  When fak-conform assesses the selected base
  Then it assesses OKF requirements imposed by FAK in the selected scope
  And it neither reads the nested base for an OKF rule nor reports standalone OKF bundle conformance
```

The nested-base scenario requires independently sufficient boundary evidence under the CLI assessment policy. An unreadable or unclassifiable candidate may prevent establishing applicability for both FAK and native OKF. Disclose both impacts when applicable. Recognition of a boundary conveys no authorization. See [upstream issue #13](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/13).

The existing [unavailable eligible content](#assessment-lifecycle-and-reliability-cli-d008-d023025-d031036) scenario applies when bounds prevent a required OKF check. Report the check as unconfirmed and preserve independent findings.

## Assessment lifecycle and reliability (CLI-D008, D023–025, D031–036)

```gherkin
Scenario: Independent recoverable findings
  Given a selected base has independent malformed or invalid artifacts
  When it is assessed
  Then the tool reports as many reliable independent findings as practical
  And does not terminate solely due to the first recoverable violation

Scenario: A missing prerequisite does not manufacture a failure
  Given a rule lacks a reliable prerequisite
  And another rule has usable necessary facts
  When analysis executes
  Then the affected required check remains unconfirmed
  And independent checks remain eligible when practical

Scenario: Reliable fact from otherwise invalid artifact
  Given a parsed artifact violates an unrelated requirement
  And a fact needed by another check is reliable
  When the independent check runs
  Then it need not be blocked solely due to the unrelated violation

Scenario: Demand-driven body loading
  Given a large Markdown body is not needed for a metadata-only check
  When that check executes
  Then unnecessary full body materialization is not required

Scenario: Unavailable eligible content
  Given a required check cannot load its necessary content within safe limits
  When the requested assessment completes
  Then the affected check remains unconfirmed
  And no violation is fabricated solely from the unavailable information

Scenario: Parser or loader failure
  Given a recognized parse or load failure
  When the tool handles it
  Then it emits an appropriate diagnostic with useful safe exception detail
  And independent checks may continue when reliable

Scenario: Fatal degradation
  Given unexpected exception or continued processing is unreliable
  When the tool cannot reliably complete
  Then it terminates safely with exit 2
  And preserves established partial results where practical

Scenario: Invocation isolation
  Given a completed invocation and then changed local facts or policy
  When a subsequent invocation runs
  Then it uses its invocation's facts rather than stale cross-invocation state

Scenario: Outcome and diagnostic independence
  Given rules establish success, failure, unconfirmed or non-applicability
  When assessment produces diagnostics
  Then one rule can produce zero or multiple codes
  And suppression never changes rule outcomes
  And completeness does not depend on counting every check
```

## Read-only and bounded assessment (CLI-D036)

```gherkin
Scenario: Respect filesystem scope
  Given an applicable route resolves to an eligible destination within established assessment scope
  When local assessment needs its evidence
  Then the CLI can read that destination subject to permissions and applicable limits

Scenario: Destination outside scope or unresolved
  Given a required route resolves outside the established scope or its destination cannot be established
  When local assessment needs its evidence
  Then the CLI leaves the dependent work unconfirmed without reading an excluded target

Scenario: Catalog directory cycle
  Given catalog discovery resolves a directory to a destination already on its active descent path
  When discovery reaches that route
  Then the CLI stops descent and discloses the affected required work
  And it does not report a structural violation solely because of the cycle

Scenario: Ignore arbitrary attachments
  Given unrelated binary files are in the base
  When fak-conform executes
  Then binary data is not evaluated

Scenario: No repair
  Given validation discovers violations
  When fak-conform finishes in any assessment mode
  Then it has not changed knowledge-base content or created in-base caches
```

Verify path spelling, linked and unresolved destinations, ordinary permission failures, resource limits, and practical detection of concurrent changes. Catalog and membership scenarios apply when that discovery increment is implemented. The operator and execution environment provide any required isolation or snapshot consistency.

## Additive lint — UC-002 (CLI-D003, D009, D025, D028)

```gherkin
Scenario: Validation alone
  Given a conformant catalog entry lacks helpful Markdown navigation
  When fak-conform executes without --lint
  Then no violation is reported solely for that advisory concern

Scenario: Lint is additive
  Given an eligible conformant entry has a quality concern
  And an applicable built-in lint rule exists
  When fak-conform --lint executes
  Then normative validation is performed
  And the rule's advisory finding does not change normative conformance

Scenario: Preferred artifact-level gating
  Given artifact A satisfies applicable normative checks and dependencies
  And artifact B has a normative violation
  And the implementation selects artifact-level gating
  When fak-conform --lint executes
  Then A is eligible for lint and B is not

Scenario: Permitted whole-base MVP fallback
  Given the implementation chooses whole-base gating
  And required validation fails or cannot complete
  When fak-conform --lint executes
  Then lint is skipped and that limitation is disclosed

Scenario: Suppressed violation does not restore lint eligibility
  Given a normative violation affecting an artifact is suppressed
  When fak-conform --lint executes
  Then its normative violation still prevents the affected lint eligibility
  And skipped lint scope is disclosed
```

Choose the gating strategy during implementation design; do not require both alternatives to be implemented. Lint rules becoming normative later are classified by the applicable upstream version, not retroactively.

## Local policy and diagnostics — UC-003 (CLI-D009–016, D019, D025–030)

```gherkin
Scenario: Default embedded policy
  Given effective embedded policy suppresses a known lint code
  When eligible lint assessment produces the code
  Then the occurrence is collected and evaluated as suppressed
  And unaffected findings remain reportable

Scenario: Explicit config overrides embedded policy
  Given embedded policy suppresses code A
  And explicit operator configuration suppresses code B but not A
  When fak-conform --lint --config policy.yml executes
  Then code B is suppressed under effective policy
  And code A is not suppressed merely by the manifest

Scenario: Strict operator assessment
  Given producer embedded policy suppresses a normative violation
  When fak-conform --strict --json executes
  Then the normative occurrence is not suppressed by embedded policy
  And the normative conformance is identical to the same reliable embedded assessment

Scenario: Invalid strict and config combination
  When fak-conform --strict --config policy.yml executes
  Then the invocation fails with exit 2

Scenario: Operational diagnostic suppression is invalid
  Given effective configuration names a known nonsuppressible operational diagnostic
  When configuration is evaluated
  Then it reports a configuration error and exits 2
  And that configuration is invalid even if the operational condition does not occur

Scenario: Unknown suppression identifier
  Given effective configuration names an unknown diagnostic identifier
  And assessment otherwise completes and passes
  When fak-conform executes
  Then it reports a suppressible COMMON advisory warning
  And default exit is 0

Scenario: Unknown suppression warning gate
  Given an unsuppressed unknown-identifier advisory warning
  When a complete assessment executes with --fail-on-warnings
  Then the policy fails with exit 1 and severity remains WARNING

Scenario: Source cannot self-suppress
  Given a source declares its own suppression configuration
  When the tool assesses a relationship to that source
  Then the source declaration has no suppression authority

Scenario: Relationship-specific policy
  Given entries A and B designate the same source with an applicable finding
  And entry A suppresses that finding and entry B does not
  When a complete assessment evaluates policy
  Then detected is 2, suppressed is 1 and reported is 1
  And each occurrence has its applicable relationship context
  And if normative the result is NONCONFORMANT with exit 1

Scenario Outline: Completed assessment status
  Given the assessment reliably completes
  And the effective policy is <policy>
  When fak-conform finishes
  Then its exit code is <code>
  Examples:
    | policy    | code |
    | satisfied | 0    |
    | failed    | 1    |

Scenario: Suppressed normative violations
  Given all detected normative violations are suppressed
  And assessment completes and other gates pass
  When fak-conform finishes
  Then exit is 0 and normative conformance remains NONCONFORMANT

Scenario: Overall incomplete due to eligible lint
  Given all required normative checks pass
  And a requested eligible lint check is unconfirmed
  When summary is evaluated
  Then complete is false, conformance is CONFORMANT
  And policyPassed is false and exitCode is 2

Scenario: Incomplete with a known violation
  Given required assessment is incomplete
  And at least one normative violation has been established
  When the report is produced
  Then conformance is NONCONFORMANT and exitCode is 2
```

Warning gates include VALIDATE, LINT and COMMON warning origins; suppression does not mutate severity. Known code with zero detected occurrences is valid; an unknown advisory may itself be suppressed. Invalid syntax versus unregistered identifiers remains to finalize.

## Reporting and diagnostic identity — UC-004 (CLI-D013–022, D030, D033–034)

```gherkin
Scenario: Stable diagnostic code
  Given the same normative condition is independently assessed
  When fak-conform runs with and without --lint
  Then its diagnostic identity remains VALIDATE and its code remains stable

Scenario: Count affected locations
  Given three catalog entries declare the same unit identity
  When an applicable duplicate identity rule reports findings for all
  Then three occurrences with distinct locations are collected

Scenario: Shared summary and JSON evidence
  Given ten occurrences are detected and four suppressed
  When terminal and JSON report equivalent assessments
  Then both summaries count ten detected, four suppressed and six reported
  And each aggregate dimension reconciles to totals
  And JSON details retain all ten occurrences with derived properties
  And terminal omits individual suppressed occurrences

Scenario: Verbose JSON stream separation
  Given an occurrence is detected and later suppressed
  When fak-conform --json --verbose executes
  Then stderr may show it as DETECTED before policy
  And stdout contains the final JSON report without verbose messages
  And final details identify suppression and exit is unaffected by verbosity

Scenario: Distinct versions
  Given a supported FAK revision is assessed
  When JSON is emitted
  Then report, tool and assessed contract versions are independently represented
  And the report validates against its designated report schema

Scenario: Minimal accounting
  Given assessment has reliably established required facts and completeness
  When report is prepared
  Then no quantitative per-check count or coverage percentage is required

Scenario: Generated diagnostic knowledge, once registry generation is adopted
  Given a diagnostic definition exists in the registry
  When the development or release generation step runs
  Then its knowledge is discoverable through the project FAK catalog
  And reflects authoritative code metadata
  And running fak-conform does not regenerate or modify it
```

The [edge-case register](edge-cases.md) is complementary test-design knowledge. No production check inventory, resource bounds, report schema or dependency version selection is authorized by these examples.

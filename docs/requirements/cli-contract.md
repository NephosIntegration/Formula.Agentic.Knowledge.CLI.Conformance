---
type: Requirements
title: CLI interface, diagnostic and report contract direction
description: Use the approved invocation, policy, output, occurrence, summary and versioning semantics
  without treating examples as implemented schema.
x-fak-source-id: cli-contract-source.9d3c9306-89fd-4831-9d98-b5667cdc2e14
tags:
- diagnostics
- validation
- lint
- governance
---

# CLI interface and reporting direction

These requirements and examples describe the full target interface under CLI-D028. The [foundation change](../../openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md) implements a subset for the first manifest assessment. The [draft JSON Schema and examples](report/README.md) also cover later capabilities.

## Invocation

These examples include future options. Run the foundation executable with `--help` for its available options.

```sh
fak-conform
fak-conform --base-path ./knowledge
fak-conform --lint
fak-conform --strict --json
fak-conform --lint --config consumer-policy.yml --json
fak-conform --lint --strict --fail-on-warnings --json --verbose
```

| Option | Meaning |
|---|---|
| --base-path <path> | Select exact knowledge-base root instead of cwd. |
| --lint | Add eligible advisory checks; validation always runs on an assessment. |
| --strict | Ignore all embedded tool policy; mutually exclusive with --config. |
| --config <path> | Explicit operator configuration replaces embedded tool policy, no merge. |
| --fail-on-warnings | Any unsuppressed WARNING fails a complete assessment's local policy; independent of policy mode. |
| --json | Final machine-readable report on stdout; otherwise final terminal report. |
| --verbose | Pre-policy DETECTED observations and progress on stderr; final report/exit unchanged. |
| --help / --version | Informational; no assessment. |

Invalid invocation, absent root manifest, malformed effective config, failure to reliably complete: exit 2. Old positional validate/lint commands are not supported.

## Local policy versus conformance

| Condition | Normative conformance | Overall complete | Exit |
|---|---|---|---|
| Required normative assessments complete, no violations, effective policy passed | CONFORMANT | true | 0 |
| Complete with established normative violations, all suppressed and no other policy failures | NONCONFORMANT | true | 0 |
| Complete, unsuppressed normative violation | NONCONFORMANT | true | 1 |
| Complete normative pass, unsuppressed warning with --fail-on-warnings | CONFORMANT | true | 1 |
| Normative complete/pass, eligible requested lint unconfirmed | CONFORMANT | false | 2 |
| No established violations, required normative assessment incomplete | UNDETERMINED | false | 2 |
| Known normative violation and required assessment incomplete | NONCONFORMANT | false | 2 |

Ineligible or unrequested lint is disclosed where appropriate, not unconfirmed. Out-of-scope external targets are not accessed and do not inherently make local assessment incomplete. policyPassed is true only if complete and effective policy satisfied. Suppression cannot turn a violation into conformance, make incomplete checks complete or restore lint eligibility.

Invalid invocation or configuration may leave no established scope or effective policy. For a JSON assessment failure, retain independently established facts and omit unavailable fields. Report an operational failure and exit 2. See the [application acceptance invariants and examples](report/README.md#application-acceptance-invariants) for cross-capability limitations, uncertain ownership and known violations in partial reports.

## Configuration (illustrative, not runtime-validated schema)

Within the existing `x-fak-knowledge-base` mapping, use the attributes extension for manifest policy, for example:

```yaml
attributes:
  fak-conform:
    common:
      suppress:
        - FAK-COMMON-ADVISORY-UNKNOWN_SUPPRESSION_ID
    validate:
      suppress:
        - FAK-VALIDATE-NORMATIVE-SOURCE_ID_MISMATCH
    lint:
      suppress:
        - FAK-LINT-ADVISORY-MISSING_NAVIGATION
```

The general namespace and suppression vocabulary are accepted direction. The latter two code names are illustrative, not a promised inventory. No suppressions are configured in this seed. Catalog-entry policy lives under its own FAK attributes extension (same tool namespace concept), applies only to that entry and its applicable source relationship. Source-embedded suppression has no policy authority. The exact matching syntax and explicit external config schema remain implementation decisions. No implicit rule skipping or custom rule definitions.

- EMBEDDED uses base-wide and applicable catalog-local policy.
- EXPLICIT replaces all embedded policy; an explicit empty suppression list does not merge defaults from the manifest.
- STRICT bypasses embedded tool policy without bypassing normative artifact checks.
- Known nonsuppressible operational identifiers in effective suppression config are configuration errors even if never encountered.
- Unknown identifiers are suppressible COMMON advisory warnings (CLI-D016); default nonblocking, fail under explicit warning gate if unsuppressed. Avoid recursive evaluation.

### Explicit operator resource budgets

`--config operator.yml` loads and validates one operator file before dependent assessment. Its optional `limits` mapping supports these byte budgets. Omitted fields use the defaults shown.

```yaml
limits:
  markdownStructureBytes: 524288
  collectionMarkdownBytes: 67108864
validate:
  suppress: []
```

Each value must be a positive safe integer through `Number.MAX_SAFE_INTEGER` (9007199254740991). The structure budget bounds complete text passed to the Markdown lexer. The aggregate budget bounds actual body bytes read across the invocation, including manifest, source and applicable reserved-file reads. UTF-8 decoding streams fixed-size chunks and has no separate per-document body ceiling. These budgets govern dedicated body reading and structural analysis. The existing bounded frontmatter reader has its own limits and can read ahead into body bytes while locating delimiters. Crossing either budget leaves the affected work unconfirmed, while independently established findings remain reportable.

Only the explicit operator file supplies resource overrides. Embedded `attributes.fak-conform.limits` has no effect. Explicit policy wholly replaces embedded suppression, and omitted resource fields use built-in defaults. `--strict` ignores embedded policy and remains mutually exclusive with `--config`. Unknown sections or limit keys, zero, negative, fractional, unsafe or nonnumeric byte counts invalidate the explicit configuration. The CLI then blocks dedicated body reads and body analysis while continuing independent bounded metadata checks. No effective policy is invented.

Large valid values increase the available work allowance. V8 string length, available heap, Markdown token growth and lexer recursion remain intrinsic constraints. Detectable allocation or processing limits leave affected evidence unconfirmed. [Resource rationale and residual risks](../../openspec/changes/archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/coverage.md#fr-02-resource-configuration-finding)

## Diagnostic identity and occurrence

Stable descriptive FAK-<TYPE>-<CATEGORY>-<DESCRIPTIVE_IDENTIFIER> codes, TYPE = VALIDATE, LINT or COMMON; candidate categories NORMATIVE, ADVISORY and OPERATIONAL. Exact inventory open. The registry defines canonical code metadata; severity independent of policy. Rule identity is not diagnostic identity. One rule can emit multiple codes; one code can occur at several affected locations/contexts.

Minimal occurrence: code and contextual message, optional location and context. Conceptual reusable ArtifactReference = path and optional artifactType; DiagnosticLocation adds optional line/column. Context may identify a referencing artifact. No separate relatedLocations, arbitrary core policy details or required UNKNOWN. A shared source can be parsed once, then assessed for distinct catalog relationships. A source problem affecting A and B yields two occurrences; A policy can suppress its occurrence, B independently reports its own.

## Report direction

- Final summary derived once, shared by terminal and JSON. Terminal concise aggregates and suppressed occurrence filtering; JSON complete raw detected occurrence details with derived type/category/severity/suppression.
- Summary communicates complete (boolean), conformance (enum CONFORMANT/NONCONFORMANT/UNDETERMINED), policyPassed (boolean), exitCode (integer), total/byType/byCategory/bySeverity/byCode each detected/suppressed/reported counts. byCode required in JSON, not default terminal. Counts are observations, not fixes or check coverage.
- Invocation metadata uses lintRequested boolean; policy.mode EMBEDDED/EXPLICIT/STRICT; failOnWarnings boolean. Avoid string booleans. Independent toolVersion, reportVersion and assessed contractVersion concepts. Exact report schema, optional fields, ordering, zero buckets and event formatting remain open.

See [versioning guidance](../engineering/versioning.md), [decisions](../decisions/decision-register.md) and [requirements](requirements.md).

## Independent assessment and caveats

Acquire an authorized local copy of a base, run default JSON assessment to inspect producer policy, then strict JSON assessment to evaluate without producer suppressions; optional --lint and --fail-on-warnings add local quality guidance. Examine conformance, completeness, effective policy and affected relationships, not just exit code. Suppression may impair interoperability and reduce lint coverage because normative failures still block lint eligibility. A suppression is not necessarily malicious. No report certifies security, factual accuracy, authenticity, relevance, trust or permission. Conformance tooling does not retrieve external sources or modify the base.

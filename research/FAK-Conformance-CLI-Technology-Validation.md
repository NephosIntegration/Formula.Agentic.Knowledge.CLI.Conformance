---
type: Research Report
title: Technology validation and POC report (original research)
description: Read the Codex research report with versions, experiments, evidence, recommendations and
  the original OKF access blocker.
x-fak-source-id: fak-conformance-cli-technology-validation-source.dbb2db24-8f6d-463d-8fed-a494386974ee
tags:
- research
- testing
- validation
- technology
---

# FAK Conformance CLI — Technology Validation & POC Research

**Status:** Research findings and recommendations for founder review. No production implementation or technology decision is approved by this report.

**Snapshot reviewed:** FAK CLI Context Pack dated 2026-12-26. The packet has 12 files. Its README provides the reading order and therefore serves as the document index; there is no separate index file. The source manifest lists seven Space Pages. The editable DOT/Mermaid files are conceptual architecture material, not implementation mandates.

## Executive summary

The evidence supports a small TypeScript application on Node.js, Commander for the CLI, `yaml` for bounded YAML document parsing and front matter, JSON Schema tooling only where the FAK contract has schema-shaped data, and Node's built-in test runner for the first implementation increment. The POCs demonstrate the CLI and parser mechanics and 20 Linux tests pass. They do not implement or verify production assessment behavior.

The highest-priority OKF POC is **blocked before code comparison**: this environment returned HTTP 403 for Git access to the official OKF repository and for direct raw reads of its specification and validator. I did not build a purported “normative subset” without the pinned source. Existing FAK verification records prior use of the pinned OKF validator, but those results are not a new run. Based on the architecture and the working Space's preliminary research, the best fit to validate next is a narrow TypeScript OKF document adapter operating only on FAK-discovered, authorized artifacts. Keep the upstream validator as a development oracle where possible; do not let its recursive scanner own FAK scope. This remains conditional research advice, not a selected integration.

Two project-boundary questions need founder review before an implementation proposal is drafted:

1. FAK D029 places the first TypeScript validator at `tools/validator/` in this repository and makes the public contracts independent of Node. CLI-D001 in the working Space approves an independently operable tool topology and names a separate candidate repository. These directions need explicit reconciliation; neither this report nor a CLI POC resolves them.
2. The live CLI decision page opens with a blanket statement that all architectural decisions remain proposed, while later entries explicitly call many numbered CLI decisions founder-approved. Preserve those specific status statements and the contradiction; confirm the status register before treating every summary row as approved.

## Repository and architecture baseline

### Sources and authority

- The FAK repository is the authority for FAK contracts and upstream decisions. Local `main` resolves to `8ed20e78318c80506e621947ecc900f789597483`; `git ls-remote` for `origin/main` returned the same commit. The checked-out files contain the unreleased FAK Specification `0.1.0-draft.1`, established OpenSpec specifications, and archived specification-preparation changes. `openspec/specs/` contains maintained development requirements; it is distinct from the public FAK specification under D028.
- The ChatGPT Space FAK - CLI Architecture & Engineering (private working Space; link omitted in public seed) is the working documentation source. I read its Project Charter, Architectural Decisions, Architecture, Requirements & Acceptance, Edge Cases & Test Scenarios, Planning and Research pages. Their observed update times are 2026-12-26 16:14–16:17 UTC. ZIP member timestamps are 17:03 UTC the same date. The evidence does not establish a post-snapshot Space edit or a different Page revision history.
- The ZIP is a curated snapshot. It expressly omits inaccessible attachments and historical transcripts. Its “source manifest” and README make this limitation clear. Neither missing material nor an absent decision in the ZIP is evidence that no decision exists.

### What the CLI is for

The CLI is a local, read-only reference tool for deterministic FAK validation, with optional advisory linting. The single-operation form is `fak-conform [options]`; validation always runs and `--lint` adds advice. It assesses an exact root (current directory or `--base-path`), does not search ancestors or descendants for a base, and must not retrieve external sources or transitively assess other bases. Its discovery and inspection state are invocation-scoped. It should continue independent checks when reliable, disclose incomplete work, and avoid invented recovery frameworks.

The CLI is explicitly not a prerequisite for FAK conformance, a hosted service, remote federation engine, knowledge host, search system, authority/trust evaluator, fact checker, repair tool, binary scanner, arbitrary content executor, or authorization service. It does not make a base's claims authentic or grant permission to follow a link. Untrusted retrieved material remains data under D026.

### Architectural constraints carried forward

- Discovery-first staged assessment; FAK owns the assessment boundary. OKF validation must not become a second uncontrolled discovery engine.
- Demand-driven content loading; share reliable invocation facts; represent applicability, prerequisites and outcomes without a generic scheduler or mandatory per-check accounting.
- Separate facts, inspection state, check outcomes, diagnostics, normative conformance, completeness and effective policy.
- Keep diagnostic occurrences independent from aggregate counts. Suppression does not erase findings or change normative conformance; operational failures cannot be suppressed.
- The feasibility probe used read-only operation, bounded parsing and discovery, and declined links and junctions. See [CLI-D036](../docs/decisions/decision-register.md#cli-d036--bounded-read-only-filesystem-assessment) for current production scope and indirection requirements.
- One deployable app; internal libraries where justified; no public SDK, microservices, plugin system or speculative packaging. Optional lint must remain separate from normative conformance.
- Respect ENG-DOC-01 for maintained source; this POC has teaching-oriented docblocks and comments. Its artifacts are isolated under `research/poc/`, not under production `tools/`.

### Founder-approved direction, proposals, supersession and uncertainty

The snapshot's CLI-D table labels D001 and later directions founder-approved. The live Architectural Decisions page begins “All architectural decisions below remain proposed,” but individual entries later use specific status wording such as “Founder-approved” or “Founder-approved refinement.” I treated those explicit labels as evidence attached to those entries, not as a clean, contradiction-free register. The POC does not decide which blanket status governs.

Specific working directions stated as founder-approved include exact-root selection, bounded scoped assessment, layered diagnostics and policy, exit outcomes 0/1/2, strict/suppression behavior, unified `fak-conform [options]` invocation, discovery-first assessment and minimal accounting. The snapshot and current Space still leave stack selection, Node minimum, detailed limits and the OKF integration strategy open.

Material supersession/proposal notes:

- Earlier `validate` and `lint` subcommand examples are superseded by CLI-D028's one-operation interface; validation always runs and `--lint` is additive.
- `waive` was an earlier validation policy term and is superseded by the selected shared `suppress` terminology. Exact syntax/reporting details still require contract reconciliation.
- Earlier quantitative per-check coverage ideas were superseded by CLI-D034's minimal accounting direction.
- Reverse managed-source/orphan validation and nested-base membership rules remain unresolved upstream questions associated with issue #13. Do not promote orphan findings to normative failures by inference.
- CLI-D029 is catalog-centric governance. It is separate from repository D029 about reference-tooling boundaries; the reused number is potentially confusing.
- Snapshot CLI-D001 approves a topology/name direction in working documentation. FAK D029 says its own direction is founder-agreed but effective only upon maintainer-approved merge; the repository file remains `draft`. FAK D029 selects TypeScript/Node and `tools/validator/`, while the Space's CLI-D001 proposes a separate conformance repository. Reconciliation is open.

### Relevant FAK and OKF requirements

The current FAK draft pins OKF v0.3 revision `dfef2d1572aba0f9a1b7d305f6cf02836b62cce1` in OpenSpec `fak-artifact-contract`. FAK D023 separates native OKF checks, YAML serialization, JSON-compatible logical data, FAK schema checks, referential integrity and human/agent semantic judgment. The FAK contract requires YAML 1.2 Core interpretation and safe finite, acyclic JSON-compatible data with string mapping keys before schema validation. Duplicate keys, unsupported custom tags, cycles, non-finite values and unsafe construction are rejected when established; implementations must apply resource bounds.

FAK separately reports OKF document results and any identified OKF bundle results. A valid OKF document is not sufficient for a valid FAK manifest or catalog relationship. FAK requirements do not make every optional OKF feature mandatory. The live Space's 2026-12-26 research entry summarizes OKF §11.1 requirements and says the upstream validator also emits advisory checks; those are working research claims, not reverified primary-source findings in this run.

## Technology comparison

| Candidate | Evidence from this run | Recommendation for founder review |
|---|---|---|
| TypeScript | TypeScript 7.1.2 compiled the prototypes. Static types support the logical separation in the architecture without adding a runtime. | Fit remains strong and already aligns with FAK D029. Keep its adoption distinct from resolving the repository boundary. |
| Node.js | Environment ran Node 24.22.3. Node standard APIs supplied filesystem, subprocess, paths, temporary directories and tests. | Propose Node 24 LTS as the minimum line, tested here only at 24.22.3. Also test Node 26 LTS and Windows before support claims. |
| Commander | 15.1.0 provided help/version, strict option recognition, defaults and output control with zero runtime dependencies. | Use for the initial CLI unless a later prototype exposes a real limitation. |
| `yaml` | 2.9.1 document API provided YAML 1.2 Core parsing, parser positions, duplicate-key detection and alias bounds. | Use for YAML/front matter. Keep delimiter handling explicit and keep the body lazy. |
| Ajv | Current npm metadata reports 8.21.0, MIT, with four direct dependencies. No Ajv POC was needed to establish the architecture fit. | Use Ajv2020 only for actual FAK Draft 2020-12 schemas after FAK-specific projection and parser safety checks. It does not replace semantic or graph checks. |
| Spectral | `@stoplight/spectral-cli` 6.17.1, Apache-2.0, Node `^22.0 || >=24.0`; the published package declares many direct dependencies. | Defer. Its JSON/YAML ruleset model does not cover FAK Markdown relationships and custom assessment semantics enough to justify its footprint. |
| Execa | 10.2.1, MIT, Node >=22; package metadata lists 12 direct dependencies. No subprocess was run because the upstream validator was inaccessible. | Defer. If Python invocation survives the OKF POC, first try Node `child_process` with fixed argv, controlled cwd, timeout and captured streams. |
| Vitest | 5.1.2, MIT, supports Node 22.12/24/26 and lists 13 direct dependencies. | Defer. `node:test` met the demonstrated needs; no mocking, browser or coverage need justified another dependency. |
| npm | Installed npm 11.19.1; current npm metadata reports 12.2.3. A lockfile and `npm ci` reproduced the test setup. | Use npm and a `bin` entry for the first distribution. Defer Node single-executable packaging; no standalone binary need was demonstrated. |

### Candidate package metadata

Versions and licenses below were read from npm registry package metadata on 2026-12-26. npm metadata is evidence of the published package declaration, not a full maintenance/security review.

| Package | Current stable version observed | License | Runtime/footprint notes |
|---|---:|---|---|
| Commander | 15.1.0 | MIT | Node >=22.12. Zero package dependencies; about 207 KB unpacked. |
| `yaml` | 2.9.1 | ISC | Node >=14.6. Zero package dependencies; about 686 KB unpacked including package files/types. |
| Ajv | 8.21.0 | MIT | Four direct dependencies in registry metadata. Use the Ajv2020 entry point for Draft 2020-12. |
| `@stoplight/spectral-cli` | 6.17.1 | Apache-2.0 | Node ^22.0 or >=24.0. Many direct/transitive packages and CLI/ruleset functionality not needed for the MVP domain. |
| Execa | 10.2.1 | MIT | Node >=22; 12 direct dependencies. |
| Vitest | 5.1.2 | MIT | Node ^22.12, ^24, or >=26; 13 direct dependencies. |
| gray-matter | 4.0.3 | MIT | Node >=6; 4 dependencies including `js-yaml` ^3.13.1. Its older YAML dependency/API adds little for this controlled frontmatter format. |
| remark-frontmatter | 5.0.0 | MIT | Three declared dependencies including unified/MDAST extensions. It marks syntax in a Markdown parse tree; it does not replace the YAML parser. |
| TypeScript | 7.1.2 | Apache-2.0 | Compiler supports Node >=16.20 and is a development dependency, not a runtime dependency. |

`npm audit --omit=dev` reported zero known vulnerabilities for the POC's installed runtime tree at the time of the run. This is a point-in-time registry audit, not a security guarantee. No broader supply-chain or maintainer-activity audit was performed. POC lockfile and exact package tree are included in the ZIP.

## POC-01 — OKF integration investigation

### Attempt and evidence

The required commands/requests were attempted once each:

```text
git ls-remote https://github.com/open-knowledge-format/open-knowledge-format.git refs/heads/main
  -> HTTP 403, “GitHub repository access forbidden”

curl https://raw.githubusercontent.com/open-knowledge-format/open-knowledge-format/main/SPEC.md
curl https://raw.githubusercontent.com/open-knowledge-format/open-knowledge-format/main/skills/okf-generate/scripts/validate.py
  -> HTTP 403
```

No source was obtained, so I did not run Python, inspect current fixtures, or write a TypeScript implementation claiming to cover the normative subset. The runtime had Python 3.12.14 and PyYAML 6.0.3, but those alone are not the upstream validator. The Space's preliminary research states Python >=3.9 and PyYAML for the script; that minimum is not reverified from the blocked source. The exact pinned revision is recorded in the repository specification. Existing FAK `VERIFICATION.md` says a prior check used that pinned validator over selected scopes and saw zero errors plus advisory findings; it also explicitly disclaims full runtime/authorization evidence.

The live Space's preliminary research describes the upstream script as a Python/PyYAML standalone CLI, with JSON output, warnings and 0/1/2 exits, recursive Markdown discovery and checks beyond normative OKF. I retain these as attributed working claims only. This run did not independently verify Python minimum, exit mapping, diagnostic severity schema, traversal implementation, test fixtures or current license text. The FAK repo and project packet identify the upstream validator as Apache-2.0, but a direct current license/source inspection was blocked.

### Integration trade-off

| Criterion | Native TypeScript | Python subprocess | Adapted upstream |
|---|---|---|---|
| Normative correctness | **Not measured.** Exact OKF prose/fixtures could not be read. Can implement the pinned normative subset only after source access. | **Not freshly measured.** Prior FAK verification reports use of a pinned script. | **Not measured.** Current source could not be inspected. |
| Runtime dependencies | One Node runtime already selected by FAK D029. | Adds an available Python runtime and PyYAML, or an installation/distribution mechanism. | Depends on adaptation language and retained modules; likely adds Python if the implementation remains Python. |
| Windows compatibility | Not tested; Node is cross-platform, but path/symlink behavior needs Windows verification. | Not tested here. Python exists on Windows, but executable discovery, paths, quoting and distribution need proof. | Not tested; source/API coupling could increase porting cost. |
| Diagnostic integration | Directly emits FAK diagnostic occurrences and preserves FAK's schema. Requires implementing/maintaining the mapped normative checks. | Requires JSON protocol parsing, exit mapping and severity/code normalization. The contract must not inherit extra advisories as normative failures. | Can retain more upstream details, but adapted diagnostics still need FAK codes and policy mapping. |
| Filesystem safety | Can accept FAK-owned artifact descriptors/contents; easiest place to prevent scope expansion. | **Risk:** upstream recursive scanning may discover outside FAK's authorized assessment set. No safe scoping API was verified. | Could remove or constrain traversal, but those changes are unverified and create a maintained fork/adaptation. |
| Maintenance burden | Own a small, explicit OKF adapter and differential fixtures. Risk of normative drift if not pinned/tested. | Track Python/PyYAML and upstream revision plus process interoperability; upstream update schedule is independent. | Highest risk of divergence and upstream merge work unless a small stable seam is demonstrated. |
| Upstream synchronization | Pinned spec + differential tests; upstream is a development oracle, not runtime dependency. | Can update a pinned script, but updates may change output and traversal assumptions. | Manual synchronization and license notices required. |
| Implementation complexity | Moderate if OKF document rules are a small stable subset; unproven here. | Low adapter code, higher operational/runtime and scope-control complexity. | Moderate/high; no reusable API seam was established. |

### Conditional recommendation

Do not make the upstream Python CLI the runtime assessment engine unless a follow-up proves it can accept an explicit, bounded set of artifacts without broad recursive discovery and can provide a stable machine-readable interface. The next OKF experiment should obtain the exact pinned revision, read `SPEC.md`, script, fixtures and license; then compare one isolated OKF document at a time. Favor a narrow TypeScript OKF adapter integrated behind FAK discovery, with upstream differential checks in development. Keep document and bundle checks separate and map upstream advisory recommendations without silently converting them into FAK normative requirements. Do not adapt/vendor code until a small, maintainable upstream seam and notice obligations are verified.

## POC-02 — YAML and Markdown front matter

### Prototype and results

`research/poc/src/yaml/frontmatter.ts` uses `yaml`'s document API, explicit opening/closing `---` line checks, YAML 1.2 Core, duplicate-key diagnostics and source positions. `loadFrontmatter()` reads UTF-8 chunks and returns after it sees the closing delimiter; `loadBody()` is a separate later operation. A 1 MiB body test read one 4 KiB chunk for metadata and then loaded the body independently. A configurable 256 KiB default front-matter cap is demonstrated.

The 2.9.1 tests show:

- `yes` remains the string `"yes"`; `true` is boolean; an ISO-like date remains a string under Core Schema.
- Duplicate keys appear in `document.errors` with a YAML source offset. The POC maps that offset to Markdown line/column.
- Unknown custom tags may appear in `document.warnings`, not `errors`. The FAK adapter must reject warnings/unsupported tags per contract rather than equating “parser returned a value” with safe data.
- `toJS()` can produce a recursive JS graph for recursive aliases. `maxAliasCount` can fail expansion. The POC rejects cycles before JSON projection.
- Default object conversion can stringify non-string YAML mapping keys. Using `mapAsMap: true` and checking keys before projection preserves evidence and rejects them.
- 80 nested YAML levels parsed in the probe. The library has alias expansion control, but the POC found no parser `maxDepth` option in the installed declarations; byte, depth and total document limits still need deliberate implementation-level bounds.
- Invalid UTF-8 is rejected with a fatal decoder; oversized front matter is rejected. Metadata/body separation avoids loading a large body unless required.

### Recommendation and limits

Use `yaml` 2.x directly and implement the small FAK front-matter delimiter convention around it. Keep `Document` diagnostics/source coordinates until schema and cross-artifact checks finish. Explicitly configure Core Schema, duplicate keys and alias limits; project to JSON-compatible values only after checking warning/error state, string keys, finiteness, cycles and configured resource bounds. Keep Markdown body loading as a separate API. No full Markdown AST was needed by the tested requirements. Add remark only when a concrete lint rule requires Markdown syntax structure. Avoid gray-matter for this format unless a future rule demonstrates a real benefit; it brings another YAML stack and `js-yaml` 3.x. Invalid encoding, maximum nesting and filesystem race handling need targeted production design and cross-platform tests.

## POC-03 — CLI foundation

Commander 15.1.0 was exercised with the intended seven options: `--base-path`, `--lint`, `--strict`, `--config`, `--json`, `--verbose` and `--fail-on-warnings`. It supplies help and version output, default false booleans, true when a switch is present, value options, rejection of unknown options/missing values/unexpected arguments, and output stream control. Boolean false is represented by omitting a flag; these option definitions do not accept `--lint false`.

The parse-only prototype confirmed `--json --verbose` leaves parseable JSON on stdout and sends a `DETECTED` event to stderr; running from a temporary unrelated cwd uses that exact cwd as the default base path. `--strict` plus `--config` returns invocation exit 2. Unit checks map complete/policy-satisfied to 0, complete/policy-failed to 1, and incomplete to 2. This is a placeholder report, not FAK evaluation; CLI behavior and exit code 1 are not yet backed by a real assessment process.

Commander is sufficient for the tested command shape. Native parsing would save one zero-dependency package but require hand-maintained help, validation and errors. Keep Commander unless a later, broader command UX makes its behavior a poor fit. The prototype ran on Linux only; Windows argument parsing and npm bin shims remain untested.

## POC-04 — Testing architecture and fixtures

The POC uses `node:test`, `node:assert`, `fs/promises`, `path`, `os` and `child_process`. `npm ci` recreated the exact lockfile tree. The final `npm test` compiled under TypeScript 7.1.2 and passed **20/20 tests** on Linux x64 / Node 24.22.3. A preceding run also passed after the package set was finalized. The test output is preserved at `research/poc/test-output.txt`.

The tests generated temporary bases and cleanup in `finally`, repeated layout generation, checked CLI streams/exit codes, and materialized all 18 requested scenario labels: minimal valid, flat layout, nested bases, shared relationships, orphaned managed source, duplicate identity, catalog-centric suppression, operator override, malformed YAML, missing file, unreadable file, oversized document, deep YAML, symlink/junction case, path traversal, concurrent modification, partial discovery and cycle. These are representative fixture inputs only; they do not implement or validate those assessment rules. The unreadable case checks mode bits rather than a denied read because process privilege can bypass them. The symlink was created on Linux; no Windows junction was created. The test tree does not currently preserve static expected-result fixtures; generated cases are simplest for these setup mechanics, and static examples should be added when concrete production behavior is specified.

No Vitest advantage was demonstrated. Keep Node's built-in runner for initial unit/integration/CLI tests; reconsider only if implemented code creates a real mocking, coverage-reporting or developer workflow need. Windows and macOS CI remain necessary before any cross-platform claim.

## Security, compatibility and architecture implications

- **Filesystem scope:** a subprocess validator with its own recursion can violate the most important boundary. Native integration should receive already-authorized FAK-discovered targets and should not resolve references or discover paths independently. The POCs do not prove safe symlink handling, canonical containment or race resistance.
- **Read-only behavior:** all production assessment APIs must use read-only operations and no in-base temp/cache. These prototypes intentionally write only their own source/build artifacts and temporary fixtures; they did not assess real bases.
- **Parsing limits:** the sample bounds header bytes and alias expansion, but it is not a complete denial-of-service defense. A production adapter needs explicit file-count, per-file, total-byte, YAML-depth and time/resource policy with “unconfirmed” results where a limit stops an applicable check.
- **Policy and diagnostics:** the Commander prototype preserves exit mapping but does not implement the diagnostic registry, suppression, aggregation, strict policy, JSON schema or effective policy. Those remain dictated by the working requirements and future OpenSpec implementation, not inferred from the POC.
- **Windows:** not tested. Node and npm are viable cross-platform candidates, but path case, symlink/junction APIs, permission errors, atomic replacement, file handle behavior and `bin` execution must be verified on Windows. No claim of host-enforced scope is made.
- **Dependency health:** the point-in-time npm runtime audit was clean. Keep lockfiles and use routine updates/security review. Avoid Spectral, Execa, Vitest, gray-matter and standalone packaging until concrete needs justify them.
- **Ajv fit:** FAK schemas are Draft 2020-12, so Ajv2020 is a plausible structural validator. YAML must first be safely projected to JSON-compatible values. Ajv does not implement native OKF rules, identities, paths, graph integrity or semantic review.

## Recommended technology baseline (proposal only)

1. TypeScript on Node.js 24 LTS or newer; set a minimum line after testing the supported Node LTS matrix and Windows. The Space's 2026-12-26 preliminary research reports Node 24 as Maintenance LTS through April 2028 and Node 26 as Active LTS through April 2029; those release lifecycle facts were not separately fetched from Node's release service in this environment.
2. npm with lockfile and a normal `bin` package for initial distribution.
3. Commander 15 for CLI parsing/help and Node built-in process/filesystem APIs.
4. `yaml` 2.x for YAML 1.2 Core document parsing and controlled front matter.
5. Ajv 8 Draft 2020-12 only where an actual public FAK schema applies.
6. Node `node:test`/`assert` with temporary synthetic fixtures.
7. No Spectral/Execa/Vitest/gray-matter/remark/standalone binary in the MVP baseline absent additional evidence.
8. OKF integration remains conditional. First re-run the pinned upstream validator in the development evidence loop, then prove bounded per-document integration. Do not enable recursive upstream traversal under FAK assessment.

This is not an approved dependency list. The exact versions in this report are research observations and POC pins, not production selections.

## Outstanding questions

- Is the CLI topology/repository boundary the separate Space CLI-D001 direction or the single-repository FAK D029 direction? Which authority record will reconcile it?
- Does the founder confirm the blanket “all decisions proposed” register opening, or do the explicit per-entry approval statements govern individually?
- Can the pinned OKF revision, validator, fixtures and license be made available to the research environment for a complete POC? What exact native document checks and separate bundle checks apply?
- Can upstream validation be called with FAK's authorized file set without recursive scope expansion? What output schema and exit semantics are stable at the pinned revision?
- What concrete resource limits, diagnostic codes/details and supported Node/OS matrix should the implementation change adopt?
- What are the final manifest/explicit config shapes and any contract-specific restrictions on YAML parser warnings or aliases?
- Issue #13 reverse membership/orphan/nested-base semantics remain unresolved. What can be implemented as current normative validation versus advisory findings?

## Suggested next OpenSpec implementation change

After founder review resolves the repository-boundary question and the pinned OKF access gap, propose a separate OpenSpec implementation change for the read-only reference validator. It should reference the established `fak-conformance-assessment`, `fak-scoped-discovery`, `fak-artifact-contract` and identity/relationship requirements; define only behavior that is already supported by accepted requirements; retain FAK-owned discovery and bounded loading; and add observable success/failure/boundary scenarios for implemented behavior. Do not change the public FAK specification, the existing decision register or archived OpenSpec specs as part of this research.

## Commands and reproducibility record

From `/workspace/Formula.Agentic.Knowledge`:

```sh
git rev-parse HEAD
git ls-remote https://github.com/NephosIntegration/Formula.Agentic.Knowledge.git refs/heads/main
git ls-remote https://github.com/open-knowledge-format/open-knowledge-format.git refs/heads/main
npm --cache research/poc/.npm-cache --prefix research/poc ci --ignore-scripts --no-audit --no-fund
npm --cache research/poc/.npm-cache --prefix research/poc test
npm --cache research/poc/.npm-cache --prefix research/poc audit --omit=dev --audit-level=low
```

The two FAK commit IDs matched. The OKF Git request returned HTTP 403. The final test run passed 20/20; the audit found zero known vulnerabilities. Direct raw GitHub reads for OKF `SPEC.md` and `validate.py` also returned HTTP 403. These access failures are reported as blockers, not evidence that the upstream files or tests are absent.

## Artifact paths

- [POC README](poc/README.md)
- [Reproducible POC package and lockfile](poc/package.json)
- [TypeScript/YAML/CLI source and tests](poc/src)
- [Final test output](poc/test-output.txt)
- [OKF access notes](poc/upstream/ACCESS-NOTES.md)
- Extracted context packet: `context-pack/FAK-Conformance-CLI-Context-Pack/README.md` (historical path; not imported)
- Original report and POC ZIP: `FAK-Conformance-CLI-Technology-Validation-POCs.zip` (historical delivery artifact; contents represented here)

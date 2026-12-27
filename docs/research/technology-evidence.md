---
type: Research Report
title: Technology research evidence and next OKF POC
description: Summarize prior research and Codex POCs, limits, current recommendation, and bounded next
  experiment.
x-fak-source-id: technology-evidence-source.673cc65b-7b81-4dc2-b435-5b579bf9f2f3
tags:
- research
- technology
- okf
- testing
---

# Technology evidence and remaining research

**Status:** informed recommendations for founder review; this seed establishes no approved production dependency versions. Read the [original Codex report](../../research/FAK-Conformance-CLI-Technology-Validation.md), [POC instructions](../../research/poc/README.md), [test log](../../research/poc/test-output.txt) and [OKF access notes](../../research/poc/upstream/ACCESS-NOTES.md). Original POC code, tests and dependency lockfile are preserved under research/poc; they are not production code or root package dependencies.

## Evidence

- Upstream FAK draft verification previously reported Ajv 8.18.0 and yaml 2.8.3 structural cases, 29 projected cases, 15 selected OKF projections, seven YAML probes and 27 local federation cases. See [verification report](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/VERIFICATION.md). This is prior reported evidence, not a rerun or a complete production validator.
- Codex read the context pack and FAK main 8ed20e78318c80506e621947ecc900f789597483. Its POCs ran TypeScript 7.1.2, Node 24.22.3 on Linux x64; YAML parsing/frontmatter, Commander and node:test passed 20/20 tests and runtime dependency audit reported zero known vulnerabilities at that time. The test suite exercised mechanics and generated representative fixture trees; not production assessment behavior. Windows/macOS, race-safe containment, comprehensive parser limits and actual conformance rules are not established; the unreadable-input test was mode bits only.
- POC-01 could not retrieve GitHub Git or raw files (403). It did not reconstruct a purported normative OKF subset or run a fresh upstream validator. The existing Codex chat retained its prior network setting; founder reports the updated environment can retrieve from a new chat. That is a connectivity observation, not completion of the OKF POC.
- During seed preparation, the GitHub connector retrieved pinned [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md) (blob 0dc3f7aa0fc710e588ba918eb115935d41eb2943) and [validator](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/skills/okf-generate/scripts/validate.py) (blob 22be8fd1626a73475a87cacda7e3fa280deaa2fe). The script explicitly carries Apache-2.0 notice; a root LICENSE lookup returned 404. Review repository license/notices before adaptation or redistribution. This connector access is distinct from Codex environment access. See [seed review evidence](../planning/seed-review.md) for the narrow seed checks, not a production integration test.
- The previous report exposed an obsolete blanket proposed status and a repository boundary conflict. This migration reconciles individual decision statuses without inventing approvals; CLI-D001 explicitly records the separate repository direction. Upstream D029 remains to amend via review.

## Technology options

| Candidate | Recommendation (not approval) | Limits / further test |
|---|---|---|
| TypeScript + Node LTS | Strong fit; Node 24 minimum candidate; compile TS | Test supported LTS and Windows/macOS; confirm exact minimum and versions. |
| npm and normal bin package | Simplest initial distribution | Verify package name, install, platform shims; standalone executable deferred. |
| Commander 15 | Favor based on options, stream and exit POC | Actual assessment and Windows argument handling unverified. |
| yaml 2.x | Favor direct parser + narrow front-matter delimiters | Test strict YAML Core, duplicate keys, safe projection, nesting/resource bounds, line/column, invalid encoding, huge values. |
| Ajv 8 / Draft 2020-12 | Favor only for real schema-shaped FAK contracts | Targeted schema experiment; not replacement for semantics/graph checks. |
| node:test and assert | Favor for initial tests | Fixture quality, CI, OS matrix and behavior still to implement. |
| Spectral | Do not adopt for MVP by default | API-spec focus does not cover FAK concepts; revisit only concrete useful subset. |
| Execa | Do not add unless subprocess adapter warrants | Built-in child_process likely sufficient if necessary. |
| gray-matter, full Markdown AST/remark | Defer | Existing controlled delimiters and YAML parse suffice for POC; body AST only for a justified rule. |
| Vitest | Defer | No advantage demonstrated over node:test. |
| Upstream OKF Python validator | Development oracle preferred if viable; runtime integration open | Reuse vs thin adaptation vs native exact normative subset; direct recursive scan is not suitable as FAK discovery owner. |

No requirement to over-engineer around future libraries. Earlier preliminary research and alternatives remain relevant, but the executable POC is stronger evidence for the tested mechanics. Prior research attachment in [issue #10](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/10) was not read during the earlier working research; no claims of coverage. Related ecosystems (OKF, APM skills, GraphRAG) may be useful later; no dependencies or partnership implied.

## Next task: complete POC-01 only

Use a fresh authorized Codex chat with updated network policy and the new repo once reviewed seed is available. Start from [knowledge.md](../../knowledge.md), [CLI-D023/031/036](../decisions/decision-register.md), this report, existing POC, pinned specification [FAK](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md) and [OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md). Read GitHub files at exact revision, not moving main. Keep network permissions scoped; if access fails again, stop with evidence and use a maintainer-supplied pinned archive rather than circumventing policy.

1. Verify pinned OKF spec, validator and available fixtures/license/notices. Identify applicable native OKF document checks, separate bundle requirements, advisory diagnostics and compatibility version differences. Do not turn producer advice/unknown optional fields into universal normative obligations.
2. Compare three small isolated approaches: bounded invocation of existing pinned Python validator (including runtime/distribution, exit mapping and path ownership); small native TypeScript implementation of exact applicable normative checks; narrowly adapted upstream implementation only if licensing and maintainability justify it. Compare actual behavior on representative fixtures. FAK owns authorized discovery; no recursive uncontrolled validator, no broad file access, no mutation.
3. Exercise valid and invalid frontmatter/OKF structural cases, plain Markdown, reserved index/log, extensions, non-concept files, and document versus specifically identified bundle scope. Distinguish upstream advisory from normative and tool exceptions from confirmed violations. Use upstream oracle/differential tests as applicable; note drift risk. Test boundary cases (links, traversal, symlink, file counts, invalid data) where meaningful. Record Windows/macOS not tested unless actually executed.
4. Return reproducible evidence, source citation/revision, precise commands/results/versions, licenses, test gaps, alternatives and recommendation. If Ajv schema mechanics are still unverified, record as a small separate follow-up rather than restarting old experiments.

**Budget:** bounded, single research task; aim 60–90 minutes maximum active work or stop earlier at evidence/blocker, no unattended multi-hour churn, no subagents. Do not repeat successful earlier POCs except a narrowly necessary comparison. No production implementation, root dependency installation, commits/pushes, spec/decision edits or speculative architecture. Keep any authorized experimental outputs under research, and review before adoption.

The founder decides stack and OKF strategy after examining evidence. If significant refactor or abandonment is implied, pause and evaluate fallbacks per CLI-D033.

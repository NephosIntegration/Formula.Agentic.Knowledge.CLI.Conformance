---
type: Research Report
title: Technology research evidence and follow-up
description: Find historical POCs, the completed OKF investigation, and verification gaps before implementation.
x-fak-source-id: technology-evidence-source.673cc65b-7b81-4dc2-b435-5b579bf9f2f3
tags:
- research
- technology
- okf
- testing
---

# Technology evidence and remaining research

**Status.** Merged [PR #2](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/2) adopted the completed Linux POC-01 evidence. Merged [PR #3](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/3) separately adopted the bounded Windows follow-up. [CLI-D037](../decisions/decision-register.md#cli-d037--native-okf-validation-integration) records the approved OKF integration direction. The founder accepted the [MVP technology families](../../research/ajv-compatibility/README.md); exact versions and production verification remain open. The [original Codex report](../../research/FAK-Conformance-CLI-Technology-Validation.md), [POC instructions](../../research/poc/README.md), [test log](../../research/poc/test-output.txt) and [OKF access notes](../../research/poc/upstream/ACCESS-NOTES.md) document the earlier isolated feasibility experiments.

## Evidence

- Upstream FAK draft verification previously reported Ajv 8.18.0 and yaml 2.8.3 structural cases, 29 projected cases, 15 selected OKF projections, seven YAML probes and 27 local federation cases. See [verification report](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/VERIFICATION.md). This is prior reported evidence, not a rerun or a complete production validator.
- Codex read the context pack and FAK main 8ed20e78318c80506e621947ecc900f789597483. Its POCs ran TypeScript 7.1.2, Node 24.22.3 on Linux x64; YAML parsing/frontmatter, Commander and node:test passed 20/20 tests and runtime dependency audit reported zero known vulnerabilities at that time. The test suite exercised mechanics and generated representative fixture trees; not production assessment behavior. Windows/macOS, race-safe containment, comprehensive parser limits and actual conformance rules are not established; the unreadable-input test was mode bits only.
- The initial POC-01 attempt could not retrieve GitHub Git or raw files (403). It did not reconstruct a purported normative OKF subset or run a fresh upstream validator. The existing Codex chat retained its prior network setting; founder reports the updated environment can retrieve from a new chat. That is a connectivity observation, not completion of the OKF POC.
- During seed preparation, the GitHub connector retrieved pinned [OKF specification](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md) (blob 0dc3f7aa0fc710e588ba918eb115935d41eb2943) and [validator](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/skills/okf-generate/scripts/validate.py) (blob 22be8fd1626a73475a87cacda7e3fa280deaa2fe). The script explicitly carries Apache-2.0 notice; a root LICENSE lookup returned 404. Review repository license/notices before adaptation or redistribution. This connector access is distinct from Codex environment access. See [seed review evidence](../planning/seed-review.md) for the narrow seed checks, not a production integration test.
- At seed preparation, the prior report exposed stale status language and a repository boundary conflict. The [seed adoption record](../planning/seed-review.md) preserves that context. [CLI-D001](../decisions/decision-register.md#cli-d001--product-identity-and-repository-boundary) owns the current tool repository direction.

## Completed POC-01

The [original investigation](../../research/poc-01-okf/README.md) recovered access to the pinned OKF sources and compared direct Python invocation, native TypeScript and narrow adaptation. All ten Linux fixtures passed. The [independent Windows follow-up](../../research/poc-01-okf-windows/README.md) recorded seven passes, one assertion failure due to uppercase suffix matching and two harness skips. Attempts to enable the skipped tests reached fixture setup only. The Windows report retains the supplemental controls separately. The Windows findings independently reinforce the previously founder-approved CLI-D037 integration direction. No amendment or additional architectural approval was required.

The [roadmap](../planning/roadmap.md#production-verification-planning) tracks the specification-backed rule inventory, regression fixtures, bounded parsing, filesystem behavior and supported-platform provisioning still required for production.

## Technology options

The founder has accepted a technology baseline for implementation preparation. The [current baseline and Ajv investigation](../../research/ajv-compatibility/README.md) supersede the provisional technology recommendations below for the selected families. The Linux and Windows captures remain point-in-time evidence. Confirm exact versions and production support in the relevant increments.

| Candidate | Recommendation (not approval) | Limits / further test |
|---|---|---|
| Node LTS and TypeScript build | Node 24 minimum and compilation workflow remain candidates | Test supported LTS and Windows/macOS. Confirm exact minimum and versions. |
| npm and normal bin package | Simplest initial distribution | Verify package name, install, platform shims; standalone executable deferred. |
| Commander 15 | Favor based on options, stream and exit POC | Actual assessment and Windows argument handling unverified. |
| yaml 2.x | Favor direct parser + narrow front-matter delimiters | Test strict YAML Core, duplicate keys, safe projection, nesting/resource bounds, line/column, invalid encoding, huge values. |
| Ajv 8 / Draft 2020-12 | Favor only for real schema-shaped FAK contracts | Targeted schema experiment; not replacement for semantics/graph checks. |
| node:test and assert | Favor for initial tests | Fixture quality, CI, OS matrix and behavior still to implement. |
| Spectral | Do not adopt for MVP by default | API-spec focus does not cover FAK concepts; revisit only concrete useful subset. |
| Execa | Do not add unless subprocess adapter warrants | Built-in child_process likely sufficient if necessary. |
| gray-matter, full Markdown AST/remark | Defer | Existing controlled delimiters and YAML parse suffice for POC; body AST only for a justified rule. |
| Vitest | Defer | No advantage demonstrated over node:test. |

No requirement to over-engineer around future libraries. Earlier preliminary research and alternatives remain relevant, but the executable POC is stronger evidence for the tested mechanics. Prior research attachment in [issue #10](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/10) was not read during the earlier working research; no claims of coverage. Related ecosystems (OKF, APM skills, GraphRAG) may be useful later; no dependencies or partnership implied.

## Historical POC-01 research brief

This brief records the scope established before the completed investigation. Its founder review step is reflected in CLI-D037 for OKF integration. Other technology choices remain open.

Use a fresh authorized Codex chat with updated network policy and the new repo once reviewed seed is available. Start from [knowledge.md](../../knowledge.md), [CLI-D023/031/036](../decisions/decision-register.md), this report, existing POC, pinned specification [FAK](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md) and [OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md). Read GitHub files at exact revision, not moving main. Keep network permissions scoped; if access fails again, stop with evidence and use a maintainer-supplied pinned archive rather than circumventing policy.

1. Verify pinned OKF spec, validator and available fixtures/license/notices. Identify applicable native OKF document checks, separate bundle requirements, advisory diagnostics and compatibility version differences. Do not turn producer advice/unknown optional fields into universal normative obligations.
2. Compare three small isolated approaches: bounded invocation of existing pinned Python validator (including runtime/distribution, exit mapping and path ownership); small native TypeScript implementation of exact applicable normative checks; narrowly adapted upstream implementation only if licensing and maintainability justify it. Compare actual behavior on representative fixtures. FAK owns authorized discovery; no recursive uncontrolled validator, no broad file access, no mutation.
3. Exercise valid and invalid frontmatter/OKF structural cases, plain Markdown, reserved index/log, extensions, non-concept files, and document versus specifically identified bundle scope. Distinguish upstream advisory from normative and tool exceptions from confirmed violations. Use upstream oracle/differential tests as applicable; note drift risk. Test boundary cases (links, traversal, symlink, file counts, invalid data) where meaningful. Record Windows/macOS not tested unless actually executed.
4. Return reproducible evidence, source citation/revision, precise commands/results/versions, licenses, test gaps, alternatives and recommendation. If Ajv schema mechanics are still unverified, record as a small separate follow-up rather than restarting old experiments.

**Budget:** bounded, single research task; aim 60–90 minutes maximum active work or stop earlier at evidence/blocker, no unattended multi-hour churn, no subagents. Do not repeat successful earlier POCs except a narrowly necessary comparison. No production implementation, root dependency installation, commits/pushes, spec/decision edits or speculative architecture. Keep any authorized experimental outputs under research, and review before adoption.

The founder decides stack and OKF strategy after examining evidence. If significant refactor or abandonment is implied, pause and evaluate fallbacks per CLI-D033.

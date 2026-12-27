---
type: Research Report
title: POC-01 — Independent Windows verification
description: Reproduce the pinned OKF comparison on Windows and inspect filename-case differences, blocked filesystem fixtures and remaining production test coverage.
x-fak-source-id: okf-windows-verification-source.5e15e64b-b6af-4394-b1d7-03ed3453a403
tags:
- research
- okf
- testing
- windows
---

# POC-01 — Independent Windows verification

The adapted Windows baseline ran ten POC-01 fixtures with **7 passed, 1 failed and 2 skipped**. The [recorded Linux run](../poc-01-okf/test-output.txt) passed all ten. The Windows findings reinforce the [CLI-D037](../../docs/decisions/decision-register.md#cli-d037--native-okf-validation-integration) integration direction, which the founder approved before this verification. The [original POC-01 report](../poc-01-okf/README.md) remains the record of the Linux investigation.

## Environment and provenance

| Prerequisite | Windows run | Recorded Linux run |
|---|---|---|
| OS and filesystem | Windows x64, build 26300.10251, NTFS with case sensitivity disabled in the scratch directory | Linux x86_64 |
| Shell and Git | PowerShell 7.7.0, Git 2.53.0.windows.2 | Versions unrecorded |
| Node and npm | Node 24.15.0, npm 11.12.1 | Node 24.22.3, npm 11.19.1 |
| Python and PyYAML | CPython 3.12.10 x64, PyYAML 6.0.3 | Python 3.12.14, PyYAML 6.0.3 |
| TypeScript YAML dependency | `yaml` 2.9.1 | `yaml` 2.9.1 |

The CLI baseline was commit `3ec7540fcd98c4d82025c61d7489b9ce0b57dbab`. The GitHub connector retrieved the [upstream validator at the pinned OKF revision](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/skills/okf-generate/scripts/validate.py). Its returned blob ID and a local `git hash-object --no-filters` both matched `22be8fd1626a73475a87cacda7e3fa280deaa2fe`. The source file was tested byte-for-byte. Local Git and raw HTTP retrieval failed at DNS, so the run used the verified file without a full local upstream checkout.

## Reproduction

1. In a writable scratch directory outside the CLI checkout, make a `harness` subdirectory and copy `package.json`, `package-lock.json`, `probe.test.ts` and `document-probe.ts` from [the original experiment](../poc-01-okf/README.md#reproduction-and-evidence). Put the pinned validator file at `validate.py` next to `harness`. Verify its blob ID before use. Keep all fixture targets synthetic, including siblings outside the synthetic bundle root.
2. Use a Python interpreter with PyYAML 6.0.3 available under isolation (`python -I -B`). The observed Windows `python3` app execution alias could not launch. From `harness`, the lockfile provisioning command is `npm.cmd ci --cache .npm-cache --ignore-scripts --no-audit --no-fund`. Registry DNS failed and an offline attempt lacked the cached tarball. The run instead copied an already installed `yaml` 2.9.1 package into scratch `node_modules/yaml` and checked its package version and import. This establishes the version used. It leaves the lockfile tarball integrity and clean Windows installation unverified.
3. Make a scratch copy named `probe.windows.test.ts`. Replace the checkout path calculation and `git rev-parse HEAD` check with `fileURLToPath(new URL("../validate.py", import.meta.url))` for the verified file. Keep the validator blob assertion. Change the subprocess executable from `python3` to `python`. Keep the fixtures, expectations, Windows skips, native probe, fixed clock `2026-12-26T12:00:00Z`, subprocess flags and bounds from the original. Run from `harness`.

   ```powershell
   # Node's spec reporter records fixture outcomes and the harness's JSON diagnostics.
   node --test --test-reporter=spec probe.windows.test.ts
   ```

The run used process permissions and scratch-only writes. Workstation settings, installed dependencies and historical evidence were left as found.

## Baseline result

| Fixture | Outcome |
|---|---|
| Unknown type and extensions, non-concepts, broken-link advice and strict exit | Passed |
| Malformed YAML, duplicate keys, wrong shape and exact delimiters | Passed |
| YAML 1.1, empty block and BOM differences | Passed |
| Reserved-file checks by bundle role | Passed |
| Allowlist copy and nested bundle walk | Failed. The latter walk included `Asset.MD`, returning 4 checked files, E002 and exit 1. Linux returned 3 files, no errors and exit 0. The selected-only stage matched Linux. |
| Staging changes link and index semantics | Passed |
| Internal and external file symlink walk | Skipped by the existing Windows guard |
| Reserved root index symlink leaving the synthetic bundle | Skipped by the existing Windows guard |
| Operational failure, invalid bytes and unconfirmed bounded input | Passed |
| Optional fields and missing computation runtime | Passed |

Of 12 comparable diagnostic records, 7 matched exactly, 4 differed only in finding order or a trailing carriage return in stderr, and 1 differed substantively. In the advisory fixture, Windows listed `README.md` after the lowercase filenames. [Windows baseline capture](windows-baseline.txt) · [Linux capture](../poc-01-okf/test-output.txt)

## Supplemental controls

- **Forced link setup.** In a second scratch copy named `probe.windows.force-links.test.ts`, disable only the two Windows skip guards. Run it with `node --test --test-reporter=spec --test-name-pattern 'internal file link|reserved root index is pre-read' probe.windows.force-links.test.ts`. Both tests stopped at `symlinkSync` with EPERM, before the validator ran. Separate probes returned EPERM for an external file link, WinError 1314 for Python file symlink creation, and access denied for junction creation through PowerShell. These are capability observations for this session. [Forced link capture](windows-link-attempts.txt)
- **Allowlist control.** In another scratch copy named `probe.windows.case-control.test.ts`, change only the allowlist test expectations for the second walk to 4 checked files, exit 1 and an E002 finding at `Asset.MD`. Run `node --test --test-reporter=spec --test-name-pattern 'copied allowlist' probe.windows.case-control.test.ts`. The controlled variant passed, including the original native-probe assertions after the failed baseline assertion. [Allowlist control capture](windows-allowlist-control.txt)
- **Isolated case controls.** Use five separate synthetic bundle roots so names cannot collide on the Windows filesystem. In the first three, write a single file named `Asset.txt`, `Asset.md` or `Asset.MD` with the UTF-8 bytes `---\n`. In the fourth, write `index.md` with `---\nokf_version: "0.3"\n---\n` and `sub/log.md` with `## Yesterday\n`. In the fifth, use the same bytes at `Index.md` and `sub/LOG.MD`. List each root's Python `Path.rglob("*.md")` results and invoke `python -I -B validate.py <synthetic-bundle> --json --now 2026-12-26T12:00:00Z`. Both Markdown suffix variants were admitted and returned E002. The lowercase reserved pair returned E005 for the invalid log heading. In the mixed-case pair, `Index.md` supplied version 0.3 through the reserved root lookup, but both files were assessed as ordinary Markdown with W120. The recorded Linux baseline has no direct comparison for the mixed-case reserved pair. [Case control capture](windows-case-controls.txt)

The retained captures omit stack frames and replace workstation and random scratch directory paths with `<fixture>`. Fixture labels, counts, diagnostics and observed outcomes are retained.

## Specification and remaining verification

[FAK draft §5.1](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md#51-catalog-discovery-and-filesystem-boundaries) already requires exact lowercase `.md` and excludes the exact basenames `index.md` and `log.md` at any depth during catalog discovery, independently of host case matching. For example, `Index.md` can be a catalog candidate and `Asset.MD` is ineligible. Participation still requires the catalog marker. Report a scope limitation if the host cannot distinguish exact path spellings. These are FAK catalog discovery requirements. The Python observations describe its separate OKF bundle walk.

[CLI-D036](../../docs/decisions/decision-register.md#cli-d036--bounded-read-only-filesystem-assessment) requires the MVP to reject symbolic links and avoid traversing directory symlinks and junctions. The Windows run could not establish the validator's behavior behind the two links or verify CLI-D036 in a production assessment. Production filesystem authorization, denied reads, races, parser and resource bounds, clean provisioning and installation, macOS and the supported platform matrix remain unverified. The [edge-case register](../../docs/requirements/edge-cases.md#windows-follow-up-fixtures) and [roadmap](../../docs/planning/roadmap.md#production-verification-planning) track the remaining work. The research exercises selected rules and informs the rule inventory under CLI-D037. Production technology choices and implementation authorization remain separate.

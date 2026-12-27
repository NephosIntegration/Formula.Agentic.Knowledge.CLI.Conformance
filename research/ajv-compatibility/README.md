---
type: Research Report
title: MVP technology baseline and targeted Ajv verification
description: Find the accepted technology families, version evidence and local schema checks.
x-fak-source-id: mvp-technology-evidence-source.3a1617e4-b5fc-4796-8e19-1e17014d5550
tags:
- mvp
- research
---

# MVP technology baseline and targeted Ajv verification

The founder accepts the technology families below for MVP preparation. Version candidates and the supported platform floor require implementation and release verification. The [implementation proposal](../../docs/planning/implementation-proposal.md) holds the provisional FAK and OKF baseline and release gates.

| Selection | Version evidence and requirements | License evidence |
|---|---|---|
| TypeScript | 7.1.2 in the earlier Linux POC lock and report. Toolchain candidate and development dependency. Locked compiler package declares Node ≥16.20. | Apache-2.0 in the lock. |
| Node.js and `node:test` | Node 24 LTS. Windows ran 24.15.0 and the prior Linux evidence used 24.22.3. Use 24.15.0 as the provisional verification floor, subject to a clean locked build, tests and installed invocation on the supported matrix. The test runner is built in. | MIT for Node core, with separately licensed bundled components. |
| Commander | 15.1.0 in the Linux POC lock, Node ≥22.12.0. Windows install and argument behavior for that version remain to verify. | MIT in the lock. |
| `yaml` | 2.9.1 in the POC lock and used in the bounded Windows run. Package metadata declares Node ≥14.6. Production parser safety, logical data and bounds still require fixtures. | ISC. |
| Ajv 8, Draft 2020-12 | Ajv 8.18.0 loaded under Node 24.15.0 on Windows. Its package has no Node engine declaration. Use the Draft 2020-12 entry point and local schema registration. | MIT. Installed dependencies fast-deep-equal 3.1.3, json-schema-traverse 1.0.0 and require-from-string 2.0.2 report MIT. fast-uri 3.1.0 reports BSD-3-Clause. |
| npm CLI packaging | npm 11.12.1 on Windows declares Node ^20.17.0 or ≥22.9.0. Plan one npm executable under `bin` and test the installed shim on Windows, Linux and macOS. No production package approved for publication. | npm CLI metadata reports Artistic-2.0. |
| Native OKF, optional Python comparator | CLI-D037 scopes production checks to the applicable pinned OKF requirements over shared facts. Python 3.12.10 and PyYAML 6.0.3 were used in Windows research. Python is optional for controlled synthetic comparison only. | Pinned upstream validator Apache-2.0, PyYAML MIT, CPython PSF license. |

Version evidence comes from the [original lock](../poc/package-lock.json), [prior technology report](../FAK-Conformance-CLI-Technology-Validation.md), [Windows observations](../poc-01-okf-windows/README.md), installed package metadata and the official [Node release schedule](https://nodejs.org/en/about/previous-releases) and [npm executable documentation](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#bin). This is compatibility and licensing evidence for planning. Confirm the final lock, third-party notices, distribution rights and any newer applicable releases before publishing.

## Reproduce the focused schema investigation

Use the authoritative FAK assets from the exact provisional revision named in the implementation proposal. Verify the checkout revision first. Supply an absolute path to an existing or isolated Ajv 8.18.0 package directory with its dependencies available. The probe uses only known local files and synthetic records. It installs nothing and writes nothing.

```powershell
# Replace both placeholders with the reviewed checkout and package directory.
node research/ajv-compatibility/probe.cjs <fak-checkout> <ajv-package-directory>
```

Observed on Windows x64, Node 24.15.0, Ajv 8.18.0. All 29 upstream structural inputs matched the expected pass/fail results and stayed unchanged. With all local schemas registered, references resolve in-process by identifier. The probe rejected an invalid source with an extra key without coercion or removal, rejected an omitted required default-bearing property without adding it, and failed compilation with the common schema intentionally omitted. The sentinel loader was never invoked. Production should compile synchronously against reviewed, locally registered assets and keep mutation options disabled. The probe does not establish parser, filesystem, authorization or cross-platform behavior. Existing POCs were reused without rerunning broad experiments.

# FAK Conformance CLI technology POCs

This directory contains isolated research prototypes. It is not production
`fak-conform`, does not assess real knowledge bases, and does not approve a
technology baseline or change any FAK specification or OpenSpec requirement.

## Reproduce

Requires Node.js 24 or newer and npm. From this directory:

```sh
npm ci --ignore-scripts --no-audit --no-fund
npm test
```

The test command compiles the TypeScript samples and runs Node's built-in
`node:test` runner. The successful 20-test run captured in `test-output.txt` used Node
24.22.3, npm 11.19.1, Linux x64, TypeScript 7.1.2, Commander 15.1.0 and yaml
2.9.1. `package-lock.json` records exact transitive versions.

To inspect the parse-only CLI shape after building:

```sh
npm run build
node dist/cli/cli.js --help
node dist/cli/cli.js --version
node dist/cli/cli.js --json --verbose
```

It emits a placeholder report and never reads the selected base. The YAML
sample parses only Markdown front matter and has a separate body-loading
function. The fixture tests make synthetic files in OS temporary directories
and remove them in `finally` blocks.

## Scope and limitations

- The 18 fixture names correspond to requested edge cases. They are test data,
  not implemented FAK checks or asserted production outcomes.
- The POCs ran on Linux only. Windows, macOS, junctions and Windows ACL access
  were not tested. The unreadable-file fixture checks mode bits, not a denied
  read under privileged execution.
- The OKF upstream source/specification was not available from this runtime;
  see `upstream/ACCESS-NOTES.md`. No OKF implementation is included.
- The prototypes do not implement FAK discovery, filesystem authorization,
  report schemas, diagnostic registry, suppression, or normative validation.

## Files

- `src/yaml/` — front-matter delimiter, YAML document, source-position and
  demand-driven loading probes.
- `src/cli/` — Commander argument and stream/exit-code probes.
- `src/testing/` — temporary synthetic fixture harness using `node:test`.
- `test-output.txt` — final successful TypeScript build and test output.
- `package.json`, `package-lock.json`, `tsconfig.json` — reproducible setup.
- `upstream/ACCESS-NOTES.md` — OKF retrieval attempts and prior evidence.

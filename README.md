# Formula.Agentic.Knowledge.CLI.Conformance

**A standalone command-line tool for assessing Formula Agentic Knowledge (FAK) knowledge bases.**

`fak-conform` is optional, read-only tooling for maintainers, CI and independent consumers. The [FAK specification](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/main/specification/README.md) defines the knowledge-base contract.

## Try a local assessment

Use Node.js **24.15.0 or later in major 24** and npm **11.12.1**. From the CLI checkout:

```sh
npm ci
npm run build
node dist/cli.js --base-path ./knowledge-base --json
```

The CLI inspects the exact `knowledge.md` in the selected root, the eligible entries in its declared catalog, and supported local managed-source designations in both directions. Checks use the pinned FAK draft, its locally packaged schemas, and applicable native OKF representation. Source selections are opaque and disclosed as outside passage verification. An independently identified nested base is outside the selected assessment. Use `--help` for the supported options. An explicit `--config` file can set [Markdown work budgets](docs/requirements/cli-contract.md#explicit-operator-resource-budgets).

For reverse assessment, selecting a base asserts ownership of its marked managed sources within the selected root, subject to independent-base boundaries and conflicting evidence. Use `--source-root <path>` to narrow that assertion to a directory relative to the base. Catalog and forward source locators still resolve from the manifest directory.

Completed assessments report evidence-derived conformance and policy outcomes: exit 0 when policy passes, exit 1 when a complete assessment fails policy, and exit 2 when required evidence is unavailable. Other-base catalog inquiry remains outside this local assessment. The report distinguishes established violations from unavailable evidence and records effective local policy when available. The package is private and intended for development and review.

## Advisory lint

Add `--lint` after building or installing the CLI. Once the selected base passes required normative checks, lint can suggest more precise generation or verification timestamps and navigation entries for empty OKF indexes.

```sh
node dist/cli.js --base-path ./knowledge-base --lint --json
node dist/cli.js --base-path ./knowledge-base --lint --strict --fail-on-warnings
```

Advisory findings preserve normative conformance. Use `--fail-on-warnings` to fail local policy on unsuppressed warnings, and `--verbose` to stream detections before suppression to stderr. See [lint and configuration](docs/requirements/cli-contract.md#optional-lint).

## Project knowledge

Begin with the [knowledge manifest](knowledge.md), [catalog](catalog/index.md), or [knowledge-base home](docs/project/home.md). See the [architecture](docs/architecture/architecture.md), [requirements](docs/requirements/requirements.md), [roadmap](docs/planning/roadmap.md), and [foundation change](openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md). Historical feasibility research remains isolated under `research/`.

## Contributing

See [the contribution guide](CONTRIBUTING.md) and [agent guidance](AGENTS.md). Report issues on [GitHub](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/issues). See the [Apache 2.0 license](LICENSE).

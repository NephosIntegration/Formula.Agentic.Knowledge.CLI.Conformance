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

The CLI inspects the exact `knowledge.md` in the selected root, the eligible entries in its declared catalog, and supported local managed-source designations in both directions. Checks use the pinned FAK draft and locally packaged schemas. An independently identified nested base is outside the selected assessment. Use `--help` for the supported options.

For reverse assessment, selecting a base asserts ownership of its marked managed sources within the selected root, subject to independent-base boundaries and conflicting evidence. Use `--source-root <path>` to narrow that assertion to a directory relative to the base. Catalog and forward source locators still resolve from the manifest directory.

Assessment runs report partial results and exit 2. Other-base catalog inquiry and broader applicable OKF checks remain outstanding. The report distinguishes established violations from unavailable evidence and records effective local policy when available. The package is private and intended for development and review.

## Project knowledge

Begin with the [knowledge manifest](knowledge.md), [catalog](catalog/index.md), or [knowledge-base home](docs/project/home.md). See the [architecture](docs/architecture/architecture.md), [requirements](docs/requirements/requirements.md), [roadmap](docs/planning/roadmap.md), and [foundation change](openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md). Historical feasibility research remains isolated under `research/`.

## Contributing

See [the contribution guide](CONTRIBUTING.md) and [agent guidance](AGENTS.md). Report issues on [GitHub](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/issues). See the [Apache 2.0 license](LICENSE).

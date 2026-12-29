# Formula.Agentic.Knowledge.CLI.Conformance

**A standalone command-line tool for assessing Formula Agentic Knowledge (FAK) knowledge bases.**

`fak-conform` is optional, read-only tooling for maintainers, CI and independent consumers. The [FAK specification](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/main/specification/README.md) defines the knowledge-base contract.

## Try the foundation build

Use Node.js **24.15.0 or later in major 24** and npm **11.12.1**. From the CLI checkout:

```sh
npm ci
npm run build
node dist/cli.js --base-path ./knowledge-base --json
```

The foundation inspects the exact `knowledge.md` at the selected root and checks its manifest structure with the locally packaged, pinned FAK draft. Use `--help` for the supported options. The first slice assesses manifests on Linux, Windows and macOS. Directory aliases can select a root, and a manifest file alias can resolve to a regular file directly in that root. Unavailable or out-of-scope inputs are reported as unconfirmed.

Whole-base FAK and applicable OKF checks remain incomplete, so every assessment exits 2. The report distinguishes established violations from work that could not be confirmed and records effective local policy when available. Catalog traversal, membership and source reconciliation, broader OKF checks, and advisory lint are planned. The package is private and intended for development and review.

## Project knowledge

Begin with the [knowledge manifest](knowledge.md), [catalog](catalog/index.md), or [knowledge-base home](docs/project/home.md). See the [architecture](docs/architecture/architecture.md), [requirements](docs/requirements/requirements.md), [roadmap](docs/planning/roadmap.md), and [foundation change](openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md). Historical feasibility research remains isolated under `research/`.

## Contributing

See [the contribution guide](CONTRIBUTING.md) and [agent guidance](AGENTS.md). Report issues on [GitHub](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/issues). See the [Apache 2.0 license](LICENSE).

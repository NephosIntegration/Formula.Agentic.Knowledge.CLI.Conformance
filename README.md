# Formula.Agentic.Knowledge.CLI.Conformance

**A standalone command-line tool for validating Formula.Agentic.Knowledge (FAK) conformance and optionally linting knowledge bases for quality, maintainability, and effective human and agent consumption.**

`fak-conform` is intended to make it easier to adopt, maintain and independently assess portable FAK knowledge bases. It is optional tooling, not a required FAK runtime. The [FAK specification](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/main/specification/README.md) remains independent of the implementation.

## Planned capabilities

- Local, read-only validation of the selected knowledge base and applicable in-scope relationships.
- Optional advisory linting, separate from normative conformance.
- Actionable diagnostics with explicit assessment completeness, local policy and exit status.
- Terminal output and versioned JSON for CI and agent automation.
- Operator-controlled assessment independent of producer suppressions.

Illustrative future usage (not yet executable):

```sh
fak-conform
fak-conform --base-path ./knowledge
fak-conform --lint --strict --json
```

**Status:** architecture and feasibility research; no production implementation or installable package yet. Conformance is not a guarantee of trust, factual accuracy, security, authenticity or permission. No target data is to be modified or external sources fetched during assessment.

## Project knowledge

This repository dogfoods FAK. Begin with the [knowledge manifest](knowledge.md), [catalog](catalog/index.md) or [knowledge-base home](docs/project/home.md). The [architecture](docs/architecture/architecture.md), [decision register](docs/decisions/decision-register.md), [requirements](docs/requirements/requirements.md), [research](docs/research/technology-evidence.md) and [roadmap](docs/planning/roadmap.md) support maintainers, reviewers and agent contributors. Research POCs under research/ are intentionally isolated.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) and [AGENTS.md](AGENTS.md). Report issues through [GitHub Issues](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/issues). Review the [seed adoption record](docs/planning/seed-review.md) before accepting the initial baseline. License and rights review are maintainer responsibilities; no license is assumed for this new repository.

# Contributing

Start from [the project home](docs/project/home.md) and [agent guidance](AGENTS.md). This is a documentation and research baseline before production implementation.

1. Identify the goal, applicable upstream [FAK contract](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md) and relevant CLI decisions/scenarios.
2. Propose a narrowly scoped change in a branch. Explicitly document rationale, alternatives, consequences, requirements/acceptance updates, evidence and limitations. Use the OpenSpec workflow below for behavioral changes.
3. Preserve catalog discovery, stable unit/source identities and exact source relationships. Introduce new independent units only when they answer a useful distinct question. Maintain doc/diagram navigation and preserve unknown permitted metadata.
4. Preserve approved decisions; submit material changes and fallbacks for founder review. Mark proposals/evidence clearly; no unreviewed automatic adoption of feedback. Respect the public repository audience.
5. Run applicable focused checks; distinguish test fixture creation from executed behavior. Record test/platform/contract versions and incomplete checks. Request review before merging or publishing.

Use [engineering principles and ENG-DOC-01](docs/engineering/principles.md), [versioning guidance](docs/engineering/versioning.md), and [roadmap](docs/planning/roadmap.md). Research artifacts are point-in-time evidence; keep experimental dependencies isolated. The upstream FAK repo owns FAK normative requirements. Report contract issues through its advertised maintainer workflow rather than silently changing local interpretation.

## OpenSpec workflow

Use OpenSpec **2.4.2** for repeatable review checks. Check `openspec --version` first. On a new workstation or ephemeral cloud session, install the [official CLI](https://github.com/Fission-AI/OpenSpec#installation) with a compatible Node.js version (at least 22.20.0 for the npm distribution), and put the npm global prefix's executable directory on PATH. Use a writable prefix outside the CLI checkout if needed.

```sh
npm install -g @fission-ai/openspec@2.4.2
openspec --version
openspec status --change establish-fak-conform-foundation
openspec validate establish-fak-conform-foundation --strict
```

The project was initialized with `openspec init --tools none`. The checkout already contains the project configuration. Keep generic agent integrations outside the repository and use the CLI directly when no integration is configured. Use `openspec new change <name>` for a new proposal, then track the proposal, design, behavioral deltas and tasks under `openspec/changes/`. Maintained OpenSpec requirements will live in `openspec/specs/` once approved behavior is implemented and synchronized.

Review the [first implementation change](openspec/changes/establish-fak-conform-foundation/proposal.md) against the [CLI requirements](docs/requirements/requirements.md) and [immutable implementation baseline](docs/planning/implementation-proposal.md#supported-specification-baseline). The upstream FAK contract governs knowledge-base conformance. OpenSpec describes CLI behavior and does not replace that contract. Production implementation, change archival, package publishing and release each require appropriate authorization.

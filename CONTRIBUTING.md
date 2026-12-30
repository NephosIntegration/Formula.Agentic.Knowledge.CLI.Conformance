# Contributing

Start from [the project home](docs/project/home.md) and [agent guidance](AGENTS.md). The repository contains bounded manifest, catalog and forward managed-source assessment and isolated feasibility research.

1. Identify the goal, applicable upstream [FAK contract](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/versions/0.1.0-draft.1/SPEC.md) and relevant CLI decisions/scenarios.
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
openspec validate --specs --strict
openspec validate --archived --strict
```

The project was initialized with `openspec init --tools none`. The checkout already contains the project configuration. Keep generic agent integrations outside the repository and use the CLI directly when no integration is configured. Use `openspec new change <name>` for a new proposal, then track the proposal, design, behavioral deltas and tasks under `openspec/changes/`. Maintained OpenSpec requirements live in `openspec/specs/`. Review records for completed changes live in `openspec/changes/archive/`.

Review the [first implementation change](openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/proposal.md) against the [CLI requirements](docs/requirements/requirements.md) and [immutable implementation baseline](docs/planning/implementation-proposal.md#supported-specification-baseline). The upstream FAK contract governs knowledge-base conformance. OpenSpec describes CLI behavior and does not replace that contract. Additional implementation scope, change archival, package publishing and release each require appropriate authorization.


## Build and verify the CLI

For a run that must exercise real filesystem permission denials, set
`FAK_REQUIRE_PERMISSION_DENIAL=1` before running `npm test`. On Windows use a
non-elevated PowerShell on local NTFS, set the variable with
`$env:FAK_REQUIRE_PERMISSION_DENIAL = '1'`, and ensure the test process can
change ACLs on its own disposable files under `TEMP`. On POSIX use an
unprivileged test process. The tests check effective denial before invoking
the CLI. The variable turns permission fixture setup skips into failures.

Use Node 24.15.0 or a later 24.x and npm 11.12.1. Run `npm ci`, `npm test` and `npm run test:package` at the repository root. The build compiles the strict NodeNext TypeScript in `src/` to ESM in `dist/` and verifies the packaged schemas and their accompanying license. The test command exercises the built executable and internal units. The package check installs the tarball into a temporary prefix with normal npm dependency resolution. It then invokes the resulting bin with a process-level network sentinel.

`src/limits.ts` is the shared defaults definition. `src/diagnostics.ts` owns the meanings and metadata of emitted codes. Changes to pinned schema bytes require a reviewed upstream update and the steps in [bundled asset provenance](assets/fak/README.md). See [implementation evidence and remaining platform work](openspec/changes/archive/2026-12-29-establish-fak-conform-foundation/design.md#implementation-evidence) before making any compatibility claim.

# Increment 04 — Optional linting

## Why

PR #15 merged evidence-derived selected-base assessment. Maintainers can now ask for advisory knowledge-quality feedback on validated evidence and optionally gate CI on unsuppressed warnings.

## What changes

- Add `--lint` to the existing assessment command. Run two built-in checks after successful whole-base validation under the MVP option in CLI-D003. Account for every candidate in the [03A inventory](../2026-12-31-increment-03-normative-coverage-and-assessment-completion/lint-candidates.md).
- Reuse manifest and operator suppression, strict mode, the warning gate, diagnostic classification and the 0/1/2 exit model. Report lint using the existing capability and summary fields.
- Add CLI-D021 live diagnostic output under `--verbose` so maintainers can see detections and progress while preserving final stdout for people and automation.

## Capabilities

### New capabilities

- `optional-linting`: validation prerequisites, built-in checks and authorized evidence.

### Modified capabilities

- `cli-invocation`: opt-in lint, lint suppression and verbosity in the single-operation interface.
- `assessment-reporting`: lint capability status, normative and overall outcomes, and pre-policy stderr.

## Impact and approval

Implementation requires founder approval of this proposal, including the initial rules, whole-base eligibility and deferral of entry-local suppression. Preserve the [FAK and OKF pins](../../../../docs/planning/implementation-proposal.md#supported-specification-baseline), existing report schema, accepted timestamp and Windows file-symlink limitations, and bounded read-only local assessment. PEP favors direct checks and a small diagnostic observer. PND limits findings to deterministic evidence and leaves advice and author intent to the operator. Custom rules, a generic engine, new dependencies, expanded artifact discovery and release work remain outside this proposal. See the [roadmap](../../../../docs/planning/roadmap.md) for remaining MVP work.

See the [closure](closure.md) for implementation approval and acceptance evidence.

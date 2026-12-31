# Increment 03B — Assessment completion

## Why

Increment 03A implemented the approved normative checks but deliberately retains unconditional incomplete reporting. A clean local base therefore cannot yet receive a successful assessment. Empty diagnostics are not evidence of coverage.

## What changes

- Derive FAK and applicable native OKF capability completion from affirmative evidence and specific unresolved prerequisites, including bounded reverse reconciliation.
- Evaluate the existing conformance, completeness and policy contract once for terminal, JSON and process exit. Exercise conformant, nonconformant and undetermined outcomes end to end.
- Verify the remaining MVP coverage and portability obligations from the [03B handoff](../archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/deferred-03b.md); update implementation guidance and report examples during implementation.

## Capabilities

### Modified capabilities

- `assessment-reporting`: replace the conservative slice-wide limitation with evidence-derived completion and preserve policy and reporting semantics.
- `managed-source-integrity`: specify completion evidence for bounded reverse reconciliation.

## Boundaries and impact

This is a planning change only; production work requires founder approval. It follows the approved [03A closure](../archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/closure.md), [design](../archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/design.md) and [coverage inventory](../archive/2026-12-31-increment-03-normative-coverage-and-assessment-completion/coverage.md). Preserve CLI-D030 and CLI-D033–037, the report schema, pinned contracts, suppression, read-only local scope, resource budgets and independent findings. Opaque passage selections remain disclosed without blocking completion by themselves. Accepted timestamp occurrence uncertainty remains; no calendar verification, lint, external/transitive assessment, unrelated refactoring, new dependency or abstraction without demonstrated necessity is proposed. Whole-bundle validation and other-base inquiry remain deferred.

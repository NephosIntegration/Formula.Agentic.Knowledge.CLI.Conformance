---
type: Plan
title: fak-conform foundation change
description: Review the engineering foundation and first invocation-to-result assessment slice.
x-fak-source-id: foundation-change-source.94ef96ff-7ea8-489a-b6ad-9dcb4d34defc
tags:
- mvp
- planning
---

# Establish the fak-conform foundation

**Status** • Founder-authorized foundation implementation in [CLI PR #5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/5). The founder approved synchronization and archival. The [maintained specs](../../../specs/) define the implemented behavior.

## Why

The accepted architecture and immutable specification baseline give the CLI enough direction to build its first executable path. A deliberately incomplete assessment can prove the path from operator intent to evidence, diagnostics and process exit before broader discovery and rule coverage are added.

## What Changes

- Propose increments 1 and 2 of the [seven-increment implementation plan](../../../../docs/planning/implementation-proposal.md#reviewable-increments) as one reviewable change. Establish locked npm packaging, a TypeScript build, built-executable tests, local specification assets and three-platform CI.
- Exercise the approved single-operation invocation, exact-root selection and portable bounded read of `knowledge.md`. An operator-selected directory alias can establish the root. The exact manifest may resolve to a regular file directly in that directory. Recognize the version and assess the projected record with the pinned FAK schema.
- Report reliable findings, effective policy when established and remaining required work in terminal output and versioned JSON. A passing manifest leaves whole-base FAK and applicable OKF work unconfirmed.
- Propose a limited base-policy path for the occurrences in this slice. Defer catalog policies, traversal, membership, reconciliation, orphan and nested-base analysis, full native OKF assessment, lint, verbose progress, generated diagnostic knowledge and release. Remote retrieval, registry federation, automated remediation, dynamic contract adoption, services, plugins, MCP, websites and agentic curation are outside the change.

## Capabilities

### New Capabilities

- [cli-invocation](specs/cli-invocation/spec.md) — operator intent, selection of one local base, and effective configuration for the first slice.
- [manifest-assessment](specs/manifest-assessment/spec.md) — bounded manifest inspection, version recognition and local structural assessment.
- [assessment-reporting](specs/assessment-reporting/spec.md) — occurrence reporting, coverage limitations and process exit.

### Modified Capabilities

None. This is the first change in the CLI OpenSpec project.

## Impact

The PR establishes the OpenSpec workflow and links the change into the project catalog. The private foundation package follows the [design](design.md) and [tasks](tasks.md). The [CLI requirements](../../../../docs/requirements/requirements.md), [decision register](../../../../docs/decisions/decision-register.md), [architecture](../../../../docs/architecture/architecture.md) and [assessment matrix](../../../../docs/requirements/assessment-matrix.md) remain the project context. The [approved baseline](../../../../docs/planning/implementation-proposal.md#supported-specification-baseline) supplies the normative FAK contract and its pinned OKF dependency. The project's own knowledge-contract pin stays independently identified.

---
type: Engineering Standard
title: Versioning and compatibility direction
description: Distinguish tool releases, FAK and OKF revisions, independent report contracts and source
  identity.
x-fak-source-id: versioning-source.22315485-0e22-459f-9613-9e70c64e58aa
tags:
- versioning
- diagnostics
- engineering
---

# Versioning and compatibility direction

**Approved direction:** CLI-D022. The details below that go beyond the approved direction are proposed policy for review; no initial release number is selected.

| Version or identity | Responsibility |
|---|---|
| Tool version | Version of fak-conform implementation and distribution. |
| FAK contract version | Declared by the assessed manifest; governs applicable rules and version-specific companion schemas. Unsupported well-formed version is an assessment limitation, not automatically a violation. |
| Immutable FAK source revision | Identifies the exact prose, schemas and examples within an unreleased draft version. The [implementation baseline](../planning/implementation-proposal.md#supported-specification-baseline) records the approved PR #18 merge pin separately from the PR #19 OpenSpec adoption evidence. |
| Pinned OKF revision | Representation contract inherited from the supported FAK revision. Current FAK draft pins OKF v0.3 at dfef2d1572aba0f9a1b7d305f6cf02836b62cce1. |
| Report contract version | Independent SemVer version of the machine-readable report/schema; publish schema with tooling. |
| Knowledge unit/source identity | Stable identity through ordinary maintenance and relocation, not a release number. |

## Proposed bump policy

- A tool-only fix changes the tool release, not automatically the report contract.
- Backward-compatible report additions do not require a major version bump. Clarifications that leave compatible output unchanged may be patches; additive compatible fields may be minor. Removing/renaming required properties, changing a meaning/type or changing existing required consumer behavior is breaking; assess major compatibility impact and explicitly document it. Confirm pre-1.0 policy before first release.
- Adding support for a new FAK contract need not change report contract if the report interface is unchanged. Unsupported contracts must be explicit; do not infer a version or apply a wrong schema. Missing manifest/version must not fabricate contractVersion.
- Keep version-specific rule provenance and schemas; do not implement multi-version report negotiation until warranted. Release process, initial versions, supported Node/OS matrix and support policy remain implementation/release decisions.

The [FAK release index](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/specification/README.md) and [D028](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/0962e6bb4262ec9ab33f74cfdd971e1fc821ec92/docs/decisions/d028-fak-specification-and-versioning.md) define upstream designation. The CLI's approved target is an unreleased draft. Select later immutable revisions through reviewed development changes and use local version-matched assets at runtime.

## Why

Issue #6 extends the manifest-only foundation merged in PR #5. The CLI needs evidence about the selected catalog and its managed sources before it can distinguish a broken source relationship, an orphan and an assessment that could not settle either question. [Issue #6](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/issues/6) · [Foundation PR #5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/5)

## What Changes

- Resolve the declaring manifest's catalog directory, inventory eligible entries, and assess local catalog structure and relationships within established selected-base boundaries.
- Compare forward managed-source identities on eligible local routes. Admit reverse candidates only from affirmative FAK managed-source frontmatter and reconcile sources whose ownership is established with qualifying designations by actual destination and identity. Use a bounded, candidate-specific inquiry into other independently identifiable local bases when needed to settle ownership.
- Carry evidence gaps through the existing reporting pipeline and preserve independent violations. Keep required work outside this increment visible.
- Review the two slices together. Verify catalog discovery, membership and forward integrity first. Add reverse reconciliation after the ownership and eligibility gates in the design are resolved. Each slice has its own end-to-end acceptance criteria and can be authorized separately.

## Capabilities

### New Capabilities

- `catalog-assessment`: Manifest-relative catalog discovery, selected-base boundaries, entry participation, and locally determinable catalog relationships.
- `managed-source-integrity`: Forward assessment of designated managed sources and proof-based reverse reconciliation of owned sources.

### Modified Capabilities

- `assessment-reporting`: Report established results and dependent gaps from the new checks, including when unrelated required work still prevents a complete base report.
- `manifest-assessment`: Clarify that the bounded metadata check itself needs only manifest evidence as the invocation expands to catalog and sources.

## Impact

The proposal applies the approved, unreleased FAK `0.1.0-draft.1` at `0962e6bb4262ec9ab33f74cfdd971e1fc821ec92` and inherited OKF v0.3 at `dfef2d1572aba0f9a1b7d305f6cf02836b62cce1`. The deltas describe proposed CLI behavior for those rules. See the design for authority, unresolved evidence criteria and places where founder approval is needed. [Approved implementation baseline](../../../docs/planning/implementation-proposal.md#supported-specification-baseline)

Implementation would extend the existing Node filesystem, bounded YAML and local schema checks and the diagnostic, policy and report pipeline. It would exercise clean installed binaries against synthetic fixtures on Linux, Windows and macOS. The increment covers applicable representation checks identified for these artifacts and leaves outstanding native OKF work explicit. External dependency retrieval, other-base validation, standalone OKF bundle assessment, lint expansion and release remain outside this increment.

Founder review and explicit authorization are required before implementation. This draft contains planning artifacts only.

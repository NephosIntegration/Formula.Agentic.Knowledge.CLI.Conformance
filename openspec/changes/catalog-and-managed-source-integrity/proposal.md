## Why

Issue #6 covers forward managed-source checks and reverse reconciliation. Catalog discovery, selected-base membership and forward integrity are complete in [Increment 02A](../archive/2026-12-30-implement-increment-02a-catalog-forward-integrity/proposal.md). The remaining Slice B work addresses candidate ownership and orphan evidence. [Issue #6](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/issues/6)

## What Changes

- Admit reverse candidates only from affirmative FAK managed-source frontmatter. Reconcile established owned sources with qualifying designations by actual destination and identity.
- Use a bounded, candidate-specific inquiry into other independently identifiable local bases when needed to settle ownership.
- Preserve incomplete-evidence outcomes and selected-base reporting scope.

## Capabilities

### Modified Capabilities

- `managed-source-integrity`: Add candidate ownership and proof-based reverse reconciliation.
- `assessment-reporting`: Report the effect of limited ownership inquiries on the selected candidate.

## Impact

Slice B retains its separate founder approval gate. Reuse the maintained Slice A capabilities and the [approved implementation baseline](../../../docs/planning/implementation-proposal.md#supported-specification-baseline). The [design](design.md) records the ownership, eligibility and evidence questions for review.

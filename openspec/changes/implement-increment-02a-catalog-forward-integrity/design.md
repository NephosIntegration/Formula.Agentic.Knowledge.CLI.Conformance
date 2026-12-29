## Context

The [approved planning baseline](../catalog-and-managed-source-integrity/design.md) establishes the Slice A and Slice B boundary and evidence model. This change implements only the Slice A requirements with their inherited scenario IDs. [Decision register](../../../docs/decisions/decision-register.md) · [Authority and upstream pins](../../../docs/planning/implementation-proposal.md#supported-specification-baseline)

## Goals / Non-Goals

Resolve and assess the declared catalog and its local managed-source designations using the foundation pipeline. Defer reverse discovery, orphan classification, other-base designation inquiry, native OKF rules beyond the inspected document evidence, selector interpretation, and transitive retrieval.

## Decisions

Use exact directory evidence before resolving local path components. Resolve link components in order and verify scope before each access. Track active descent destinations and assess repeated canonical destinations once. Keep work ceilings in the existing limits module. Increment 02A uses 250,000 collection observation steps, 4,096 frontmatter probes, 64 path components or descent levels and 32 link hops, in addition to the existing per-file YAML and directory limits. This bounds wide, deep and alias-heavy trees through configurable-in-code defaults without introducing an operator setting or a new report field. An observed read or enumeration change prevents an absence claim. CLI-D036 relies on ordinary filesystem access, with isolation and snapshot consistency supplied by the operator.

Use the repository's exact conventional manifest route as a bounded nested boundary probe. This is a CLI evidence choice under CLI-D007. The FAK contract does not require that filename or make absence of that conventional entry proof that every possible base declaration was inspected. A reliable FAK declaration, valid distinct base identity and independently supportable local manifest location establish a child boundary. A reliably unmarked document supplies no boundary. An unavailable or ambiguous probe limits the selected assessment. Keep boundary probes separate from child conformance and from the selected catalog’s diagnostics.

Use the verified local manifest, catalog-entry and managed-source schemas. Preserve reliable identity and role facts for independent checks when unrelated structure is invalid. Distinguish catalog proof of absence from unavailable evidence, and forward destination availability from identity and representation violations. Forward and reference continuity checks compare identity components, with strict once-only decoding for encoded addresses. An eligible local reference can satisfy an advertised ID independently of target retrieval.

## Risks / Trade-offs

A partially inspected catalog can disprove neither every unobserved designation nor every undiscovered boundary. Invoke on a stable local tree and consult reported limitations. Cases requiring an unsupported locator interpretation remain unconfirmed. Slice B and broader OKF assessment keep whole-base conformance incomplete.

## Open Questions

Slice B retains its founder approval gate in the planning baseline. This implementation does not settle its positive ownership evidence or alternate-base inquiry limits.

## Implementation traceability

| Scenarios | Source and verification |
|---|---|
| CAT-001–004 | `src/local-input.ts` resolves components in order and streams exact directory entries. `test/cli.test.mjs` exercises layout, spelling, exclusions, junctions or links, cycles, denied access and traversal limits. |
| CAT-005–007 and MSI-004 | `src/catalog-assessment.ts` probes relevant nested boundaries and withholds child reads and diagnostics. Fixtures cover a distinct but otherwise invalid child manifest, ambiguity, a reliably unmarked file and a declared route inside the independent subtree. |
| CAT-008–010 | `src/contract.ts` verifies the pinned schemas, `src/identity.ts` separates literal IDs from typed address decoding and collection assessment keeps independent occurrences. Tests include collisions, invalid grammar and UTF-8, and eligibility with incomplete inventory. |
| CAT-011, MSI-001–003 and RPT-001–002 | `src/catalog-assessment.ts` checks actual destinations and the source marker. `test/cli.test.mjs` checks forward identities and partial outcomes. `test-support/installed.mjs` verifies from a clean installation, including a destination-specific mismatch, asset damage, read-only tree and offline runtime. |

The implemented OKF evidence covers UTF-8, exact frontmatter delimiters, safe YAML and applicable artifact type and concept filename rules from the pinned OKF §§3–4, as imposed by FAK §§2–3. Additional OKF field families and bundle-level assessment remain outside the implemented checks. Provider-specific locator interpretation and selectors remain unconfirmed. Nested manifests discovered by the exact conventional route are used only for boundary evidence.

## Verification evidence

Hosted verification on implementation commit `6618c5c` exercised the executable and a clean tarball install on Linux and Windows. Both used npm 11.12.1. [Workflow run](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/52636660587)

| Platform | Result |
|---|---|
| Linux x64, Node 24.15.0 and 24.22.3 | 25 passed, no skips. Real mode-bit denial verified for the root manifest, an eligible catalog entry and a nested boundary marker. Installed package passed at both versions. |
| Windows x64, Node 24.15.0 | 22 passed, three permission fixture skips, installed package passed. The runner retained read access after the ACL changes, leaving real Windows denial unverified. Case, file alias and directory junction fixtures ran. |

The concurrent-edit tests make a deterministic edit inside a real read callback. They demonstrate rejection of observed changes. Strict OpenSpec 2.4.2 validation, schema-byte comparison to the approved pin, scenario ID checks and Git whitespace checks passed. Reverse integrity, provider-native and cross-base resolution, selector interpretation and remaining OKF coverage stay outside the verified behavior.

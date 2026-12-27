---
type: Architecture
title: Logical architecture and C4 views
description: Understand the single deployable CLI, assessment lifecycle, responsibility boundaries, fact-driven
  rules and safety constraints.
x-fak-source-id: architecture-source.57ad815e-a24f-4bf4-a997-4a765a414797
tags:
- architecture
- validation
- security
- c4
---

# Logical architecture

Status: founder-approved direction (CLI-D023–037). The diagrams describe logical responsibilities. [CLI-D037](../decisions/decision-register.md#cli-d037--native-okf-validation-integration) selects native TypeScript for OKF integration. The broader production stack remains open.

## System context

![C4 system context](diagrams/context.png)

[Editable DOT](diagrams/context.dot). Human maintainers, CI and independent agents invoke the same CLI. It reads the explicitly authorized local base and version-matched contract assets; emits final terminal/JSON report, optional pre-policy stderr trace and process exit. No network retrieval or target mutation. The [FAK specification](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md) is a separate technology-independent authority; no runtime coupling to the spec repository.

## Containers

![C4 container](diagrams/container.png)

[Editable DOT](diagrams/container.dot). One deployable CLI application. Local base and versioned contract assets are data dependencies, not services; the output and exit interface is explicit. No required database, persistent cache, shared service, dispatcher, plugin system or public SDK. The Node/npm direction is research; packaging details remain open.

## Components

![C4 component](diagrams/component.png)

[Editable DOT](diagrams/component.dot). Logical boundaries:

| Responsibility | Role |
|---|---|
| CLI adapter | Parse args, help/version, exact target selection and streams; map evaluated outcome to exit. |
| Assessment orchestration | Establish authorized scope, select supported contract, organize discovery/analysis, manage invocation lifetime, coordinate bounded failure containment. |
| Discovery and resolution | Identify candidates in the selected base's permitted scope. Gather only needed evidence to distinguish its membership from established independent subtrees. Reconcile owned sources against eligible designations under proposed §5.5. Apply CLI-D036 restrictions before resolving or opening paths. |
| Artifact access and parsing | Read only authorized supported content parts as needed; decode UTF-8 Markdown and YAML 1.2 Core safely; retain source positions where available; project JSON-compatible logical data and apply matching schema. Reject unsafe construction, duplicate keys, invalid keys, cycles/nonfinite values, unsupported tags; enforce bounds. |
| Unified rule analysis | Evaluate applicable normative FAK and native pinned OKF rules over shared parsed YAML facts. Evaluate eligible advisory lint separately and keep policy downstream. |
| Diagnostic collection / definition registry | Capture minimal raw occurrences; authoritative stable code metadata and future generated catalog source. |
| Policy and summary | Apply operator/embedded policy to occurrences, derive suppression, normative result/completeness, aggregates, policyPassed and exit. |
| Renderers / observer | Share evaluated final report, preserve stdout and stderr separation; no reassessment or policy mutation. |

## Assessment lifecycle

```mermaid
flowchart TD
    A["Invoke / select exact root"] --> B["Establish scope and contract"]
    B --> C["Discover and index reliable facts"]
    C --> D["Unified normative assessment"]
    D --> ELint requested and eligible?
    E -->|Yes| F["Advisory rules"]
    E -->|No| G["Evaluate policy and outcome"]
    F --> G
    G --> H["Final report + exit"]
```

This is a logical ordering, not a mandate for multiple complete passes or eager loading. Continue independent work from partial discovery only where reliable. Optional verbose DETECTED observation is pre-policy; the final report is canonical. Avoid a generalized dependency DAG, deep recovery machinery and speculative counts.

## Rule and state model

A rule conceptually establishes applicability, checks required reliable facts, performs assessment and returns outcome; a rule may emit zero or multiple occurrences/codes. Unknown applicability is unconfirmed when required; NOT_APPLICABLE is positively known. PASSED, FAILED, UNCONFIRMED and NOT_APPLICABLE are conceptual outcomes, not mandated public rule records. Prefer fact-based guards; simple dependencies/fallbacks are acceptable if reliable. Preserve normative eligibility for lint regardless of suppression. If whole-base gating is the simpler MVP path, record it.

Invocation state distinguishes scope, descriptors/inventory, reliable facts, inspection state, rule outcomes and raw diagnostics. Access through narrow capabilities, not a universal god object; no persistent cache. Established absence differs from inability to inspect. Retain only what is required for correctness and completeness. Shared source facts reused where practical; catalog relationships assessed separately.

Under the [provisional upstream refinement](../planning/implementation-proposal.md#supported-specification-baseline-to-review), carry boundary, designation and inspection evidence separately. The CLI uses boundary evidence to avoid misattribution. It may inspect a relevant declaration, then stop at a verified independent subtree without checking child conformance or reporting child-internal findings. Keep forward dependencies separately scoped. Preserve reliable independent observations when a boundary or candidate remains unconfirmed. A matching designation can complete one reverse check even if the catalog remains incomplete overall.

## Assessment layers and authority

Interpret the applicable FAK draft: native OKF representation, YAML safety and projection, matching JSON Schema, internal referential integrity and scope. Facts such as managed identity mismatch can be normative; semantic adequacy, source authenticity, truth, trust and authorization are not conformance. Report unsupported versions and unconfirmed checks without inventing violations. FAK owns discovery, authorization and assessment scope. Native TypeScript OKF checks consume invocation-scoped YAML facts from the bounded artifact parser together with applicable FAK checks. Keep the pinned Python validator outside the production CLI and its assessment pipeline. Its sole use is optional development-only differential testing against controlled synthetic fixtures. MVP includes the OKF requirements imposed by FAK and defers standalone OKF bundle validation. Rule inventories must cite the pinned specifications and be supported by regression fixtures, bounded parsing and cross-platform verification. [CLI-D037](../decisions/decision-register.md#cli-d037--native-okf-validation-integration)

## Safety and operational constraints

Strict read-only; no repairs, formatting or in-base cache. Verify containment before reading, reject all symlinks and do not traverse directory junctions, bound parsing/loading/counts, avoid cycles, respect process permissions, detect concurrent modification where practical rather than claiming an atomic snapshot. Ignore arbitrary binary assets; inspect reliably recognized Markdown only as relevant candidates. Translate recognized loader/parser exceptions to safe useful diagnostics. Unexpected errors or incomplete required checks cannot masquerade as success. Stop if further assessment would be unreliable; show partial reliable findings where practical.

Exact bounds and cross-platform behavior must be tested. No speculative recovery, public SDK, microservices, package factoring or mandate to retain per-check execution logs.

Read [decision register](../decisions/decision-register.md), [CLI contract direction](../requirements/cli-contract.md), [requirements](../requirements/requirements.md) and [edge cases](../requirements/edge-cases.md).

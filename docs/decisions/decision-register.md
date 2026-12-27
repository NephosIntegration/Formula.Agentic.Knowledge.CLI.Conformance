---
type: Architecture Decision
title: CLI architectural decision register
description: Current CLI-D001–037 direction, status, rationale, consequences and unresolved issues.
x-fak-source-id: decision-register-source.4de121e7-d74e-49a3-8153-e805cb47cfb7
tags:
- architecture
- governance
- decisions
---

# CLI architecture decision register

**Baseline for maintainer review.** Individual status statements reflect recorded founder directions, not the review status of this migration. CLI-D037 explicitly approves the OKF integration direction. Other technology selections and production implementation require separate approval. FAK upstream decisions use D identifiers; this project uses CLI-D identifiers. Historical proposals are superseded only where explicitly indicated.

## Reading guide

The earlier working decision page opened with an obsolete blanket proposed statement. Individual approvals govern their stated scope. CLI-D002 and CLI-D004 retain their proposal history. CLI-D007 tracks upstream issue #13 and CLI-D001 records the approved product direction. The [upstream draft PR](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/pull/18) proposes the membership contract and D029 reconciliation. CLI-D013 and CLI-D015 distinguish decided structure and policy from provisional taxonomy.

| ID | Topic | Status |
|---|---|---|
| [CLI-D001](#cli-d001--product-identity-and-repository-boundary) | Product identity and repository boundary | Founder-approved; upstream reconciliation pending |
| [CLI-D002](#cli-d002--reusable-capabilities) | Reusable capabilities | Direction incorporated by CLI-D023; original proposal not separately approved |
| [CLI-D003](#cli-d003--conformance-versus-additive-lint) | Conformance versus additive lint | Founder-approved; implementation gating choice pending |
| [CLI-D004](#cli-d004--local-first-read-only) | Local-first read-only | Direction confirmed by CLI-D006 and CLI-D035–036; original proposal not separately approved |
| [CLI-D005](#cli-d005--knowledge-base-target-selection) | Knowledge base target selection | Founder-directed |
| [CLI-D006](#cli-d006--assessment-boundary) | Assessment boundary | Founder-approved |
| [CLI-D007](#cli-d007--reverse-managed-source-integrity-and-nested-ownership) | Reverse managed-source integrity and nested ownership | Founder intent and dependent proposal pending upstream review |
| [CLI-D008](#cli-d008--comprehensive-but-bounded-validation) | Comprehensive but bounded validation | Founder-approved |
| [CLI-D009](#cli-d009--lint-finding-suppression-and-configuration-sources) | Lint finding suppression and configuration sources | Founder-approved direction; exact external schema pending |
| [CLI-D010](#cli-d010--normative-diagnostic-suppression) | Normative diagnostic suppression | Founder-approved |
| [CLI-D011](#cli-d011--advisory-warning-policy) | Advisory warning policy | Founder-approved |
| [CLI-D012](#cli-d012--exit-codes) | Exit codes | Founder-approved |
| [CLI-D013](#cli-d013--structured-diagnostic-identity) | Structured diagnostic identity | Founder-approved structure; category inventory provisional |
| [CLI-D014](#cli-d014--fak-dogfooding-and-diagnostic-knowledge) | FAK dogfooding and diagnostic knowledge | Founder-approved |
| [CLI-D015](#cli-d015--diagnostic-severity-and-suppression-eligibility) | Diagnostic severity and suppression eligibility | Founder-approved policy; exact severity/category inventory open |
| [CLI-D016](#cli-d016--unknown-suppression-identifiers) | Unknown suppression identifiers | Founder-approved |
| [CLI-D017](#cli-d017--diagnostic-occurrence-model) | Diagnostic occurrence model | Founder-approved; refined by CLI-D030 |
| [CLI-D018](#cli-d018--terminal-and-json-report-visibility) | Terminal and JSON report visibility | Founder-approved |
| [CLI-D019](#cli-d019--assessment-summary-semantics-and-typing) | Assessment summary semantics and typing | Founder-approved; refined by CLI-D025 |
| [CLI-D020](#cli-d020--diagnostic-aggregation) | Diagnostic aggregation | Founder-approved |
| [CLI-D021](#cli-d021--verbose-streaming) | Verbose streaming | Founder-approved |
| [CLI-D022](#cli-d022--independent-json-report-contract-versioning) | Independent JSON report contract versioning | Founder-approved direction |
| [CLI-D023](#cli-d023--logical-architecture-and-engineering-conventions) | Logical architecture and engineering conventions | Founder-directed |
| [CLI-D024](#cli-d024--demand-driven-artifact-loading-and-conceptual-outcomes) | Demand-driven artifact loading and conceptual outcomes | Founder-approved direction |
| [CLI-D025](#cli-d025--requested-assessment-completeness) | Requested assessment completeness | Founder-approved |
| [CLI-D026](#cli-d026--artifact-level-reporting-suppression-not-configurable-skipping) | Artifact-level reporting suppression, not configurable skipping | Founder-approved direction; refined by CLI-D029 |
| [CLI-D027](#cli-d027--operator-controlled-policy-override) | Operator-controlled policy override | Founder-approved |
| [CLI-D028](#cli-d028--single-operation-command-interface) | Single-operation command interface | Founder-approved |
| [CLI-D029](#cli-d029--catalog-centric-assessment-governance) | Catalog-centric assessment governance | Founder-approved |
| [CLI-D030](#cli-d030--generic-diagnostic-context-and-relationship-attribution) | Generic diagnostic context and relationship attribution | Founder-approved |
| [CLI-D031](#cli-d031--discovery-first-staged-assessment) | Discovery-first staged assessment | Founder-approved direction; membership algorithm open |
| [CLI-D032](#cli-d032--invocation-scoped-assessment-state) | Invocation-scoped assessment state | Founder-approved |
| [CLI-D033](#cli-d033--fact-driven-rules-and-explicit-outcomes) | Fact-driven rules and explicit outcomes | Founder-approved |
| [CLI-D034](#cli-d034--minimal-assessment-accounting) | Minimal assessment accounting | Founder-approved |
| [CLI-D035](#cli-d035--bounded-failure-containment-and-recovery) | Bounded failure containment and recovery | Founder-approved |
| [CLI-D036](#cli-d036--bounded-read-only-filesystem-assessment) | Bounded read-only filesystem assessment | Founder-approved |
| [CLI-D037](#cli-d037--native-okf-validation-integration) | Native OKF Validation Integration | Founder-approved |

## CLI-D001 — Product identity and repository boundary

**Status:** Founder-approved; upstream reconciliation pending.

**Decision / direction:** Conformance is an independently operable, standalone first tool. Repository: Formula.Agentic.Knowledge.CLI.Conformance; executable: `fak-conform`. Logical family Formula.Agentic.Knowledge.CLI.*; sibling executables may use fak-<capability>. Reserve fak conceptually for a possible unified entry point only if justified. No mandatory parent, dispatcher, SDK or sibling runtime. CLI-D028 supersedes the original validate/lint subcommand selection. Founder reconfirmed separate repository after the POC; it has been established. Package registry name and availability are not settled.

**Context, alternatives, rationale and consequences:** Alternatives: a growing single CLI, dedicated same-repository validator, broad tools repository, or independent tools with optional future unified entry point. Founder chose the last topology on 2026-12-24. Independent release and adoption reduce coupling; cross-repository compatibility, release coordination and governance become explicit costs. Upstream FAK D029 still describes tools/validator/ and must be formally revised or superseded by its maintainers; no change to upstream authority is implied.

**Trace:** FAK issue #10; FAK D029; CLI-D028; charter.

## CLI-D002 — Reusable capabilities

**Status:** Direction incorporated by CLI-D023; original proposal not separately approved.

**Decision / direction:** Keep CLI interaction distinct from reusable internal assessment capabilities inside one deployable application. Use internal libraries or functions where maintainability warrants; no separate public packages, services, plugin framework or MCP investment for MVP.

**Context, alternatives, rationale and consequences:** Alternatives: tightly coupled CLI, cohesive internal core, public packages or service. Internal reuse enables testing and potential future integration without prebuilding a distribution surface. Language and concrete interfaces remain fit decisions.

**Trace:** PEP; CLI-D023, CLI-D031–033.

## CLI-D003 — Conformance versus additive lint

**Status:** Founder-approved; implementation gating choice pending.

**Decision / direction:** Normative validation always runs. Optional --lint adds advisory quality/usage checks; advisories do not become normative requirements unless adopted by the applicable upstream contract version. Prefer artifact-level linting only after applicable required normative checks and dependencies succeed; simpler whole-base successful-validation gating is explicitly permitted for MVP if materially simpler. Suppressed normative violations still disqualify affected artifacts; required incomplete assessment also blocks eligibility. Disclose skipped lint scope. Do not run advisory checks on artifacts without the necessary validation guarantees.

**Context, alternatives, rationale and consequences:** Alternatives: undifferentiated findings, separate tools, or unified analysis with separate result domains. Unified analysis avoids duplicate parsing/work; gating avoids misleading advice. Artifact-level gating improves useful feedback but must not induce speculative recovery. Whole-base gating may reduce coverage. Document suppression caveats.

**Trace:** FAK D023/D030; CLI-D008/D010/D025/D028/D033.

## CLI-D004 — Local-first read-only

**Status:** Direction confirmed by CLI-D006 and CLI-D035–036; original proposal not separately approved.

**Decision / direction:** Assess explicitly selected local scope, respecting process permissions. No hosted service, remote federation, implicit external retrieval, content execution, or modification. Cross-platform Windows/macOS/Linux expected, but not yet established.

**Context, alternatives, rationale and consequences:** Local-first reduces adoption and security complexity. A remote resolver or write-capable authoring tool would require separate scope, permission and design. Incomplete assessment must be disclosed.

**Trace:** FAK D023/D026; issues #5/#10; CLI-D006, CLI-D035–036.

## CLI-D005 — Knowledge base target selection

**Status:** Founder-directed.

**Decision / direction:** Select exactly the current directory, or the explicit --base-path directory. Require the expected manifest at that root. No ancestor/descendant search for a base or implicit multi-base invocation. Missing target manifest is exit 2 per CLI-D012. Relative option interpretation and detailed path diagnostics to finalize during implementation.

**Context, alternatives, rationale and consequences:** Alternatives: explicit every time, Git-like ancestor search, recursive base search. Exact-root selection preserves deliberate scope, reproducible CI and simple UX; callers in a subdirectory need an explicit root.

**Trace:** CLI-D006/D012/D028; UC-001.

## CLI-D006 — Assessment boundary

**Status:** Founder-approved.

**Decision / direction:** Assess applicable FAK/OKF artifacts and relationships of the selected base, including manifest/catalog, managed sources, advertised metadata vocabulary and internal integrity as applicable. Validate local declarations referring externally but do not retrieve or assess external targets or transitively assess other bases. Do not infer that every file is a FAK artifact.

**Context, alternatives, rationale and consequences:** External resolution and transitive validation rejected for initial scope. Intentional out-of-scope retrieval is not inherently incomplete local assessment. Exact membership and discovery gaps remain subject to the contract and CLI-D007.

**Trace:** FAK SPEC §§2, 3, 5–6; CLI-D007/D012/D031/D036.

## CLI-D007 — Reverse managed-source integrity and nested ownership

**Status.** Founder intent recorded. The dependent proposal below applies only to the provisional upstream snapshot pending review and repinning.

**Dependent proposal.** Proposed FAK §5.5 establishes the reverse obligation and the evidence needed to claim an orphan. The CLI separately assesses one selected base. It uses bounded, demand-driven evidence to recognize independent subtrees for attribution, including a relevant identifiable manifest or independently established declaration. It excludes a confirmed independent subtree from selected-base discovery, reconciliation and diagnostics without validating that base or requiring child conformance. An unresolved boundary establishes neither parent ownership nor verified exclusion. Keep authorized explicit forward dependencies separate. Compare each established owned source by destination and identity against eligible canonical managed designations. CLI-D031 governs scheduling and CLI-D036 governs access and indirection. Staging is an authoring choice and creates no exemption or CLI exclusion mechanism. [Boundary cases](../requirements/requirements.md#reverse-integrity-and-nested-bases-cli-d007-upstream-13) · [Provisional baseline and adoption gates](../planning/implementation-proposal.md#supported-specification-baseline-to-review).

**Original direction and rationale.** The paragraphs below record the discovery state before the upstream proposal.

**Decision / direction:** Founder intends an in-scope OKF document with x-fak-source-id but no designating managed catalog relationship to be detected, preferably as a normative violation. Draft SPEC defines forward managed ID matching and marked catalog enumeration, not an explicit reverse obligation. Do not invent a normative orphan rule; potential advisory detection only when evidence and ownership are sufficient. Ordinary uncataloged Markdown/assets are permitted. Multiple units may designate one source. Flat, separated and deep catalog layouts remain valid subject to contract.

**Context, alternatives, rationale and consequences:** Nested manifests, overlapping catalog roots, shared sources, malformed manifests, example/staging exclusions, physical nearest-manifest ownership, recursive counts and negative membership evidence remain unresolved. Founder favors respecting nested boundaries and demand-driven reconciliation, not full nested validation. Candidate: inspect only authorized declarations needed for an actual unmatched candidate; positive membership may permit early termination, but absence requires complete relevant inspection. Neither algorithm nor count obligation is approved. Do not silently impose directory-derived membership. Issue #13 must resolve normative semantics.

**Trace:** FAK SPEC §§3.3, 3.5, 4, 5.1–5.2; FAK issue #13; CLI-D031/D036.

## CLI-D008 — Comprehensive but bounded validation

**Status:** Founder-approved.

**Decision / direction:** Report as many independently assessable findings as reasonably practical. Model prerequisites as reliable facts/artifacts where feasible, not necessarily prior complete success. Block dependent checks lacking prerequisites; continue independent checks when reliable. Permit fatal termination if continued processing is impractical or unreliable. No fabricated cascading findings or exhaustive recovery.

**Context, alternatives, rationale and consequences:** Fail-fast everywhere reduces useful feedback; exhaustive recovery increases complexity. Pragmatic dependency guards preserve reliability and simplicity. Exact rule dependencies, fatal criteria and concrete mechanisms remain implementation decisions.

**Trace:** CLI-D031–036; specification assessment evidence.

## CLI-D009 — Lint finding suppression and configuration sources

**Status:** Founder-approved direction; exact external schema pending.

**Decision / direction:** All applicable built-in lint rules eligible by default, subject to CLI-D003. Suppress reporting of selected known diagnostic codes, not execution. No configuration required. Reuse existing FAK attributes under fak-conform, lint.suppress list. Default embedded manifest/entry policy per CLI-D029; an explicit --config <path> replaces embedded policy entirely, no merge; absence uses built-in defaults. --strict overrides embedded policy per CLI-D027. Validation findings cannot be hidden by lint suppression; explicit validate.suppress per CLI-D010 is separate.

**Context, alternatives, rationale and consequences:** No custom rule/profile infrastructure for MVP. External file format/schema and exact matching details are to be implemented and reviewed; no implicit named config discovery. Keep local policy independent of universal conformance.

**Trace:** CLI-D010/D016/D027/D029.

## CLI-D010 — Normative diagnostic suppression

**Status:** Founder-approved.

**Decision / direction:** Permit explicit validation suppression to facilitate incremental adoption, with prominent caveats and recommendation against permanent suppression. Use suppress terminology uniformly (validate.suppress and lint.suppress); waive terminology is superseded. Suppression never changes actual normative result, applicability, completeness or scope; never suppress an operational failure. JSON retains detected occurrences and their policy status. Local policy may pass a complete nonconformant assessment.

**Context, alternatives, rationale and consequences:** Strict assessment and embedded policy are different modes: CLI-D027 defines default embedded policy and explicit strict mode, superseding early ambiguous strict-default descriptions. Suppression may impair interoperability, not necessarily make interoperability impossible. Known violations still block lint eligibility.

**Trace:** CLI-D003/D009/D012/D015/D018/D027/D029.

## CLI-D011 — Advisory warning policy

**Status:** Founder-approved.

**Decision / direction:** Unsuppressed warnings are advisory by default; --fail-on-warnings opts into a local quality gate over all unsuppressed WARNING occurrences, including COMMON. Suppressed warnings do not fail this gate; severity is unchanged.

**Context, alternatives, rationale and consequences:** Optional CI quality gate without conflating quality and normative conformance. Exit mapping follows CLI-D012; gate independent of --strict or --config.

**Trace:** CLI-D012/D015–016/D027.

## CLI-D012 — Exit codes

**Status:** Founder-approved.

**Decision / direction:** 0: complete assessment satisfies effective policy. 1: complete assessment fails effective policy. 2: invocation or required assessment cannot reliably complete; this takes precedence over findings and cannot be suppressed. Missing manifest, malformed effective configuration, inaccessible required artifact and unexpected internal error are examples of exit 2. All normative violations suppressed may yield 0 but NONCONFORMANT remains explicit. Intentionally unassessed external targets do not themselves force 2.

**Context, alternatives, rationale and consequences:** Use process outcomes predictable for CI rather than numeric diagnostic codes or raw severity counts. Informational --help/--version are not assessment invocations. Exit 2 means do not treat result as complete.

**Trace:** CLI-D019/D025/D027/D028/D035; research: ESLint precedent.

## CLI-D013 — Structured diagnostic identity

**Status:** Founder-approved structure; category inventory provisional.

**Decision / direction:** Stable descriptive codes follow FAK-<TYPE>-<CATEGORY>-<DESCRIPTIVE_IDENTIFIER>, with type VALIDATE, LINT or COMMON and uppercase underscore-separated identifier. Originating capability determines type regardless of --lint. Numeric identifiers superseded. Prefer central diagnostic definition registry, unique full codes and classification lookup (not repeated parsing). One rule can emit several codes or none.

**Context, alternatives, rationale and consequences:** Candidate categories NORMATIVE, ADVISORY and OPERATIONAL; exact category and diagnostic inventory still open. Registry enables aggregation and generated knowledge, not plugins. Example codes other than the intended unknown-suppression advisory are illustrative.

**Trace:** CLI-D014–017/D020/D033.

## CLI-D014 — FAK dogfooding and diagnostic knowledge

**Status:** Founder-approved.

**Decision / direction:** This repository is itself a FAK knowledge base. Generate diagnostic knowledge and catalog records directly from the authoritative diagnostic definition registry once it exists; avoid independent manual definitions. Preserve stable unit/source identities through ordinary edits. No generation or mutation during assessment.

**Context, alternatives, rationale and consequences:** Use deterministic development/build/release generation where justified; generation format, mapping, removal/redirect policy, release timing and MVP sequencing remain open. This seed demonstrates curated project knowledge; it does not invent diagnostic registry entries.

**Trace:** FAK knowledge authoring guidance; CLI-D013/D022/D036; upstream issue #15.

## CLI-D015 — Diagnostic severity and suppression eligibility

**Status:** Founder-approved policy; exact severity/category inventory open.

**Decision / direction:** Severity is independent of local policy: a warning stays WARNING under --fail-on-warnings. Implement only needed levels; ERROR/WARNING are familiar, INFO/DEBUG future possibilities rather than mandatory. Known normative and advisory occurrences may be suppressed under their authorized respective policies; operational failures are nonsuppressible. Attempting to suppress a known nonsuppressible code is a configuration error even if condition does not occur.

**Context, alternatives, rationale and consequences:** Separate severity, category and outcome. Do not promote warnings to errors merely because a gate fails. Exact severity and category definitions and error codes need implementation review.

**Trace:** CLI-D010–013/D016/D019.

## CLI-D016 — Unknown suppression identifiers

**Status:** Founder-approved.

**Decision / direction:** Unsupported, unknown or retired suppression identifiers give a nonblocking suppressible advisory warning; intended code FAK-COMMON-ADVISORY-UNKNOWN_SUPPRESSION_ID. Known code not detected is valid. common.suppress in the same tool namespace supports suppressing this warning. --fail-on-warnings includes unsuppressed COMMON warnings. Explicit config replaces embedded common policy too.

**Context, alternatives, rationale and consequences:** Warn rather than break adoption on newer/retired codes; do not confuse an unknown code with a known nonsuppressible code or malformed effective configuration. Avoid recursive warning-policy evaluation. Treatment of malformed identifier syntax remains to finalize.

**Trace:** CLI-D009/D011–013/D015/D027.

## CLI-D017 — Diagnostic occurrence model

**Status:** Founder-approved; refined by CLI-D030.

**Decision / direction:** Collect minimal occurrence data: code, contextual message, optional location and optional relationship context per CLI-D030. One occurrence per affected location or distinct applicable relationship context. Derive originating type, category and severity from definitions; evaluate suppression downstream. Counts represent observed failures/advisories, not inferred root causes or corrective actions. No relatedLocations or root-cause grouping.

**Context, alternatives, rationale and consequences:** One fix may resolve many occurrences. Separate locations and relationships simplify attribution and policy; may produce repeated messages. Rules emit raw findings independently of policy; application prepares evaluated report and determines exit.

**Trace:** CLI-D018/D020/D030/D033.

## CLI-D018 — Terminal and JSON report visibility

**Status:** Founder-approved.

**Decision / direction:** Use one evaluated summary for terminal and JSON. Default terminal favors concise aggregates and filters individual suppressed findings; JSON includes full details for all detected occurrences including suppressed ones, with derived classification, severity and suppression status. Suppression is policy/presentation, not deletion. Renderers present rather than reassess or recompute policy.

**Context, alternatives, rationale and consequences:** Pipeline consumers can inspect embedded producer suppression. Exact JSON schema and terminal formatting remain implementation design; verbose stream follows CLI-D021.

**Trace:** CLI-D017/D019–022/D027.

## CLI-D019 — Assessment summary semantics and typing

**Status:** Founder-approved; refined by CLI-D025.

**Decision / direction:** Use actual booleans for binary states (complete, policyPassed), meaningful enums for nonbinary conformance, numbers for counts/exitCode. Normative conformance: NONCONFORMANT if any established normative violation, even suppressed or incomplete; CONFORMANT if required normative assessment complete and no violation; UNDETERMINED otherwise. Overall complete is separate and includes requested eligible lint. policyPassed true only for complete assessment satisfying policy; incomplete takes exit 2.

**Context, alternatives, rationale and consequences:** This distinction avoids reporting success from missing information or confusing local policy with normative conformance. A complete nonconformant result may be locally accepted. Exact full report shape belongs to versioned schema.

**Trace:** CLI-D012/D018/D020/D022/D025.

## CLI-D020 — Diagnostic aggregation

**Status:** Founder-approved.

**Decision / direction:** Shared summary aggregates total, byType, byCategory, bySeverity and byCode with detected/suppressed/reported occurrence counts. byCode required in JSON, not default terminal summary. All derived from collected occurrences, not independent bookkeepers. Dimensions reconcile to totals; reported = detected minus suppressed.

**Context, alternatives, rationale and consequences:** Aggregate for CI and actionable feedback; counts are not check coverage or fix counts. Exact ordering/zero-bucket behavior remains open.

**Trace:** CLI-D017–019/D034.

## CLI-D021 — Verbose streaming

**Status:** Founder-approved.

**Decision / direction:** --verbose may stream detected occurrences and progress to stderr as pre-policy DETECTED, including those later suppressed. stdout remains final terminal or JSON report only; verbosity does not change final findings, summary, policy or exit. Exact progress events/format deferred.

**Context, alternatives, rationale and consequences:** Independent observer avoids policy coupling and stdout contamination for machine readers. Early events not otherwise required; maintain simple implementation.

**Trace:** CLI-D018/D020/D028/D031.

## CLI-D022 — Independent JSON report contract versioning

**Status:** Founder-approved direction.

**Decision / direction:** Version JSON report contract using semantic versioning, distinct from tool version and assessed FAK contract version. Publish JSON Schema with tooling. Compatible additions need no major bump; avoid multi-report-version negotiation unless justified. Identify reportVersion, toolVersion and assessed contractVersion concepts without inventing a version on missing/unknown input. Maintain cataloged version policy.

**Context, alternatives, rationale and consequences:** Independent consumers need a predictable interface while implementation and specification evolve. Initial versions, exact compatibility rules, supported contract matrix and release process remain to finalize.

**Trace:** FAK D028; CLI-D018–020; versioning guidance.

## CLI-D023 — Logical architecture and engineering conventions

**Status:** Founder-directed.

**Decision / direction:** One deployable CLI with libraries only where justified. SOLID, cohesive self-contained testable responsibilities, unit tests and ENG-DOC-01 teaching-oriented source documentation. Logical architecture is guidance, not inflexible class/package layout. Unified artifact analysis with classified normative/advisory rules, no duplicate full traversal; share parsed facts and load bounded content as needed. The OKF integration choice is recorded in [CLI-D037](#cli-d037--native-okf-validation-integration).

**Context, alternatives, rationale and consequences:** No microservices, public SDK, separate packages or speculative infrastructure. Choose maintainable implementation; document justified material deviations and consult founder before significant refactor/abandonment per CLI-D033. C4 context/container/component views with DOT+PNG, code diagrams once justified.

**Trace:** FAK D023/D029/D030; ENG-DOC-01; CLI-D002/D031–036.

## CLI-D024 — Demand-driven artifact loading and conceptual outcomes

**Status:** Founder-approved direction.

**Decision / direction:** Discover descriptors/paths and retain reliable facts, then lazily load parts required for assessment. Never require whole-base or whole-body materialization unnecessarily. Conceptual outcomes PASSED, FAILED, UNCONFIRMED, NOT_APPLICABLE; not requested/ineligible lint is outside eligible checks. No fabricated failure for unavailable required information. Outcomes independent from diagnostic severity.

**Context, alternatives, rationale and consequences:** Metadata-only checks avoid unnecessary body read; body-dependent checks load under limits. Exact retention, bounds and consistency checks implementation choices; do not require persisted record for each rule.

**Trace:** CLI-D019/D025/D032–034/D036.

## CLI-D025 — Requested assessment completeness

**Status:** Founder-approved.

**Decision / direction:** Overall completeness covers requested, applicable and eligible validation and lint; an unconfirmed requested eligible check makes overall incomplete, exit 2. Normative conformance independent: normative assessment complete with no violations gives CONFORMANT even if eligible lint cannot complete; known violation establishes NONCONFORMANT regardless. Lint not requested or ineligible under CLI-D003 is not an unconfirmed check; disclose exclusions.

**Context, alternatives, rationale and consequences:** Separates actual coverage from policy and normative result; no check counting required. Out-of-scope external targets do not automatically degrade requested local completeness.

**Trace:** CLI-D019/D024/D034.

## CLI-D026 — Artifact-level reporting suppression, not configurable skipping

**Status:** Founder-approved direction; refined by CLI-D029.

**Decision / direction:** Allow artifact-local suppression through authorized catalog policy, but do not allow configurable rule skipping. Applicable checks still run subject to existing applicability/prerequisites; suppress downstream per occurrence. Do not alter completeness, conformance or eligibility.

**Context, alternatives, rationale and consequences:** Source self-suppression was explored and rejected by CLI-D029. Exact artifact config matching/report provenance remain design details; CLI-D027 policy overrides and CLI-D030 relationship contexts apply. Earlier coverage-count proposal superseded by CLI-D034.

**Trace:** CLI-D027/D029–030/D034.

## CLI-D027 — Operator-controlled policy override

**Status:** Founder-approved.

**Decision / direction:** Default EMBEDDED uses base-wide and catalog-entry local suppressions within authority; --config <path> selects EXPLICIT operator policy replacing all embedded tool policy without merge; --strict selects STRICT ignoring embedded policy/suppressions. --strict and --config mutually exclusive (invocation exit 2). --fail-on-warnings independent. JSON policy.mode enum EMBEDDED/EXPLICIT/STRICT and failOnWarnings boolean. Strict does not exempt normative metadata validity, expand scope or establish trust.

**Context, alternatives, rationale and consequences:** Consumers can independently assess third-party local bases and compare suppressed details with strict runs. Ignore embedded tool policy in strict mode; do not ignore required FAK structure. Exact explicit config schema and relationship matching remain open.

**Trace:** CLI-D009/D010/D012/D016/D029/D030; FAK issue #16.

## CLI-D028 — Single-operation command interface

**Status:** Founder-approved.

**Decision / direction:** `fak-conform [options]` always validates; `--lint` adds advisory analysis. Supported option direction: --base-path <path>, --lint, --strict, --config <path>, --fail-on-warnings, --json, --verbose, --help, --version. JSON invocation metadata lintRequested boolean, not command enum. No validate/lint subcommands, no speculative additional commands. Help/version informational.

**Context, alternatives, rationale and consequences:** Supersedes only historical CLI-D001 command syntax and all older command examples. Unified operation supports simple adoption and unchanged report/exit semantics.

**Trace:** CLI-D001/D003/D005/D012/D027.

## CLI-D029 — Catalog-centric assessment governance

**Status:** Founder-approved.

**Decision / direction:** Knowledge assets can describe themselves but must not dictate acceptance policy of referencing bases. Embedded tool suppression only at manifest and participating catalog entry, not managed-source frontmatter. Entry policy applies to its own findings and source relationship; never propagates to other entries referencing the same source. Base-wide policy can address uncataloged candidates. Operator override unchanged.

**Context, alternatives, rationale and consequences:** Independent governance prevents foreign self-suppression; exceptions may not travel with a source and shared-source attribution may produce distinct occurrences. Source descriptive attributes remain an upstream question, not permission. No normative change to FAK by this choice.

**Trace:** CLI-D026–027/D030; FAK issue #17.

## CLI-D030 — Generic diagnostic context and relationship attribution

**Status:** Founder-approved.

**Decision / direction:** Inspect shared source once where practical, evaluate each applicable catalog relationship separately. Generic optional location and context: ArtifactReference(path, optional artifactType); DiagnosticLocation extends reference with optional line/column. artifactType nested on reference, not root. Omit unavailable classification instead of requiring UNKNOWN. No entity-specific catalogEntry field, relatedLocations or arbitrary details collection for core policy.

**Context, alternatives, rationale and consequences:** When one source problem affects entries A and B, each gets an occurrence with same source location and distinct catalog context; each policy independently evaluated. Entry-local or invocation-level conditions may omit unnecessary context/location. Exact artifactType enum and public report schema deferred.

**Trace:** CLI-D017/D020/D029.

## CLI-D031 — Discovery-first staged assessment

**Status:** Founder-approved direction; membership algorithm open.

**Decision / direction:** Ordered discovery-first workflow: invocation/scope, discovery/index, unified analysis, policy/aggregation, render/exit. Demand-driven loading and explicit prerequisites; partial discovery does not block unrelated reliable checks. Prevent recursion cycles; no automatic external/nested scope expansion. Early feedback neither required nor prohibited. Prefer simple maintainable orchestration, not generalized scheduler.

**Context, alternatives, rationale and consequences:** Declared relationship discovery plus filesystem candidate reconciliation is a candidate; demand-driven additional-base membership check is founder suggestion, not mandatory. Negative orphan conclusions need resolved membership and reliable complete relevant inspection. Integration fixtures encouraged; exact implementation representation flexible.

**Trace:** CLI-D007/D008/D024/D032–036; FAK #13.

## CLI-D032 — Invocation-scoped assessment state

**Status:** Founder-approved.

**Decision / direction:** Isolate scope, inventory, reliable facts, inspection state, outcomes and occurrences per invocation; separate effective policy. Reuse facts and load parts as needed, with narrow component access. Unavailable information is not established absence. No persistent cache or universal mutable god object. Analysis cannot modify policy; renderers do not reassess.

**Context, alternatives, rationale and consequences:** Fresh invocation avoids stale data; shared facts reduce repeated reads. Exact interfaces and memory/cache choices are implementation decisions.

**Trace:** CLI-D024/D031/D033/D034/D036.

## CLI-D033 — Fact-driven rules and explicit outcomes

**Status:** Founder-approved.

**Decision / direction:** Conceptual anatomy: applicability, prerequisites, assessment, result. PASSED/FAILED/UNCONFIRMED/NOT_APPLICABLE; unknown applicability is not false. Prefer fact-based prerequisites, but pragmatic rule dependence/fallback allowed if simpler and reliable. One rule may emit multiple diagnostic codes/occurrences or none. Preserve normative lint eligibility. Simple functions or internal registry as warranted; no plugin or scheduler scope creep.

**Context, alternatives, rationale and consequences:** Document terminology (rule, check execution, outcome, diagnostic code, occurrence, coverage) and implementation deviations. Before significant refactor or abandoning established direction, stop and assess alternatives/fallbacks with founder. Avoid perfection churn. Public rule ID/coverage granularity not selected.

**Trace:** CLI-D008/D024/D031/D032/D034/D035.

## CLI-D034 — Minimal assessment accounting

**Status:** Founder-approved.

**Decision / direction:** Retain facts/outcomes necessary for correctness, prerequisites, eligibility and completeness; no mandatory per-check execution records or considered/passed/not-applicable counters or coverage percentages. Existing CLI-D020 diagnostic aggregates remain as derived occurrence counts. Preserve conformance, completeness, policy and exit semantics.

**Context, alternatives, rationale and consequences:** Supersedes earlier CLI-D026 quantitative check-coverage suggestions, not conceptual outcomes. Add accounting only for demonstrated needs; no extra bookkeeping to achieve theoretical coverage perfection.

**Trace:** CLI-D020/D024/D025/D026/D033.

## CLI-D035 — Bounded failure containment and recovery

**Status:** Founder-approved.

**Decision / direction:** Best-effort, non-exhaustive assessment may terminate or be incomplete; later runs may find more after blockers resolved. Contain narrow failures; continue independent work only when reliable. Recognized parse/load/library failures translate to diagnostics with appropriate fallback code and useful safe exception detail. Unexpected exceptions must never silently succeed. Preserve established partial findings where practical. No speculative recovery or automatic repair.

**Context, alternatives, rationale and consequences:** Avoid blind continuation, invented findings, retry/checkpoint/resume machinery or exhaustive recovery. Distinguish a determinable malformed-artifact violation from unknown checks blocked by it and operational inability to reliably complete. Incomplete exit 2 takes precedence. No knowledge-base/artifact writes.

**Trace:** CLI-D008/D012/D019/D025/D036.

## CLI-D036 — Bounded read-only filesystem assessment

**Status:** Founder-approved.

**Decision / direction:** Only artifacts/content within applicable FAK/OKF scope; no binary or arbitrary attachment evaluation. Markdown may be examined as managed-source candidate subject to reliable text/frontmatter recognition, not arbitrary body assessment. MVP rejects and never follows symbolic links, even internal file links; no directory symlink/junction traversal. Canonical containment, bounded discovery/parsing/loading, cycle protection, process permissions and honest unconfirmed results. No locks/snapshot/privilege escalation; detect concurrent change when practical. No writes, normalization, repairs or in-base caches.

**Context, alternatives, rationale and consequences:** Restrict access before reading; host limitations and races must not be misrepresented as guarantees. Exact file count, size, nesting, alias/time and other limits to establish during implementation. Out-of-scope, unavailable and invalid are distinct. Cross-platform verification pending.

**Trace:** CLI-D004/D006/D007/D024/D031/D035; FAK SPEC §§3, 5–6.

## CLI-D037 — Native OKF Validation Integration

**Status:** Founder-approved. Applies to the OKF integration direction for `fak-conform`.

**Decision / direction:** Implement the normative OKF requirements applicable under each supported FAK contract natively in TypeScript, against the OKF revision pinned by that contract. Reuse the invocation's parsed YAML facts for OKF and FAK checks. FAK owns discovery, authorization and assessment scope. Restrict the pinned upstream Python validator to optional development-only differential testing against controlled synthetic fixtures. Exclude it from production runtime dependencies and from production assessment of user-selected knowledge bases. Standalone OKF bundle validation is deferred beyond MVP. All OKF requirements imposed by FAK remain in MVP scope when applicable.

**Rationale and consequences:** POC-01 compared direct invocation, native checks and narrow adaptation. The upstream script traversed unselected Markdown, used different YAML semantics and returned exit 1 for both a completed report with violations and a run that ended without a report. Staging selected files changed bundle observations. Native checks can use FAK's shared parse and bounded artifact access. [POC-01 evidence](../../research/poc-01-okf/README.md)

**Verification and open questions:** Require a specification-backed rule inventory tied to the FAK and OKF pins, regression fixtures, bounded parsing and cross-platform verification. Derive applicability and expected outcomes from the specifications. Use upstream results as comparative evidence. Preserve unconfirmed outcomes when required checks cannot complete. Rule interpretations, production runtime, libraries, dependency versions, packaging and implementation authorization remain open. [Requirements and scenarios](../requirements/requirements.md#pinned-okf-validation-cli-d037) · [Readiness gates](../planning/roadmap.md#ordered-next-milestones)

**Trace:** CLI-D023, CLI-D031–033, CLI-D035–036. [FAK draft §§2–3, 6](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md#2-versions-and-okf-applicability) · [Pinned OKF v0.3](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md)

## Upstream traceability

- [FAK specification draft](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/specification/versions/0.1.0-draft.1/SPEC.md) — authoritative contract independent of implementation.

- [FAK D023 — layered validation and versioned contracts](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/docs/decisions/d023-layered-validation-and-versioned-contracts.md)

- [FAK D029 — reference tooling boundaries](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/docs/decisions/d029-reference-tooling-and-repository-boundaries.md)

- [FAK D030 — conformance roles and extension boundaries](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/8ed20e78318c80506e621947ecc900f789597483/docs/decisions/d030-conformance-roles-and-extension-boundaries.md)

- [FAK issue #10](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/10) — exploration; [#13](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/13) — reverse integrity; [#14](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/14) — extension configuration; [#15](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/15) — project documentation; [#16](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/16) — independent assessment; [#17](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/issues/17) — governance.

This register preserves the CLI-D001–037 identifiers. New decisions should use a fresh ID when warranted; record supersession and update affected requirements and examples in the same reviewed change.

# Implementation tasks

The founder authorized application in PR #5. Completed boxes indicate verified work within the available scope. Stable requirement links and edge cases are in the [assessment matrix](../../../../docs/requirements/assessment-matrix.md#first-invocation-to-result-slice).

## 1. Confirm review decisions and build the foundation

- [x] 1.1 Reconcile approved behavior and scenarios with the [design](design.md). Confirm runtime/tool versions, npm identity, asset rights, assessment scope, operational limits and report/config contract.
- [x] 1.2 Add the private npm package, exact dependency declarations and lockfile, NodeNext ESM compilation, Commander bin, build/test scripts and generated-output exclusions. Use ENG-DOC-01 for source, scripts and tests.
- [x] 1.3 Vendor the reviewed manifest/common assets and provenance, verify original bytes, notices and local reference closure, and stage them for the installed package. Verify clean dependency installation and asset checks before integrating runtime assessment.

## 2. Connect invocation and evidence

- [x] 2.1 Implement the supported CLI options, informational invocations, reusable argument/config failure results, JSON intent and exact base selection. Test invalid options, missing values, legacy subcommands, strict/config conflict, cwd and explicit override.
- [x] 2.2 Implement the bounded, read-only root and config file paths and exact-name manifest lookup. Verify resolved scope, permitted aliases and unconfirmed results for unavailable evidence. Use synthetic exact-name, missing, denied and changed inputs. Keep manifest locators out of the read set.
- [x] 2.3 Carry reliable parsed FAK/OKF metadata facts through representation checks, version detection, projection and local Draft 2020-12 validation. Verify invalid envelope/projection, malformed and unsupported versions, safe parser bounds, large Markdown body, schema mutation settings and missing/bad assets. Verify FAK and applicable OKF remain incomplete with limited scope.

## 3. Evaluate policy, summarize and render

- [x] 3.1 Implement approved slice-only policy and diagnostic definitions. Verify strict bypass, empty explicit replacement, malformed/denied config, unknown IDs, eligible suppression and nonsuppressible errors. Implement exact warning gate semantics without changing severity.
- [x] 3.2 Derive typed completeness, normative outcome, policy and exit once; build deterministic terminal and JSON renderers. Verify no-finding incomplete and violation-plus-incomplete end to end, including suppression, aggregate reconciliation and early failure with absent scope/policy. Verify complete-state exit logic with synthetic summary inputs only.
- [x] 3.3 Validate JSON from the built executable against the approved report schema and its application invariants. Exercise installed invocation in an offline assessment context and compare terminal/JSON outcomes. Check that these invocations leave target data unchanged and create no target files and that missing package assets yield honest partial outcomes.

## 4. Verify packaging and platform behavior

- [x] 4.1 Configure the approved CI matrix. Test clean `npm ci`, build, tests, `npm pack`, install into an empty temporary prefix and invoke the installed bin on Windows, Linux and macOS. Verify the package allowlist, required notices/assets and absence of development-only prerequisites at runtime.
- [x] 4.2 Verify real manifest reads, exact case behavior, eligible root or file aliases, unresolved destinations, denied reads, observed mutation and applicable limits using the foundation CI matrix and independent host verification. Record fixture provisioning limitations explicitly. Catalog-specific traversal and reserved-name scenarios belong to the discovery increment.
- [x] 4.3 Complete technical review of strict OpenSpec validation, fixture and report checks, observed compatibility and foundation coverage. Keep catalog traversal, reserved catalog names, native OKF coverage, richer policy, diagnostic generation and release checks in their later increments.


### Verification disposition

- All four [CI jobs](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/52580922130) passed on Ubuntu 24.04 at Node 24.15.0 and current 24.x, Windows 2025 at 24.15.0, and macOS 15 at 24.15.0. Both built and installed executables assessed a valid manifest with the pinned schema and reported a violation for an invalid manifest. Installed assessment used a process-level network sentinel. Missing or altered installed assets left dependent checks unconfirmed and preserved an independent violation.
- The matrix exercised exact spelling, file aliases, a Windows selected-root junction, unresolved and circular file aliases, out-of-scope manifest destinations and observed file changes. Linux and macOS exercised denied reads. The hosted Windows runner retained read access after the synthetic ACL change and skipped its denied-read fixture.
- The [independent Windows verification](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/5#issuecomment-8195329937) tested `9b4859671577a15b6328ed657c7dfa9787ec21f9` on Windows 11 Pro 26H2 x64, NTFS, Node 24.15.0 and npm 11.12.1. Installation, compilation and installed manifest assessment passed. The test suite reported 11 passed, zero failed, and one skipped. Under a non-elevated token, independent NTFS controls verified actual denied manifest and directory reads, the operational incomplete report, and an unchanged read-only fixture. The local junction test passed. The local file-symlink suite was skipped due to fixture creation permissions. Hosted Windows CI supplies file-alias evidence. This aggregate closes task 4.2 within the foundation scope.
- Strict OpenSpec validation, Git whitespace checks, project manifest and catalog checks, and the documentation link and report-schema fixtures passed.
- The [final review finding](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/5#pullrequestreview-6549503178) is covered by a new report regression test. Local Linux passed all 14 tests, strict OpenSpec validation, clean packaging and installed assessment. All four [CI jobs for the correction](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/52588456417) passed.

The founder approved synchronization and archival and retained the merge of CLI PR #5.

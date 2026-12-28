# Implementation tasks

Begin after the founder authorizes application. Stable requirement links and edge cases are in the [assessment matrix](../../../docs/requirements/assessment-matrix.md#first-invocation-to-result-slice).

## 1. Confirm review decisions and build the foundation

- [ ] 1.1 Record dispositions of the [founder review backlog](design.md#founder-review-backlog) and reconcile approved behavior and scenarios in this change. Confirm runtime/tool versions, npm identity, asset rights, platform boundary, operational limits and report/config contract before relying on them.
- [ ] 1.2 Add the private npm package, exact dependency declarations and lockfile, NodeNext ESM compilation, Commander bin, build/test scripts and generated-output exclusions. Use ENG-DOC-01 for source, scripts and tests.
- [ ] 1.3 Vendor the reviewed manifest/common assets and provenance, verify original bytes, notices and local reference closure, and stage them for the installed package. Verify clean dependency installation and asset checks before integrating runtime assessment.

## 2. Connect invocation and evidence

- [ ] 2.1 Implement the supported CLI options, informational invocations, reusable argument/config failure results, JSON intent and exact base selection. Test invalid options, missing values, legacy subcommands, strict/config conflict, cwd and explicit override.
- [ ] 2.2 Implement the bounded, read-only root and config file paths and exact-name manifest lookup. Verify safe open/identity handling and explicit unconfirmed results for unavailable proof. Use synthetic renamed, missing, denied and changed inputs. Keep manifest locators out of the read set.
- [ ] 2.3 Carry reliable parsed FAK/OKF metadata facts through representation checks, version detection, projection and local Draft 2020-12 validation. Verify invalid envelope/projection, malformed and unsupported versions, safe parser bounds, large Markdown body, schema mutation settings and missing/bad assets. Verify FAK and applicable OKF remain incomplete with limited scope.

## 3. Evaluate policy, summarize and render

- [ ] 3.1 Implement approved slice-only policy and diagnostic definitions. Verify strict bypass, empty explicit replacement, malformed/denied config, unknown IDs, eligible suppression and nonsuppressible errors. Implement exact warning gate semantics without changing severity.
- [ ] 3.2 Derive typed completeness, normative outcome, policy and exit once; build deterministic terminal and JSON renderers. Verify no-finding incomplete and violation-plus-incomplete end to end, including suppression, aggregate reconciliation and early failure with absent scope/policy. Verify complete-state exit logic with synthetic summary inputs only.
- [ ] 3.3 Validate JSON from the built executable against the approved report schema and its application invariants. Exercise installed invocation in an offline assessment context and compare terminal/JSON outcomes. Check that these invocations leave target data unchanged and create no target files and that missing package assets yield honest partial outcomes.

## 4. Verify packaging and platform behavior

- [ ] 4.1 Configure the approved CI matrix. Test clean `npm ci`, build, tests, `npm pack`, install into an empty temporary prefix and invoke the installed bin on Windows, Linux and macOS. Verify the package allowlist, required notices/assets and absence of development-only prerequisites at runtime.
- [ ] 4.2 Verify exact case behavior, file/directory symlinks, dangling links, Windows junctions, denied reads, detected mutation and applicable host limits using provisioned fixtures. Capture tool/OS/filesystem and privilege evidence. Mark blocked setup or unverified routes explicitly and keep dependent assessment unconfirmed.
- [ ] 4.3 Review strict OpenSpec validation, fixture and report checks, observed compatibility and coverage with maintainers. Keep catalog traversal, reserved catalog names, native OKF coverage, richer policy, diagnostic generation and release checks in their later increments. Seek approval before archive/synchronization.

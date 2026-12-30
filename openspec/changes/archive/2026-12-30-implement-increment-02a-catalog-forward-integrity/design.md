## Context

The [remaining Slice B plan](../../catalog-and-managed-source-integrity/design.md) retains the reverse-integrity scope from the original planning review. This change implemented Slice A with its inherited scenario IDs. [Decision register](../../../../docs/decisions/decision-register.md) · [Authority and upstream pins](../../../../docs/planning/implementation-proposal.md#supported-specification-baseline)

## Goals / Non-Goals

Resolve and assess the declared catalog and its local managed-source designations using the foundation pipeline. Defer reverse discovery, orphan classification, other-base designation inquiry, native OKF rules beyond the inspected document evidence, selector interpretation, and transitive retrieval.

## Decisions

Use exact directory evidence before resolving local path components. Resolve link components in order and verify scope before each access. Track active descent destinations and assess repeated canonical destinations once. Keep work ceilings in the existing limits module. Increment 02A uses 250,000 collection observation steps, 4,096 frontmatter probes, 64 path components or descent levels and 32 link hops, in addition to the existing per-file YAML and directory limits. This bounds wide, deep and alias-heavy trees through configurable-in-code defaults without introducing an operator setting or a new report field. An observed read or enumeration change prevents an absence claim. CLI-D036 relies on ordinary filesystem access, with isolation and snapshot consistency supplied by the operator.

Use exact `knowledge.md` for root selection and authorized nested boundary probes under FAK §§3.3, 5.2 and 5.5. This pin requires the recorded directory-entry name. A same-directory alias uses the base root as the locator anchor. Reliable absence in an ordinary directory establishes no ownership or exclusion. An exact `knowledge.md` entry, a reliably recognized `x-fak-knowledge-base` declaration and a valid distinct base identity suffice for lightweight recognition of an independent base within authorized scope. Native OKF type conformance is assessed separately from boundary recognition. A reliably unmarked document supplies no boundary. An unavailable or ambiguous probe limits the selected assessment. Keep boundary probes separate from child conformance and from the selected catalog’s diagnostics.

Use the verified local manifest, catalog-entry and managed-source schemas. Preserve reliable identity and role facts for independent checks when unrelated structure is invalid. Distinguish catalog proof of absence from unavailable evidence, and forward destination availability from identity and representation violations. Forward and reference continuity checks compare identity components, with strict once-only decoding for encoded addresses. An eligible local reference can satisfy an advertised ID independently of target retrieval.

## Risks / Trade-offs

A partially inspected catalog can disprove neither every unobserved designation nor every undiscovered boundary. Invoke on a stable local tree and consult reported limitations. Cases requiring an unsupported locator interpretation remain unconfirmed. Slice B and broader OKF assessment keep whole-base conformance incomplete.

## Open Questions

Slice B retains its founder approval gate in the planning baseline. This implementation does not settle its positive ownership evidence or alternate-base inquiry limits.

## Filename contract and resource limits

[FAK PR #21](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/pull/21) establishes exact directory entries in the pinned draft at `2f1719c4ef6b740ec09335633ca76e1d126ebd4a`. The OKF pin and all bundled asset bytes are unchanged. [NAME-01–12](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/examples/conformance/0.1.0-draft.1/README.md#file-backed-manifest-and-registry-names) separate filename, content and placement. The CLI records proven missing or wrong-kind selected-root entries as the normative `INVALID_MANIFEST_ENTRY` diagnostic. This replaces the pre-adoption operational `MANIFEST_NOT_FOUND` use. The report schema and output modes are unchanged. Unresolved or denied content still reports an operational limitation.

Catalog assessment excludes the selected manifest's actual file even when reached through another catalog route. An exact same-directory registry route plus the registry marker and native role in already-read catalog metadata establish registry exclusion. Registry validation, lookup and traversal remain outside this slice. Ordinary catalog entries retain both filenames at unrelated paths. Reserved and hidden names are omitted before following links. Unknown nonreserved link routes can still leave discovery incomplete when they might lead to eligible directories. Canonical path deduplication applies to catalog traversal. Each forward designation is evaluated independently, including designations of hard-linked files.

| Default in `src/limits.ts` | Evidence bounded |
|---|---|
| 250,000 collection steps and 100,000 entries per directory | Bounds enumeration, exact spelling checks and ordered locator observations. |
| 4,096 frontmatter probes | Bounds document reads across catalog, nested boundary, and forward source checks. |
| 64 path components or catalog descent levels, 32 link hops | Bounds locator expansion, directory recursion and link-chain work. Active directory cycles stop earlier. |
| 256 KiB frontmatter, 64 KiB operator configuration | Bounds input bytes needed for metadata and policy. |
| 64 YAML levels and 10,000 YAML values | Bounds syntactic analysis and expanded logical values. A short alias graph can exceed the projection budget. |

When a limit prevents assessment, the affected check stays unverified. The presence of a known invalid value or a violation elsewhere still supports a normative finding. The CLI keeps these defaults centralized for later configuration work.

## Implementation traceability

| Scenarios | Source and verification |
|---|---|
| CAT-001–004 | `src/local-input.ts` resolves components in order and streams exact directory entries. `test/cli.test.mjs` exercises layout, spelling, exclusions, junctions or links, cycles, denied access and traversal limits. |
| CAT-005–007 and MSI-004 | `src/catalog-assessment.ts` probes relevant nested boundaries and withholds child reads and diagnostics. Fixtures cover a distinct but otherwise invalid child manifest, ambiguity, a reliably unmarked file and a declared route inside the independent subtree. |
| CAT-008–010 | `src/contract.ts` verifies the pinned schemas, `src/identity.ts` separates literal IDs from typed address decoding and collection assessment keeps independent occurrences. Tests include collisions, invalid grammar and UTF-8, and eligibility with incomplete inventory. |
| CAT-011, MSI-001–003 and RPT-001–002 | `src/catalog-assessment.ts` checks actual destinations and the source marker. `test/cli.test.mjs` checks forward identities and partial outcomes. `test-support/installed.mjs` verifies from a clean installation, including a destination-specific mismatch, asset damage, read-only tree and offline runtime. |

The implemented OKF evidence covers UTF-8, exact frontmatter delimiters, safe YAML and applicable artifact type and concept filename rules from the pinned OKF §§3–4, as imposed by FAK §§2–3. Additional OKF field families and bundle-level assessment remain outside the implemented checks. Provider-specific locator interpretation and selectors remain unconfirmed. Nested manifests are used only for boundary evidence.

## Verification evidence

Hosted verification on implementation commit `6618c5c` exercised the executable and a clean tarball install on Linux and Windows. Both used npm 11.12.1. [Workflow run](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/52636660587)

| Platform | Result |
|---|---|
| Linux x64, Node 24.15.0 and 24.22.3 | 25 passed, no skips. Real mode-bit denial verified for the root manifest, an eligible catalog entry and a nested boundary marker. Installed package passed at both versions. |
| Windows x64, Node 24.15.0 | 22 passed, three permission fixture skips, installed package passed. The runner retained read access after the ACL changes, leaving real Windows denial unverified. Case, file alias and directory junction fixtures ran. |

The concurrent-edit tests make a deterministic edit inside a real read callback. They demonstrate rejection of observed changes. Strict OpenSpec 2.4.2 validation, schema-byte comparison to the approved pin, scenario ID checks and Git whitespace checks passed. Reverse integrity, provider-native and cross-base resolution, selector interpretation and remaining OKF coverage stay outside the verified behavior.

### M-01 local Windows permission verification

Local verification used production code at `8846a09c082ea9afdf97b2af715d3ea33deeb80c` on Windows x64 (NT build 26300), local NTFS, PowerShell 7.7.0, Node.js 24.15.0 and npm 11.12.1. The process ran outside the application sandbox under a non-elevated Windows token without backup or restore privilege. The exercise used disposable synthetic files under a dedicated scratch directory.

The baseline helper's `icacls.exe $file /deny '*S-1-1-0:(RD)'` returned success in the application sandbox, but ACL readback lacked the deny entry and the file remained readable. The same command outside the sandbox added the explicit Everyone read-data deny. A separate Node read failed at open with `EPERM` and an independent .NET `File.ReadAllBytes` probe failed with access denied (`0x80070005`). The hosted runner's three permission skips remain fixture setup results. The cause of its retained access and its real-denial behavior remain unverified.

Use a non-elevated PowerShell, a writable local NTFS scratch directory for `TEMP` and `TMP`, and the locked project dependencies. In the exercise, the offline npm cache lacked a required tarball, so the build used the installed dependencies from another checkout of the pinned revision. From the CLI checkout, the baseline commands were:

```powershell
npm ls --all
npm run build
node --test --test-name-pattern 'OS-denied|real catalog permission|denied boundary' test/cli.test.mjs
```

With the test improvement applied, the commands were:

```powershell
$env:FAK_REQUIRE_PERMISSION_DENIAL = '1'
npm test
node --test --test-name-pattern 'OS-denied|real catalog permission|denied boundary|denied managed source' test/cli.test.mjs
```

| Run | Observed |
| --- | --- |
| Baseline in the application sandbox | Zero passed, three fixture setup skips. The CLI denial assertions did not run. |
| Baseline under the non-elevated token | Three passed, zero skipped. Real read denial was established before all three CLI assessments. |
| Required-denial control in the application sandbox, filtered to `OS-denied` | Exit 1, one fixture setup failure, zero skipped. The CLI denial assertions did not run. |
| Full suite with required denial under the non-elevated token | 25 passed, one unrelated file-symlink setup skip. All four permission tests passed. |
| Focused repeat with required denial under the non-elevated token | Four passed, zero skipped. |

A separate synthetic audit used an independent Node open before each assessment, verified the target still existed, and invoked `node dist/cli.js` in each fixture root in both terminal and `--json` modes.

| Denied file | Observed reporting |
| --- | --- |
| Selected root manifest | `MANIFEST_UNAVAILABLE` with a permission reason, no manifest-absence finding, and conformance `UNDETERMINED`. |
| Eligible catalog candidate | `CATALOG_EVIDENCE_UNAVAILABLE` at the candidate. Advertised home eligibility remained unconfirmed. A separate continuity violation was retained in JSON, hidden by default terminal suppression and unsuppressed in strict JSON. |
| Nested-base manifest | `CATALOG_EVIDENCE_UNAVAILABLE` at the child boundary. The parent continuity violation remained and the child record produced no parent diagnostic. |
| Designated managed source | `MANAGED_SOURCE_UNAVAILABLE` at the designating entry with a permission reason and FAK limitation. A separate source identity mismatch remained visible. |

All four cases reported incomplete assessment, policy did not pass, and process and report exit code 2. The three cases with independent normative violations reported `NONCONFORMANT`. Path and metadata comparisons around assessment and full file hashes after ACL restoration matched for the synthetic bases. Removing the explicit deny with `icacls.exe $file /remove:d '*S-1-1-0'` restored ACL listings and readable controls, and the scratch fixtures were removed. These checks compare observed state and do not trace transient writes. This exercise covers file-data denial on one local Windows NTFS environment. Directory-enumeration denial, other Windows filesystems and a fresh packaged install were outside the local run.

### Verification of the adopted pin

The remediation reproduces the managed-source YAML limit failure on `8846a09` and tests the corrected unverified outcome and retention of an independently established malformed value. At `d5f5ddd`, local Linux with required denial and hosted Linux each passed 31 tests and the clean installed-package checks. Hosted Windows passed 27 tests and the installed executable, including the file-alias, junction and hard-link fixtures. Four Windows tests skipped when the runner retained read access after fixture provisioning. The local NTFS evidence above applies to the earlier pin and runtime. See the final targeted local results below for the approved revision. [Hosted matrix](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/52676244100)

Strict OpenSpec validation, changed local links and anchors, whitespace, and byte comparison of installed contract assets against the approved upstream snapshot passed.

### Final local Windows verification

The final run used a clean detached checkout of `8ab2b5b0fafa256485a67819a555fea05d92f7b4` on Windows x64 (NT `10.0.26300.0`), local NTFS, PowerShell 7.7.0, Node.js 24.15.0 and npm 11.12.1. Both `npm ci` and `npm run build` succeeded. Execution was outside the Codex sandbox under a non-elevated, medium-integrity token without backup or restore privileges.

An independent control verified an explicit NTFS `ReadData` deny on an existing file. Node returned `EPERM` at `open` and .NET returned `UnauthorizedAccessException` (`0x80070005`). With `FAK_REQUIRE_PERMISSION_DENIAL=1`, each fixture established effective denial before invoking fak-conform. The selected-root manifest, catalog candidate, nested-base manifest and designated managed-source tests all passed. The targeted run recorded four passes, zero failures and zero skips.

ACL restoration and cleanup of fixtures, the temporary environment and the detached checkout succeeded. Existing worktrees were preserved and repository content was unchanged. This was a focused local run. The hosted Windows ACL skips above remain fixture-provisioning limitations, and the final revision's full suite was exercised in hosted CI.

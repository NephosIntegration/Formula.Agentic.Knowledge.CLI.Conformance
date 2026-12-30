## Context and specification compatibility

Reuse Increment 02A's path resolution, boundary recognition, catalog facts and findings pipeline. [Increment 02A](../2026-12-30-implement-increment-02a-catalog-forward-integrity/design.md) · [CLI-D007 and CLI-D036](../../../../docs/decisions/decision-register.md)

[Pinned FAK §5.5](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#55-base-membership-and-reverse-integrity) requires evidence of membership and absence of a qualifying designation. It leaves the method of establishing membership to the assessor and collection. The invocation contract makes the selected source scope the operator's affirmative ownership assertion about marked sources for this assessment. Invoking at the selected base uses its manifest directory unless the operator chooses a narrower directory. A pathname, marker or lack of a nested manifest provides no ownership assertion on its own. Reliable independent boundaries take precedence and inconsistent or unconfirmed boundary evidence limits the result. This is a CLI convention with disclosed scope, independent of any upstream artifact requirement.

FAK §§3.2, 3.5 and 5.5 require an eligible canonical designation with a structurally valid managed relationship, a matching source identity and the same destination. Reuse the managed relationship fragment of the pinned catalog schema. A proven violation inside that closed mapping rules out the designation. An absent optional field is permitted. A valid relationship can satisfy reverse integrity even if unrelated entry fields fail. Preserve the separate finding. Unavailable relationship validation leaves a plausible designation unconfirmed.

Designation eligibility requires the native OKF `Catalog Entry` role under FAK §3.2 and the FAK `canonical` role under §3.5. A reliably missing or wrong role rules out the designation. A marked entry still receives applicable checks and findings. Missing presentation fields do not obscure separately established role and relationship facts.

A duplicate unit identity matters to reverse integrity when competing canonical claims leave the relevant relationship ambiguous. Use exact identity components and the verified resolved destination. A matching ID alone supplies no destination proof. Supported symlinks resolving to the same path can share a result. Multiply linked files without an exact resolved-path match remain unconfirmed. Link count provides no equivalence claim.

### Source discovery and OKF boundaries

[Pinned FAK §§5.1–5.2](https://github.com/NephosIntegration/Formula.Agentic.Knowledge/blob/2f1719c4ef6b740ec09335633ca76e1d126ebd4a/specification/versions/0.1.0-draft.1/SPEC.md#51-catalog-discovery-and-filesystem-boundaries) apply the filename and dot-path exclusions to catalog discovery. Explicit local source locators still require authorization. For reverse assessment under §5.5, probe authorized Markdown for source claims, including `index.md` and `log.md`. Under [pinned OKF §§3.1–3.2](https://github.com/open-knowledge-format/open-knowledge-format/blob/dfef2d1572aba0f9a1b7d305f6cf02836b62cce1/SPEC.md#31-reserved-filenames), a recognized source marker on a reserved document is a representation finding. Such a document supplies neither an eligible source destination nor an orphaned concept.

OKF §3.2 excludes dot-prefixed descendants from an applicable bundle. FAK §2 assesses document results independently of bundle results. The FAK base and an OKF bundle can have different roots. Apply bounded FAK probes to authorized hidden documents even when they are excluded from an enclosing OKF bundle. Report independently established document findings and the known exclusion separately. An excluded path cannot satisfy a managed designation that depends on the bundle representation. Ownership still requires independent evidence. The source-root override cannot change bundle membership, waive other permissions or infer scope beyond the selected base.

When a hidden path makes bundle scope relevant, reuse bounded path and frontmatter checks for exact ancestor `index.md` entries within the selected base. Under OKF §§2, 4.1 and 8.1, readable bundle metadata or a well-formed mapping of extension keys can establish a boundary. FAK markers are OKF extension keys even when their claims violate FAK representation rules for the reserved index. An unrelated field defect does not erase independently established bundle evidence. An index without frontmatter or a missing index provides no local boundary evidence. Frontmatter containing only concept metadata or unusable bundle fields leaves the boundary unverified, as does malformed or unreadable frontmatter without independently usable bundle evidence. An unreadable document likewise leaves its content unverified while a known bundle exclusion remains reportable. These are lightweight boundary probes, including on ancestors of a narrowed source root, with no bundle inventory or conformance claim.

## Decisions

1. Resolve `--source-root <path>` as a portable path relative to the selected base, under CLI-D005 and CLI-D036. The default is `.` in the selected base. Check each component and independent boundary before access. The override limits reverse discovery only. Catalog and relationship locators still anchor at the selected manifest directory. Record omitted scope as a limitation.
2. Reuse the same bounded walk for catalog and source scopes. The catalog gets first access to the shared invocation budget so forward findings survive later discovery failures. Source discovery probes eligible Markdown frontmatter, admits reliably marked sources, and deduplicates resolved paths. An inconclusive probe contributes a limitation without manufacturing a candidate. No staging convention or general ownership registry is required.
3. Index reliable canonical claims by source identity and resolved destination for the invocation. An established positive match settles that source even when other catalog evidence is incomplete. A potentially matching unresolved destination, conflicting canonical claims, or incomplete catalog inspection can prevent absence from being established. An independently known mismatch remains reportable.
4. Emit `FAK-VALIDATE-NORMATIVE-ORPHANED_MANAGED_SOURCE` only with established ownership and sufficient evidence of absence. Report reverse uncertainty through existing FAK limitations. Existing diagnostics retain their meaning, and the report schema is unchanged.

## Deferred coverage

The selected base is the sole target. CLI-D007 and CLI-D036 allow a narrowly authorized other-base inquiry in principle. This increment does not implement that optional capability. Ownership that requires it remains unverified. MSI-012, MSI-014 and RPT-003 remain deferred in the [original Slice B plan](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/tree/b816e9db7311e7fd44cfca442a04919cebe95df4/openspec/changes/catalog-and-managed-source-integrity/specs). MSI-013 and MSI-015 describe the MVP outcomes under this scope. Registry and transitive lookup, network retrieval, and broader native OKF coverage remain outside this increment.

## Acceptance evidence

The installed-package MSI-006 fixture supplies a valid manifest and declares the catalog. Invoking the CLI at that root applies the default ownership assertion. One marked source matches an eligible canonical entry and one marked source has no designation in the fully inspected catalog. The fixture includes an unmarked note and an independent nested base. Only the marked, owned, unmatched source produces an orphan. The packaged executable runs with the existing offline sentinel.

The built CLI fixtures cover complete and incomplete inventory, a denied candidate, unresolved and competing relationships, path-relative override, independent or uncertain boundaries, limits, symlink deduplication and multiply linked files. MSI-020, MSI-021 and MSI-024 cover relationship and role eligibility. MSI-022, MSI-023, MSI-025 and MSI-026 cover reserved documents, hidden-source representation, and established or unresolved bundle boundaries.

## Observed verification

### Approved implementation revision

Independent review and the founder-directed Windows verification completed on `00c4a90cef12bec203f20ea90610352aeed73e94`. The founder approved the implementation subject to final review of this synchronized and archived change. [PR #9](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/9)

| Environment at `00c4a90` | Test results | Installed-package verification |
|---|---|---|
| Local Linux x64, Node 24.22.3 | 47 passed, zero failed, zero skipped with `FAK_REQUIRE_PERMISSION_DENIAL=1`. | Passed. |
| Hosted Linux, both Node jobs | 47 passed in each job, zero failed or skipped. | Passed in both jobs. |
| Hosted macOS | 47 passed, zero failed or skipped. | Passed. |
| Hosted Windows x64, Node 24.15.0 | 40 passed, zero failed, seven ACL setup skips. The runner retained read access after the fixture ACL change. | Passed. |
| Founder local Windows x64 | 44 passed, zero failed, three file-symlink setup skips. Actual NTFS permission-denial fixtures ran and passed with `FAK_REQUIRE_PERMISSION_DENIAL=1`. | `npm run test:package` passed on Windows x64 with Node 24.15.0. |

The founder's local run supplied effective NTFS denial evidence. Hosted Windows supplied complementary file-symlink coverage. Each run establishes behavior only for tests that executed in that environment. The hosted ACL provisioning limitation and the supported-platform matrix for release remain open. [Final hosted matrix](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/52844218515)

### Earlier implementation baseline

On implementation revision `1c063f8`, hosted Linux and macOS each passed 38 tests and the installed-package check. Hosted Windows passed 33 tests and installed-package verification. Its five ACL fixtures skipped because the runner could still read the fixtures. Local Linux x64 with Node 24.22.3 and npm 11.12.1 passed all 38 tests with required real permission denial and passed the installed-package check. Both installed checks exercise the MSI-006 default-scope fixture. The local Windows evidence above applies to the final approved revision. [Earlier hosted matrix](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/actions/runs/52801894612)

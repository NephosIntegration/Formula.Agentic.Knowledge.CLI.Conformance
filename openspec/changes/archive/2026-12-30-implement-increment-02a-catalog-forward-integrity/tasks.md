## 1. Scope and evidence

- [x] 1.1 Verify PR #7 and the FAK and OKF pins, and inherit only Slice A requirements.
- [x] 1.2 Document portable path evidence, membership probes and read limits under CLI-D007 and CLI-D036.

## 2. Implementation

- [x] 2.1 Implement bounded local locator resolution and catalog discovery with independent-boundary exclusions (CAT-001–007).
- [x] 2.2 Verify and package the pinned schemas, then assess entry structure, continuity, duplicates and advertisements (CAT-008–010).
- [x] 2.3 Check forward managed-source destinations, representation and identity (MSI-001–004).
- [x] 2.4 Preserve report scope, known violations and incomplete coverage (RPT-001–002).

## 3. Verification

- [x] 3.1 Exercise unit, integration and clean installed-package fixtures on Linux and Windows, recording setup skips and simulated checks separately.
- [x] 3.2 Validate OpenSpec strictly, record evidence and limitations, and open a draft implementation PR.

Slice B remains separately gated and is outside these tasks.

## 4. Remediation and pin adoption

- [x] Verify the approved upstream snapshot and reconcile H-01 with the selected-base naming and catalog rules.
- [x] Integrate M-01 local Windows evidence without requiring hosted fixture provisioning.
- [x] Add M-02 boundary coverage and L-01 alias cases. Document the L-02 ceilings and correct the YAML projection limit outcome.
- [x] Record current Linux and hosted Windows evidence and prepare the final local Windows required-denial rerun.

## 5. Founder approval and completion

- [x] Record the final local Windows required-denial verification at the approved implementation revision.
- [x] Confirm completion of independent implementation review and disposition of all remediation findings.
- [x] Synchronize the approved deltas into the maintained specifications and archive this change.

The founder approved Increment 02A on December 30, 2026 at `8ab2b5b0fafa256485a67819a555fea05d92f7b4`. The final boundary-identification concern was withdrawn after clarification that lightweight recognition requires the exact entry, reliably recognized FAK declaration and valid distinct base identity. Native OKF type conformance is separate. The approved implementation and tests remain unchanged. Slice B still requires separate authorization.

## 1. Founder approval

- [x] 1.1 Review whole-base eligibility, the two rule triggers and codes, lint policy activation and entry-local policy deferral. Obtain founder approval before production changes.

## 2. Implementation after approval

- [x] 2.1 Add lint intent, base-wide lint policy and two direct checks over existing parsed facts and tokens. Register diagnostic definitions and preserve attribution and single-read configuration.
- [x] 2.2 Extend the existing summary to account for lint eligibility and completion. Add pre-policy stderr observations and bounded progress. Keep the existing JSON schema and report version.
- [x] 2.3 Map OpenSpec scenarios to focused unit and CLI tests, including no applicable inputs, both rule triggers and negative controls, strict and explicit overrides, unknown and malformed policy, a suppressed violation, incomplete validation, eligible lint failure, and live stderr with terminal/JSON agreement.
- [x] 2.4 Exercise `fak-conform`, `fak-conform --lint`, `fak-conform --lint --strict`, `fak-conform --lint --fail-on-warnings` and `fak-conform --lint --json` on a complete fixture with intended findings. Run locked regression and installed-package checks locally. Verify assessed-tree contents, offline operation and adherence to the existing read scope.
- [x] 2.5 Update operator guidance and requirement traceability, preserve inventory links for archival, and run strict OpenSpec and whitespace checks. Return the verified implementation head for founder review before synchronization or archival.

The pushed revision runs the existing Linux, macOS and Windows matrix. CI results and fixture setup limits are recorded on [draft PR #16](https://github.com/NephosIntegration/Formula.Agentic.Knowledge.CLI.Conformance/pull/16).

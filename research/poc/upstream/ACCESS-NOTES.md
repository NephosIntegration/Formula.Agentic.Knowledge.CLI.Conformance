# OKF upstream access notes

The requested upstream is `https://github.com/open-knowledge-format/open-knowledge-format`.
The task runtime returned HTTP 403 for `git ls-remote` on its `main` branch and
for direct raw GitHub requests to the specified `SPEC.md` and validator script.
No source archive or validator copy was obtained, and no repeated access
attempts were made. Consequently this POC does not claim a fresh inspection of
current OKF normative prose, validator code, fixtures, license text, runtime
behavior or exit codes.

The FAK repository's versioned draft specification and OpenSpec record the
initial OKF pin as v0.3 revision
`dfef2d1572aba0f9a1b7d305f6cf02836b62cce1`. Its existing
`specification/versions/0.1.0-draft.1/VERIFICATION.md` reports a prior run of
that pinned validator over selected scopes, with zero errors and some advisory
warnings. That is preserved project evidence, not a run performed by this POC.

The live CLI working Space's 2026-12-26 research entry also summarizes OKF
normative/validator behavior, but labels its technology recommendations
preliminary. It is useful working context and is not a substitute for the
inaccessible pinned upstream source when implementing or claiming conformance.

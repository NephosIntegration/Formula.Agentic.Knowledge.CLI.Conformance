/**
 * Focused tests for evidence conversion and complete report states that this
 * slice deliberately cannot emit from a real base. The assertions pin the
 * behavior without re-implementing YAML or report logic in the fixtures.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { diagnostics } from "../dist/diagnostics.js";
import { assessLint } from "../dist/lint.js";
import { selectPolicy } from "../dist/policy.js";
import { evaluate } from "../dist/report.js";
import { parseBoundedYaml, unavailableNumber } from "../dist/yaml-input.js";

test("YAML keeps ordinary decimal round-trips and marks values that lose precision", () => {
  const accepts = [
    ["-0", 0], ["0e1000000", 0], ["0.1", 0.1], ["+1.2300e-2", 0.0123],
    ["1e-200", 1e-200], ["1e20", 1e20], ["0.1000000000000000055511151231257827021181583404541015625", 0.1], ["1.25e-1", 0.125], ["-2.50", -2.5], ["!!float 1", 1],
    ["9007199254740992", 9007199254740992], ["0o400000000000000000", 9007199254740992],
    ["0x20000000000000", 9007199254740992], ["5.9604644775390625e-8", 2 ** -24],
  ];
  for (const [lexeme, value] of accepts) {
    const parsed = parseBoundedYaml(`sample: ${lexeme}`);
    assert.ok(parsed.mapping);
    assert.ok(parsed.mapping.sample === value, lexeme);
    assert.equal(parsed.precisionUnconfirmed, false, lexeme);
  }
  for (const lexeme of ["9007199254740993", "-9007199254740993", "0x20000000000001",
    "0.12500000000000001", "1e-400", "1e400", "5e-324", "4.9406564584124654e-324",
    "!!float 1000000000000000100",
    "!!float 9007199254740993"]) {
    const parsed = parseBoundedYaml(`sample: ${lexeme}`);
    assert.ok(parsed.precisionUnconfirmed, lexeme);
    assert.equal(parsed.mapping.sample, unavailableNumber, lexeme);
  }
  assert.equal(parseBoundedYaml('x: "9007199254740993"').mapping.x, "9007199254740993");
  assert.equal(parseBoundedYaml("x: ! 123").mapping.x, "123");
  assert.ok(parseBoundedYaml("x: !!float xyz").syntaxInvalid);
});

test("aliases preserve declared data without YAML merge or object constructors", () => {
  const parsed = parseBoundedYaml("a: &anchor { k: 2 }\nb: *anchor\nc: { <<: *anchor, __proto__: 3 }");
  assert.equal(parsed.mapping.b.k, 2);
  assert.equal(parsed.mapping.c["<<"].k, 2);
  assert.equal(parsed.mapping.c.__proto__, 3);
  assert.equal(Object.getPrototypeOf(parsed.mapping.c), null);
  assert.ok(parseBoundedYaml("a: &anchor { k: *anchor }").logicalInvalid);
  assert.ok(parseBoundedYaml("a: { true: value }").logicalInvalid);
  assert.ok(parseBoundedYaml("a: { k: 1, k: 2 }").syntaxInvalid);
  assert.ok(parseBoundedYaml("a: !!map []").syntaxInvalid);
  assert.ok(parseBoundedYaml("a: !!int abc").syntaxInvalid);
  assert.ok(parseBoundedYaml('a: "\\uD800"').logicalInvalid);
  const repeated = "a: &a [0,0,0,0,0,0,0,0,0,0]\nb: &b [*a,*a,*a,*a,*a,*a,*a,*a,*a,*a]\n" +
    "c: &c [*b,*b,*b,*b,*b,*b,*b,*b,*b,*b]\nd: [*c,*c,*c,*c,*c,*c,*c,*c,*c,*c]";
  assert.ok(parseBoundedYaml(repeated).incomplete);
});

test("report uses one occurrence list for policy and preserves complete-state exit rules", () => {
  const evidence = {
    scope: { kind: "LOCAL_BASE", description: "Synthetic scope" },
    findings: [{ key: "structure", message: "Synthetic violation" }],
    lintRequested: false, limitations: [], assessed: { fak: true, okf: true },
  };
  const complete = () => evaluate(evidence, "test").summary;
  evidence.policy = selectPolicy("STRICT", false, undefined, evidence);
  assert.equal(complete().exitCode, 1);
  evidence.policy = selectPolicy("EXPLICIT", false, {
    validate: { suppress: [diagnostics.structure.code] },
  }, evidence);
  assert.equal(complete().conformance, "NONCONFORMANT");
  assert.equal(complete().exitCode, 0);

  evidence.findings = [];
  for (const gate of [false, true]) {
    evidence.findings.length = 0;
    evidence.policy = selectPolicy("EMBEDDED", gate, {
      common: { suppress: ["FAK-COMMON-ADVISORY-UNREGISTERED"] },
    }, evidence);
    assert.equal(complete().exitCode, gate ? 1 : 0);
  }
  evidence.findings.length = 0;
  evidence.policy = selectPolicy("EMBEDDED", true, {
    common: { suppress: ["FAK-COMMON-ADVISORY-UNREGISTERED", diagnostics.unknownSuppression.code] },
  }, evidence);
  assert.equal(complete().total.suppressed, 1);
  assert.equal(complete().exitCode, 0);
});

test("finished normative work still requires evidence for a conformant summary", () => {
  const evidence = {
    scope: { kind: "LOCAL_BASE", description: "Synthetic scope" },
    policy: selectPolicy("STRICT", false, undefined, { findings: [] }),
    findings: [],
    lintRequested: false,
    limitations: [],
    assessed: { fak: true, okf: true },
  };
  assert.equal(evaluate(evidence, "test").summary.conformance, "CONFORMANT");

  // Each case isolates one prerequisite so that normativeComplete alone
  // cannot make the final report conformant.
  const gaps = {
    scope: { scope: undefined },
    policy: { policy: undefined },
    limitation: { limitations: [{ capability: "FAK", reason: "Required evidence unavailable" }] },
    operationalFailure: { findings: [{ key: "read", message: "Required read failed" }] },
    intent: { lintRequested: undefined },
  };
  for (const [reason, gap] of Object.entries(gaps)) {
    const partial = { ...evidence, ...gap };
    const { complete, conformance, policyPassed, exitCode } = evaluate(partial, "test").summary;
    assert.deepEqual({ complete, conformance, policyPassed, exitCode }, {
      complete: false, conformance: "UNDETERMINED", policyPassed: false, exitCode: 2,
    }, reason);

    partial.findings = [...partial.findings, { key: "structure", message: "Established violation" }];
    const withViolation = evaluate(partial, "test").summary;
    assert.equal(withViolation.conformance, "NONCONFORMANT", reason);
    assert.equal(withViolation.complete, false, reason);
    assert.equal(withViolation.policyPassed, false, reason);
    assert.equal(withViolation.exitCode, 2, reason);
  }
});

test("FAK identity preserves opaque Unicode and decodes only address components", async () => {
  const { addressedUnit, identity } = await import("../dist/identity.js");
  assert.equal(identity("descriptor.a.b%20"), "a.b%20");
  assert.equal(identity("descriptor.É"), "É");
  assert.notEqual(identity("descriptor.É"), identity("descriptor.E\u0301"));
  assert.equal(identity("bad descriptor.test"), undefined);
  assert.equal(identity("label.\uD800"), undefined);
  assert.equal(addressedUnit("REGISTRY.r.a/BaSe.b.valid/UNIT.u.ops%2fitem%252F"), "ops/item%2F");
  assert.equal(addressedUnit("base.b.invalid%FF/unit.u.ok"), undefined);
  assert.equal(addressedUnit("base.b.valid/unit.u.trailing#"), undefined);
});

test("Markdown aggregate budget exhaustion keeps independent native findings without a false violation", async (t) => {
  const { mkdtempSync, writeFileSync, openSync, closeSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { readMarkdownBody, assessOkfConcept } = await import("../dist/okf-assessment.js");
  const directory = mkdtempSync(join(tmpdir(), "fak-markdown-budget-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = join(directory, "body.md");
  writeFileSync(path, "Some body");
  const fd = openSync(path, "r");
  try {
    const body = readMarkdownBody(fd, 0, { remainingBytes: 0, structureBytes: 1024 });
    const evidence = { findings: [], limitations: [] };
    assessOkfConcept({ type: "Procedure" }, body, evidence);
    assert.equal(evidence.findings.length, 0);
    assert.equal(evidence.limitations.length, 1);
    assessOkfConcept({ type: "Procedure", resource: "bad%zz" }, body, evidence);
    assert.equal(evidence.findings.length, 1);
    assert.equal(evidence.findings[0].key, "okfUri");
  } finally {
    closeSync(fd);
  }
});

test("FR-02 exact byte budgets preserve UTF-8 boundaries without reading beyond the aggregate allowance", async (t) => {
  const { mkdtempSync, writeFileSync, openSync, closeSync, rmSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { markdownBudget, readMarkdownBody } = await import("../dist/okf-assessment.js");
  const directory = mkdtempSync(join(tmpdir(), "fak-markdown-exact-"));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const path = join(directory, "body.md");
  writeFileSync(path, "é");
  const fd = openSync(path, "r");
  try {
    const budget = markdownBudget({ markdownStructureBytes: 2, collectionMarkdownBytes: 2 });
    assert.deepEqual(readMarkdownBody(fd, 0, budget), { kind: "decoded", text: "é" });
    assert.equal(budget.remainingBytes, 0);
    assert.deepEqual(readMarkdownBody(fd, 0, budget), { kind: "limited" });
    assert.deepEqual(readMarkdownBody(fd, 0,
      markdownBudget({ markdownStructureBytes: 2, collectionMarkdownBytes: 1 })), { kind: "limited" });
    assert.deepEqual(readMarkdownBody(fd, 0,
      markdownBudget({ markdownStructureBytes: 1, collectionMarkdownBytes: 2 })), { kind: "decoded" });
  } finally {
    closeSync(fd);
  }
});

test("FR-02 explicit configuration is loaded once before dependent reads and reused for policy", async (t) => {
  const { default: fs } = await import("node:fs");
  const { syncBuiltinESMExports } = await import("node:module");
  const { tmpdir } = await import("node:os");
  const { join } = await import("node:path");
  const { assess } = await import("../dist/assessment.js");
  const { manifest } = await import("../test-support/fixture.mjs");
  const directory = fs.realpathSync.native(fs.mkdtempSync(join(tmpdir(), "fak-operator-once-")));
  t.after(() => fs.rmSync(directory, { recursive: true, force: true }));
  fs.mkdirSync(join(directory, "catalog"));
  const candidate = join(directory, "knowledge.md");
  const config = join(directory, "operator.yml");
  fs.writeFileSync(candidate, manifest({ body: "A body with [bad](bad%zz)" }));
  fs.writeFileSync(config, `limits: {markdownStructureBytes: 1}
validate: {suppress: [${diagnostics.okfUri.code}]}`);
  // Production opens resolved native paths. Windows may expand a temporary
  // directory's short spelling, so compare the same observed destinations.
  const configDestination = fs.realpathSync.native(config);
  const candidateDestination = fs.realpathSync.native(candidate);
  const open = fs.openSync;
  let configReads = 0;
  let changed = false;
  t.mock.method(fs, "openSync", (path, ...args) => {
    if (path === configDestination) configReads++;
    if (path === candidateDestination && !changed) {
      assert.equal(configReads, 1);
      fs.writeFileSync(config, "limits: {markdownStructureBytes: 99999999}");
      changed = true;
    }
    return open(path, ...args);
  });
  syncBuiltinESMExports();
  try {
    const evidence = { findings: [], limitations: [], lintRequested: false };
    assess({ basePath: directory, config }, evidence);
    assert.equal(configReads, 1);
    assert.equal(changed, true);
    assert.equal(evidence.policy.mode, "EXPLICIT");
    assert.ok(evidence.policy.suppressedCodes.has(diagnostics.okfUri.code));
    assert.ok(evidence.limitations.some(({ capability }) => capability === "OKF"));
    assert.equal(evidence.findings.length, 0);
  } finally {
    t.mock.restoreAll();
    syncBuiltinESMExports();
  }
});

test("capabilities retain independent evidence and an unstarted stage cannot complete", () => {
  const evidence = {
    scope: { kind: "LOCAL_BASE", description: "Synthetic scope" },
    policy: selectPolicy("STRICT", false, undefined, { findings: [] }),
    findings: [], lintRequested: false,
    assessed: { fak: true, okf: true },
    limitations: [{ capability: "FAK", reason: "Reverse designation is unconfirmed" }],
  };
  let result = evaluate(evidence, "test");
  assert.equal(result.capabilities.fak.status, "UNCONFIRMED");
  assert.equal(result.capabilities.okf.status, "COMPLETE");
  assert.equal(result.summary.exitCode, 2);
  evidence.limitations = [];
  evidence.assessed.okf = false;
  result = evaluate(evidence, "test");
  assert.equal(result.capabilities.fak.status, "COMPLETE");
  assert.equal(result.capabilities.okf.status, "UNCONFIRMED");
  assert.equal(result.summary.conformance, "UNDETERMINED");
});

test("LINT-012: an interrupted eligible pass retains completed validation and reliable lint detections", () => {
  const evidence = {
    scope: { kind: "LOCAL_BASE", description: "Synthetic scope" },
    policy: selectPolicy("STRICT", false, undefined, { findings: [] }),
    findings: [], limitations: [], lintRequested: true, assessed: { fak: true, okf: true },
  };
  // Interrupt the pass after a reliable finding without needing to exhaust
  // resources or change the normative fixture and its availability.
  const candidates = {
    *[Symbol.iterator]() {
      yield { kind: "emptyIndex", location: { path: "index.md" } };
      throw new Error("Synthetic lint interruption");
    },
  };
  assessLint(evidence, candidates);
  const report = evaluate(evidence, "test");
  assert.deepEqual(
    [report.summary.conformance, report.summary.complete, report.summary.policyPassed, report.summary.exitCode],
    ["CONFORMANT", false, false, 2],
  );
  assert.deepEqual(Object.values(report.capabilities).map(({ status }) => status),
    ["COMPLETE", "COMPLETE", "UNCONFIRMED"]);
  assert.deepEqual(report.limitations, [{ capability: "LINT", reason: report.capabilities.lint.reason }]);
  assert.equal(report.occurrences[0].code, diagnostics.lintEmptyIndex.code);
});

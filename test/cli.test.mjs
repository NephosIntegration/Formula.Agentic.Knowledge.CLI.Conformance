/**
 * Built-executable tests for the foundation OpenSpec scenarios. Use real
 * local fixtures and validate every JSON report with the proposed contract.
 * Platform-specific tests distinguish unavailable setup from actual results.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, renameSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { Ajv2020 } from "ajv/dist/2020.js";
import { diagnostics } from "../dist/diagnostics.js";
import { limits } from "../dist/limits.js";
import { inDirectory, inRegularFile, InputError } from "../dist/local-input.js";
import { manifest } from "../test-support/fixture.mjs";

const linux = process.platform === "linux";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const schema = JSON.parse(readFileSync(new URL("../docs/requirements/report/report.schema.json", import.meta.url), "utf8"));
// The existing draft contains a conditional without local type annotations.
const validate = new Ajv2020({ strict: false, allErrors: true }).compile(schema);

/** Register cleanup for each synthetic base so the checkout receives no writes. */
function fixture(context) {
  const path = realpathSync(mkdtempSync(join(tmpdir(), "fak-test-")));
  context.after(() => rmSync(path, { recursive: true, force: true }));
  return path;
}

/** Invoke the built file without a shell or inherited development options. */
function invoke(cwd, ...args) {
  const result = spawnSync(process.execPath, [cli, ...args], {
    cwd, encoding: "utf8", timeout: 10_000,
    env: { ...process.env, NODE_OPTIONS: "" },
  });
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  assert.equal(result.stderr, "");
  return result;
}

/** Require a single valid JSON document, coherent count groups and matching exit. */
function json(cwd, ...args) {
  const process = invoke(cwd, ...args, "--json");
  const report = JSON.parse(process.stdout);
  assert.ok(validate(report), JSON.stringify(validate.errors));
  const { summary, occurrences } = report;
  assert.equal(process.status, 2);
  assert.equal(process.status, summary.exitCode);
  assert.equal(summary.complete, false);
  assert.equal(summary.policyPassed, false);
  assert.equal(summary.total.detected, occurrences.length);
  assert.equal(summary.total.suppressed, occurrences.filter(({ suppressed }) => suppressed).length);
  for (const dimension of ["byType", "byCategory", "bySeverity", "byCode"]) {
    for (const field of ["detected", "suppressed", "reported"]) {
      const count = Object.values(summary[dimension]).reduce((sum, value) => sum + value[field], 0);
      assert.equal(count, summary.total[field], `${dimension}/${field}`);
    }
  }
  return report;
}

const hasCode = (report, key) => report.occurrences.some(({ code }) => code === diagnostics[key].code);

test("informational requests require no base and startup errors keep JSON stdout clean", (t) => {
  const cwd = fixture(t);
  const help = invoke(cwd, "--help");
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: fak-conform/);
  assert.doesNotMatch(help.stdout, /--lint|--verbose/);
  assert.equal(invoke(cwd, "--version").status, 0);

  for (const args of [["validate"], ["--lint"], ["--verbose"], ["--bogus"], ["--base-path="],
    ["--strict", "--config", "private.yml"]]) {
    const report = json(cwd, ...args);
    assert.ok(hasCode(report, "invocation"));
    assert.equal(report.scope, undefined);
    assert.equal(report.policy, undefined);
  }
  const missing = invoke(cwd, "--json", "--base-path");
  assert.equal(missing.status, 2);
  assert.match(JSON.parse(missing.stdout).occurrences[0].message, /required value/);
  assert.doesNotMatch(invoke(cwd, "--", "--json").stdout, /^\{/u);
  assert.doesNotMatch(invoke(cwd, "--bogus", "--base-path", "--json").stdout, /^\{/u);
});

test("platform safe-read boundary is explicit", { skip: linux }, (t) => {
  const cwd = fixture(t);
  writeFileSync(join(cwd, "knowledge.md"), manifest());
  const report = json(cwd);
  assert.ok(hasCode(report, "root"));
  assert.equal(report.scope, undefined);
  assert.match(report.occurrences[0].message, /no-follow/u);
});

test("root selection, exact spelling and candidate-only read", { skip: !linux }, (t) => {
  const cwd = fixture(t);
  const child = join(cwd, "child");
  const missing = join(cwd, "missing");
  mkdirSync(child);
  mkdirSync(missing);
  const original = manifest({ body: "x".repeat(limits.frontmatterBytes + 4096) });
  writeFileSync(join(cwd, "knowledge.md"), original);
  writeFileSync(join(child, "knowledge.md"), manifest({ id: "broken identifier" }));
  writeFileSync(join(missing, "Knowledge.md"), manifest());
  writeFileSync(join(cwd, "ignored.bin"), Buffer.from([0xff, 0x00]));

  const result = json(cwd);
  assert.equal(result.scope.basePath, ".");
  assert.equal(result.occurrences.length, 0);
  assert.equal(result.summary.conformance, "UNDETERMINED");
  assert.equal(result.specification.sourceRevision, "0962e6bb4262ec9ab33f74cfdd971e1fc821ec92");
  assert.equal(result.capabilities.fak.status, "UNCONFIRMED");
  assert.equal(result.capabilities.okf.status, "UNCONFIRMED");
  assert.deepEqual(readdirSync(cwd).sort(), ["child", "ignored.bin", "knowledge.md", "missing"]);
  assert.equal(readFileSync(join(cwd, "knowledge.md"), "utf8"), original);

  const override = json(cwd, "--base-path", "child");
  assert.equal(override.scope.basePath, "child");
  assert.equal(override.summary.conformance, "NONCONFORMANT");
  assert.equal(json(cwd, "--base-path", child).scope.basePath, undefined);
  assert.ok(hasCode(json(missing), "missing"));
  assert.ok(hasCode(json(cwd, "--base-path", "unknown"), "root"));
});

test("read boundary declines file/directory links, dangling links and observed changes", { skip: !linux }, (t) => {
  const cwd = fixture(t);
  const outside = fixture(t);
  const source = join(outside, "file.md");
  const candidate = join(cwd, "knowledge.md");
  writeFileSync(source, manifest());
  for (const target of [source, join(outside, "absent"), join(cwd, "internal.md")]) {
    if (target.endsWith("internal.md")) writeFileSync(target, manifest());
    symlinkSync(target, candidate);
    const report = json(cwd);
    assert.ok(hasCode(report, "read"));
    assert.ok(!hasCode(report, "missing"));
    assert.equal(report.specification, undefined);
    rmSync(candidate);
  }
  symlinkSync(outside, join(cwd, "directory"));
  assert.ok(hasCode(json(cwd, "--base-path", "directory"), "root"));
  mkdirSync(join(outside, "inside"));
  assert.ok(hasCode(json(cwd, "--base-path", "directory/inside"), "root"));

  // Mutate a synthetic entry inside a controlled callback to exercise the
  // deterministic post-read check without racing against wall-clock timing.
  writeFileSync(candidate, manifest());
  assert.throws(() => inDirectory(cwd, (parent) => inRegularFile(parent, cwd, "knowledge.md", () => {
    renameSync(candidate, join(cwd, "previous.md"));
    writeFileSync(candidate, manifest({ id: "base.changed" }));
    return "stale evidence";
  })), (error) => error instanceof InputError && error.kind === "changed");
});

test("denied input stays unconfirmed and a linked config is refused", { skip: !linux }, (t) => {
  const cwd = fixture(t);
  const candidate = join(cwd, "knowledge.md");
  writeFileSync(candidate, manifest());
  const config = join(cwd, "policy.yml");
  writeFileSync(config, "{}");
  symlinkSync(config, join(cwd, "link.yml"));
  const refused = json(cwd, "--config", "link.yml");
  assert.ok(hasCode(refused, "config"));
  assert.equal(refused.policy, undefined);
  assert.equal(refused.specification.contractVersion, "0.1.0-draft.1");

  chmodSync(candidate, 0o000);
  t.after(() => { if (existsSync(candidate)) chmodSync(candidate, 0o600); });
  if (process.getuid() === 0) {
    t.diagnostic("Permission-denied fixture unavailable under a privileged user.");
  } else {
    const denied = json(cwd);
    assert.ok(hasCode(denied, "read"));
    assert.ok(!hasCode(denied, "missing"));
    assert.equal(denied.specification, undefined);
  }
});

test("manifest version, malformed YAML and bounded inputs have distinct outcomes", { skip: !linux }, (t) => {
  const cwd = fixture(t);
  const candidate = join(cwd, "knowledge.md");
  const check = (text) => { writeFileSync(candidate, text); return json(cwd, "--strict"); };
  assert.equal(check(manifest().replaceAll("\n", "\r\n")).occurrences.length, 0);
  for (const version of ["1.0.0-rc.1+build", "1.0.0-01a", '"1.0.0+01"']) {
    const unsupported = check(manifest({ version }));
    assert.ok(hasCode(unsupported, "unsupported"));
    assert.equal(unsupported.summary.conformance, "UNDETERMINED");
    assert.equal(unsupported.specification.sourceRevision, undefined);
  }
  for (const version of ["01.0.0", "1.0.0-01", "1.0", '""']) {
    assert.ok(hasCode(check(manifest({ version })), "version"));
  }
  for (const extra of ["  catalog: repeated", "  attributes: [", "  attributes: !bad thing",
    "  attributes: { numeric: .nan }", "  attributes: { cycle: &anchor [*anchor] }"]) {
    assert.ok(hasCode(check(manifest({ extra })), "yaml"), extra);
  }
  assert.ok(hasCode(check("ordinary Markdown"), "missing"));
  assert.ok(hasCode(check("---\nunfinished"), "read"));
  assert.ok(hasCode(check(manifest({ extra: `  #${"x".repeat(limits.frontmatterBytes)}` })), "read"));
  assert.ok(hasCode(check(manifest({ extra: `  attributes: { deep: ${"[".repeat(limits.yamlDepth + 9)}0${"]".repeat(limits.yamlDepth + 9)} }` })), "read"));
  assert.ok(hasCode(check(manifest({ extra: `  attributes: { repeated: [${"0,".repeat(limits.yamlValues)}0] }` })), "read"));
  assert.ok(hasCode(check(manifest({ extra: "  title: duplicated" })), "envelope"));
  writeFileSync(candidate, Buffer.concat([Buffer.from("---\n"), Buffer.from([0xff]), Buffer.from("\n---")]));
  assert.ok(hasCode(json(cwd, "--strict"), "read"));
});

test("numeric limitations preserve independent violations and reliable policy", { skip: !linux }, (t) => {
  const cwd = fixture(t);
  writeFileSync(join(cwd, "knowledge.md"), manifest({
    id: "invalid-id",
    extra: "  attributes: { unrepresentable: 9007199254740993 }",
  }));
  const report = json(cwd);
  assert.ok(hasCode(report, "precision"));
  assert.ok(hasCode(report, "structure"));
  assert.equal(report.summary.conformance, "NONCONFORMANT");
  assert.equal(report.policy.mode, "EMBEDDED");
  writeFileSync(join(cwd, "knowledge.md"), manifest({
    extra: "  attributes: { exactlyRepresentable: 9007199254740992, fraction: 0.125 }",
  }));
  assert.equal(json(cwd).occurrences.length, 0);
});

test("policy modes replace or bypass embedded suppression without deleting a violation", { skip: !linux }, (t) => {
  const cwd = fixture(t);
  const candidate = join(cwd, "knowledge.md");
  const cfg = join(cwd, "policy.yml");
  const suppression = `validate: { suppress: [${diagnostics.structure.code}] }`;
  writeFileSync(candidate, manifest({ id: "not valid", extra: `  attributes: { fak-conform: { ${suppression} } }` }));

  const embedded = json(cwd);
  assert.equal(embedded.policy.mode, "EMBEDDED");
  assert.equal(embedded.summary.conformance, "NONCONFORMANT");
  assert.equal(embedded.summary.total.suppressed, 1);
  assert.doesNotMatch(invoke(cwd).stdout, new RegExp(diagnostics.structure.code));
  assert.match(invoke(cwd, "--strict").stdout, new RegExp(diagnostics.structure.code));

  writeFileSync(cfg, "{}");
  const explicit = json(cwd, "--config", "policy.yml");
  assert.equal(explicit.policy.mode, "EXPLICIT");
  assert.equal(explicit.summary.total.suppressed, 0);
  writeFileSync(cfg, suppression);
  assert.equal(json(cwd, "--config", "policy.yml").summary.total.suppressed, 1);

  for (const invalid of ["[", "common: []", "", "#".repeat(limits.configBytes + 1),
    `common: { suppress: [${diagnostics.config.code}] }`]) {
    writeFileSync(cfg, invalid);
    const report = json(cwd, "--config", "policy.yml");
    assert.ok(hasCode(report, "config"));
    assert.ok(hasCode(report, "structure"));
    assert.equal(report.policy, undefined);
  }

  writeFileSync(candidate, manifest({ extra: "  attributes: { fak-conform: { validate: [] } }" }));
  assert.ok(hasCode(json(cwd), "config"));
  assert.equal(json(cwd, "--strict").occurrences.length, 0);
  writeFileSync(cfg, "common: { suppress: [FAK-COMMON-ADVISORY-NOT_REGISTERED] }");
  const warning = json(cwd, "--config", "policy.yml", "--fail-on-warnings");
  assert.ok(hasCode(warning, "unknownSuppression"));
  assert.equal(warning.occurrences[0].severity, "WARNING");
  assert.equal(warning.policy.failOnWarnings, true);
});

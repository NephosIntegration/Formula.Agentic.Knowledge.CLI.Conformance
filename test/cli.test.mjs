/**
 * Built-executable tests for the foundation OpenSpec scenarios. Use real
 * local fixtures and validate every JSON report with the proposed contract.
 * Platform-specific tests distinguish unavailable setup from actual results.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  appendFileSync, chmodSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { Ajv2020 } from "ajv/dist/2020.js";
import { diagnostics } from "../dist/diagnostics.js";
import { limits } from "../dist/limits.js";
import { readManifest, selectDirectory, InputError } from "../dist/local-input.js";
import { manifest } from "../test-support/fixture.mjs";

const windows = process.platform === "win32";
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

test("root selection, exact spelling and candidate-only read", (t) => {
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

test("an operator-selected directory alias scopes assessment to its resolved directory", (t) => {
  const cwd = fixture(t);
  const target = fixture(t);
  writeFileSync(join(target, "knowledge.md"), manifest());
  writeFileSync(join(cwd, "knowledge.md"), manifest({ id: "wrong root" }));
  // Windows supports directory junctions independently of file symlinks.
  symlinkSync(target, join(cwd, "selected"), windows ? "junction" : "dir");
  const result = json(cwd, "--base-path", "selected");
  assert.equal(result.scope.basePath, "selected");
  assert.equal(result.specification.contractVersion, "0.1.0-draft.1");
  assert.equal(result.occurrences.length, 0);
});

/** Detect fixture privilege separately from assessment. Surface skips in CI. */
function fixtureUnavailable(context, reason) {
  if (process.env.GITHUB_ACTIONS === "true") console.log(`::warning::${reason}`);
  context.skip(reason);
}

test("file aliases preserve root scope and unresolved routes stay unconfirmed", (t) => {
  const cwd = fixture(t);
  const outside = fixture(t);
  const nested = join(cwd, "child");
  mkdirSync(nested);
  const candidate = join(cwd, "knowledge.md");
  const internal = join(cwd, "manifest.md");
  const external = join(outside, "manifest.md");
  const child = join(nested, "knowledge.md");
  writeFileSync(internal, manifest());
  // Use known schema errors as evidence that an unrelated file was not assessed.
  for (const target of [external, child]) writeFileSync(target, manifest({ id: "outside root" }));
  try {
    symlinkSync(internal, candidate, "file");
  } catch (error) {
    if (windows && ["EPERM", "EACCES", "ENOSYS"].includes(error.code)) {
      fixtureUnavailable(t, "Windows runner could not create a file symlink.");
      return;
    }
    throw error;
  }

  const allowed = json(cwd);
  assert.equal(allowed.specification.contractVersion, "0.1.0-draft.1");
  assert.equal(allowed.occurrences.length, 0);
  rmSync(candidate);
  for (const target of [external, child, join(cwd, "absent.md")]) {
    symlinkSync(target, candidate, "file");
    const report = json(cwd);
    assert.ok(hasCode(report, "read"));
    assert.ok(!hasCode(report, "missing"));
    assert.ok(!hasCode(report, "structure"));
    assert.equal(report.specification, undefined);
    rmSync(candidate);
  }

  const cycle = join(cwd, "cycle.md");
  symlinkSync(candidate, cycle, "file");
  symlinkSync(cycle, candidate, "file");
  assert.ok(hasCode(json(cwd), "read"));
  rmSync(candidate);

  const config = join(outside, "operator.yml");
  writeFileSync(candidate, manifest());
  writeFileSync(config, "{}");
  // Unlike an artifact locator, this path is explicitly selected by the operator.
  symlinkSync(config, join(cwd, "policy.yml"), "file");
  assert.equal(json(cwd, "--config", "policy.yml").policy.mode, "EXPLICIT");
});

test("unexpected file type and observed file changes leave evidence unconfirmed", (t) => {
  const cwd = fixture(t);
  const candidate = join(cwd, "knowledge.md");
  mkdirSync(candidate);
  assert.ok(hasCode(json(cwd), "read"));
  rmSync(candidate, { recursive: true });
  writeFileSync(candidate, manifest());

  // Append inside the callback to exercise a deterministic metadata change.
  assert.throws(() => readManifest(selectDirectory(cwd), () => {
    appendFileSync(candidate, "\nchanged content");
    return "stale evidence";
  }), (error) => error instanceof InputError && error.kind === "changed");
});

test("OS-denied manifest reads stay unconfirmed", (t) => {
  const cwd = fixture(t);
  const candidate = join(cwd, "knowledge.md");
  writeFileSync(candidate, manifest());
  if (windows) {
    // Restrict only the synthetic file for the current account. The containing
    // directory remains enumerable so the exact entry is still visible.
    // Git Bash can put GNU whoami.exe ahead of Windows whoami.exe on PATH.
    const systemRoot = process.env.SystemRoot;
    if (!systemRoot) {
      fixtureUnavailable(t, "Windows runner did not expose its system directory for ACL tools.");
      return;
    }
    const accountTool = join(systemRoot, "System32", "whoami.exe");
    const aclTool = join(systemRoot, "System32", "icacls.exe");
    const owner = spawnSync(accountTool, ["/user", "/fo", "csv", "/nh"], { encoding: "utf8" });
    const sid = owner.stdout?.match(/S-1-(?:[0-9]+-)*[0-9]+/u)?.[0];
    if (!sid) {
      fixtureUnavailable(t, "Windows runner could not identify its account SID for the denied-read fixture.");
      return;
    }
    const acl = spawnSync(aclTool, [candidate, "/deny", `*${sid}:R`], { encoding: "utf8" });
    if (acl.status !== 0) {
      fixtureUnavailable(t, `Windows runner could not provision a denied-read ACL (icacls status ${acl.status}).`);
      return;
    }
    try {
      // An ACL command can report success even when effective access is
      // still available to the runner. Verify the fixture before invoking.
      let deniedByHost = false;
      try {
        readFileSync(candidate);
      } catch (error) {
        if (!["EACCES", "EPERM"].includes(error.code)) throw error;
        deniedByHost = true;
      }
      if (!deniedByHost) {
        fixtureUnavailable(t, "Windows runner retained read access after the fixture ACL change.");
        return;
      }
      const denied = json(cwd);
      assert.ok(hasCode(denied, "read"));
      assert.ok(!hasCode(denied, "missing"));
      assert.equal(denied.specification, undefined);
    } finally {
      assert.equal(spawnSync(aclTool, [candidate, "/remove:d", `*${sid}`]).status, 0);
    }
    return;
  }
  if (process.getuid() === 0) {
    fixtureUnavailable(t, "Privileged runner cannot verify mode-bit read denial.");
    return;
  }
  chmodSync(candidate, 0o000);
  try {
    assert.throws(() => readFileSync(candidate), { code: "EACCES" });
    const denied = json(cwd);
    assert.ok(hasCode(denied, "read"));
    assert.ok(!hasCode(denied, "missing"));
    assert.equal(denied.specification, undefined);
  } finally {
    chmodSync(candidate, 0o600);
  }
});

test("manifest version, malformed YAML and bounded inputs have distinct outcomes", (t) => {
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

test("numeric limitations preserve independent violations and reliable policy", (t) => {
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
    extra: "  attributes: { exactlyRepresentable: 9007199254740992, fraction: 0.1 }",
  }));
  assert.equal(json(cwd).occurrences.length, 0);

  // Magnitude is unavailable but a numeric ID still violates the string type.
  writeFileSync(join(cwd, "knowledge.md"), manifest({ id: "9007199254740993" }));
  const numberAsId = json(cwd);
  assert.ok(hasCode(numberAsId, "precision"));
  assert.ok(hasCode(numberAsId, "structure"));
  assert.equal(numberAsId.summary.conformance, "NONCONFORMANT");

  writeFileSync(join(cwd, "knowledge.md"), manifest({ version: "1e400" }));
  const numberAsVersion = json(cwd);
  assert.ok(hasCode(numberAsVersion, "version"));
  assert.equal(numberAsVersion.specification, undefined);
});

test("diagnostics identify schema fields and configuration failures without echoing private input", (t) => {
  const cwd = fixture(t);
  const privateText = "private-test-content";
  const candidate = join(cwd, "knowledge.md");
  writeFileSync(candidate, manifest({ id: privateText, extra: `  ${privateText}: sensitive` }));
  const config = join(cwd, privateText, "operator.yml");
  const result = json(cwd, "--base-path", cwd, "--config", config);
  const messages = result.occurrences.map(({ message }) => message).join("\n");
  assert.match(messages, /Manifest field "id".*descriptor and identity/u);
  assert.match(messages, /unsupported property/u);
  assert.match(messages, /Operator configuration.*destination could not be found/u);
  assert.doesNotMatch(messages, /schemaPath|\$defs/u);
  assert.ok(!JSON.stringify(result).includes(privateText));
  assert.ok(!JSON.stringify(result).includes(JSON.stringify(cwd).slice(1, -1)));
  assert.ok(!invoke(cwd, "--config", config).stdout.includes(privateText));
});

test("policy modes replace or bypass embedded suppression without deleting a violation", (t) => {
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

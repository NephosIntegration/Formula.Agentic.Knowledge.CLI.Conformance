/**
 * Built-executable tests for the foundation and selected-base assessment. Use real
 * local fixtures and validate every JSON report with the proposed contract.
 * Platform-specific tests distinguish unavailable setup from actual results.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  appendFileSync, chmodSync, linkSync, mkdirSync, mkdtempSync, readFileSync, readdirSync,
  realpathSync, rmSync, symlinkSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { Ajv2020 } from "ajv/dist/2020.js";
import { diagnostics } from "../dist/diagnostics.js";
import { limits } from "../dist/limits.js";
import { readManifest, readResolvedFile, selectDirectory, InputError } from "../dist/local-input.js";
import { managedEntry, managedSource, manifest, markdown } from "../test-support/fixture.mjs";

const windows = process.platform === "win32";
const cli = fileURLToPath(new URL("../dist/cli.js", import.meta.url));
const schema = JSON.parse(readFileSync(new URL("../docs/requirements/report/report.schema.json", import.meta.url), "utf8"));
// The existing draft contains a conditional without local type annotations.
const validate = new Ajv2020({ strict: false, allErrors: true }).compile(schema);

/** Register cleanup for each synthetic base so the checkout receives no writes. */
function fixture(context) {
  const path = realpathSync(mkdtempSync(join(tmpdir(), "fak-test-")));
  context.after(() => rmSync(path, { recursive: true, force: true }));
  mkdirSync(join(path, "catalog"));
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
  assert.equal(process.status, summary.exitCode);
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
  assert.match(help.stdout, /--lint/u);
  assert.match(help.stdout, /--verbose/u);
  assert.equal(invoke(cwd, "--version").status, 0);

  for (const args of [["validate"], ["lint"], ["--fix"], ["--bogus"], ["--base-path="],
    ["--source-root="], ["--strict", "--config", "private.yml"]]) {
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
  assert.equal(result.specification.sourceRevision, "2f1719c4ef6b740ec09335633ca76e1d126ebd4a");
  assert.equal(result.capabilities.fak.status, "UNCONFIRMED");
  assert.equal(result.capabilities.okf.status, "UNCONFIRMED");
  assert.deepEqual(readdirSync(cwd).sort(), ["catalog", "child", "ignored.bin", "knowledge.md", "missing"]);
  assert.equal(readFileSync(join(cwd, "knowledge.md"), "utf8"), original);

  const override = json(cwd, "--base-path", "child");
  assert.equal(override.scope.basePath, "child");
  assert.equal(override.summary.conformance, "NONCONFORMANT");
  assert.equal(json(cwd, "--base-path", child).scope.basePath, undefined);
  assert.ok(hasCode(json(missing), "manifestEntry"));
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
  const original = manifest({ catalog: ".", extra: "x-fak-catalog-entry: { id: unit.manifest }" });
  writeFileSync(internal, original);
  // Use known schema errors as evidence that an unrelated file was not assessed.
  writeFileSync(external, manifest({ id: "outside root" }));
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
  assert.equal(allowed.specification?.contractVersion, "0.1.0-draft.1", JSON.stringify(allowed.occurrences));
  assert.equal(allowed.occurrences.length, 0);
  // NAME-10 validates the content independently once the alias is accepted.
  for (const [text, key] of [
    [original.replace("type: Knowledge Base", "type: Note"), "envelope"],
    ["Only ordinary Markdown", "envelope"],
    [manifest({ id: "invalid id" }), "structure"],
  ]) {
    writeFileSync(internal, text);
    const malformed = json(cwd);
    assert.ok(hasCode(malformed, key));
    assert.ok(!hasCode(malformed, "manifestEntry"));
  }
  rmSync(candidate);
  writeFileSync(child, manifest({ id: "outside root" }));
  for (const target of [external, child, join(cwd, "absent.md")]) {
    symlinkSync(target, candidate, "file");
    const report = json(cwd);
    assert.ok(hasCode(report, "read"));
    assert.deepEqual([report.summary.conformance, report.summary.complete, report.summary.policyPassed, report.summary.exitCode],
      ["UNDETERMINED", false, false, 2]);
    assert.ok(!hasCode(report, "manifestEntry"));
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
  assert.ok(hasCode(json(cwd), "manifestEntry"));
  rmSync(candidate, { recursive: true });
  writeFileSync(candidate, manifest());

  // Append inside the callback to exercise a deterministic metadata change.
  assert.throws(() => readManifest(selectDirectory(cwd), () => {
    appendFileSync(candidate, "\nchanged content");
    return "stale evidence";
  }), (error) => error instanceof InputError && error.kind === "changed");
});

/**
 * A normal suite can run on a host that cannot provision permission fixtures.
 * Set FAK_REQUIRE_PERMISSION_DENIAL=1 when a skipped permission check must
 * fail the evidence run. Other platform skips are independent.
 */
function permissionFixtureUnavailable(t, reason) {
  assert.notEqual(process.env.FAK_REQUIRE_PERMISSION_DENIAL, "1", reason);
  fixtureUnavailable(t, reason);
}

/**
 * Provision a read denial on one newly created synthetic file and undo it
 * even if assessment fails. A separate open from this process must show an
 * OS permission error before the callback starts the CLI with the same token.
 */
function denyRead(t, candidate, verify) {
  if (windows) {
    // Deny the read-data right on this synthetic file for the well-known
    // Everyone SID. It avoids localized names and differences between the
    // account reported by whoami and the token used to open the fixture.
    const systemRoot = process.env.SystemRoot;
    if (!systemRoot) {
      permissionFixtureUnavailable(t, "Windows runner did not expose its system directory for ACL tools.");
      return;
    }
    const aclTool = join(systemRoot, "System32", "icacls.exe");
    const everyone = "*S-1-1-0";
    const acl = spawnSync(aclTool, [candidate, "/deny", `${everyone}:(RD)`], { encoding: "utf8" });
    if (acl.status !== 0) {
      permissionFixtureUnavailable(t, `Windows runner could not provision a denied-read ACL (icacls status ${acl.status}).`);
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
        permissionFixtureUnavailable(t, "Windows runner retained read access after the fixture ACL change.");
        return;
      }
      verify();
    } finally {
      assert.equal(spawnSync(aclTool, [candidate, "/remove:d", everyone]).status, 0);
    }
    return;
  }
  if (process.getuid() === 0) {
    permissionFixtureUnavailable(t, "Privileged runner cannot verify mode-bit read denial.");
    return;
  }
  chmodSync(candidate, 0o000);
  try {
    assert.throws(() => readFileSync(candidate), { code: "EACCES" });
    verify();
  } finally {
    chmodSync(candidate, 0o600);
  }
}

test("OS-denied manifest reads stay unconfirmed", (t) => {
  const cwd = fixture(t);
  const candidate = join(cwd, "knowledge.md");
  writeFileSync(candidate, manifest());
  denyRead(t, candidate, () => {
    const report = json(cwd);
    assert.ok(hasCode(report, "read"));
    assert.ok(!hasCode(report, "manifestEntry"));
    assert.equal(report.specification, undefined);
  });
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
  assert.ok(hasCode(check("ordinary Markdown"), "envelope"));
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

/** Write a fixture under a synthetic base and return its host-native path. */
function put(root, route, text) {
  const path = join(root, route);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
  return path;
}

/** Build a role-specific entry without touching the declared base target. */
function targetEntry(id, address, role = "reference") {
  return markdown(["type: Catalog Entry", "title: Fixture", "description: Route declaration",
    "x-fak-catalog-entry:", `  id: ${JSON.stringify(id)}`, `  type: ${role}`,
    "  target:", `    address: ${JSON.stringify(address)}`]);
}

/** Collect the chosen artifact role without relying on filesystem traversal order. */
function paths(report, key, reference = "location") {
  return report.occurrences.filter(({ code }) => code === diagnostics[key].code)
    .map((occurrence) => occurrence[reference]?.path).sort();
}

/**
 * RPT-004 resolves two spellings of one source path. The location follows
 * the inspected document, while each catalog context identifies one comparison.
 */
test("CLI-D030 / RPT-004: shared mismatches identify one source and two catalog contexts", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/source.md", managedSource("source.changed"));
  put(cwd, "catalog/first.md", managedEntry({ id: "unit.first" }));
  put(cwd, "catalog/second.md", managedEntry({ id: "unit.second", location: "docs/./source.md" }));
  // This continuity finding is independent of the source and must survive.
  put(cwd, "catalog/redirect.md", targetEntry("unit.redirect", "base.base.example/unit.unit.changed", "redirect"));

  const report = json(cwd);
  const mismatches = report.occurrences.filter(({ code }) => code === diagnostics.sourceMismatch.code);
  assert.equal(mismatches.length, 2);
  assert.deepEqual(paths(report, "sourceMismatch", "context"), ["catalog/first.md", "catalog/second.md"]);
  assert.deepEqual(paths(report, "continuity"), ["catalog/redirect.md"]);
  assert.deepEqual(paths(report, "orphan"), ["docs/source.md"]);
  assert.deepEqual(report.summary.total, { detected: 4, suppressed: 0, reported: 4 });
  assert.equal(report.summary.conformance, "NONCONFORMANT");

  const terminal = invoke(cwd);
  assert.equal(terminal.status, report.summary.exitCode);
  assert.match(terminal.stdout, /FAK conformance NONCONFORMANT/u);
  assert.match(terminal.stdout, /Assessment complete .* Policy did not pass .* Exit 1/u);
  assert.match(terminal.stdout, /Diagnostics 4 detected, 0 suppressed, 4 reported/u);
  const details = terminal.stdout.split(/\r?\n/u).filter((line) => line.includes(diagnostics.sourceMismatch.code));
  assert.equal(details.length, mismatches.length);
  for (const occurrence of mismatches) {
    const { code, context, location, message, severity, type, category, suppressed } = occurrence;
    assert.deepEqual(location, { path: "docs/source.md", artifactType: "MANAGED_SOURCE" });
    assert.equal(context.artifactType, "CATALOG_ENTRY");
    assert.deepEqual({ severity, type, category, suppressed },
      { severity: "ERROR", type: "VALIDATE", category: "NORMATIVE", suppressed: false });
    assert.ok(details.includes(severity + " " + code + " (" + location.path + " via " + context.path + ") — " + message));
  }
});

/**
 * RPT-005 compares one relationship with and without explicit suppression.
 * The configured filter changes visibility, while JSON keeps the same evidence.
 */
test("CLI-D030 / RPT-005: a single mismatch keeps its attribution when suppressed", (t) => {
  const cwd = fixture(t);
  const code = diagnostics.sourceMismatch.code;
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  put(cwd, "docs/source.md", managedSource("source.changed"));
  put(cwd, "policy.yml", "validate: { suppress: [" + code + "] }");

  const original = json(cwd);
  const matches = original.occurrences.filter((item) => item.code === code);
  assert.equal(matches.length, 1);
  const [mismatch] = matches;
  assert.deepEqual(mismatch.location, { path: "docs/source.md", artifactType: "MANAGED_SOURCE" });
  assert.deepEqual(mismatch.context, { path: "catalog/entry.md", artifactType: "CATALOG_ENTRY" });
  assert.equal(mismatch.suppressed, false);

  const args = ["--config", "policy.yml"];
  const report = json(cwd, ...args);
  assert.deepEqual(report.occurrences.filter((item) => item.code === code), [{ ...mismatch, suppressed: true }]);
  assert.deepEqual(paths(report, "orphan"), paths(original, "orphan"));
  assert.equal(report.summary.conformance, original.summary.conformance);
  assert.deepEqual(report.summary.total, { detected: 2, suppressed: 1, reported: 1 });

  const terminal = invoke(cwd, ...args);
  assert.equal(terminal.status, report.summary.exitCode);
  assert.ok(terminal.stdout.includes("FAK conformance " + report.summary.conformance));
  assert.ok(!terminal.stdout.includes(code));
  assert.ok(!terminal.stdout.includes(mismatch.context.path));
  assert.match(terminal.stdout, /ORPHANED_MANAGED_SOURCE \(docs\/source\.md\)/u);
  assert.match(terminal.stdout, /Diagnostics 2 detected, 1 suppressed, 1 reported/u);
});

test("CAT-001 and MSI-001: all layouts resolve literal manifest-relative managed sources", (t) => {
  for (const catalog of [".", "catalog/", "metadata/deep/catalog"]) {
    const cwd = fixture(t);
    put(cwd, "knowledge.md", manifest({ catalog }));
    const source = put(cwd, "docs/manual%20notes.md", managedSource("other.manual", "x".repeat(limits.frontmatterBytes + 4096)));
    put(cwd, "docs/manual notes.md", managedSource("source.decoy"));
    put(cwd, "docs/unmatched.md", managedSource("source.slice-b"));
    const entry = managedEntry({ location: "docs/manual%20notes.md" });
    const main = put(cwd, join(catalog, "entry.md"), entry);
    put(cwd, join(catalog, "second.md"), managedEntry({ id: "unit.second", location: "docs/manual%20notes.md" }));
    if (catalog !== ".") put(cwd, "unselected.md", managedEntry({ type: "Wrong" }));
    const initial = json(cwd);
    assert.deepEqual(paths(initial, "orphan"), ["docs/manual notes.md", "docs/unmatched.md"]);
    assert.equal(initial.occurrences.length, 2);
    assert.equal(readFileSync(main, "utf8"), entry);
    const changed = managedSource("source.changed");
    writeFileSync(source, changed);
    const mismatches = paths(json(cwd), "sourceMismatch");
    assert.equal(mismatches.length, 2, catalog);
    assert.equal(readFileSync(source, "utf8"), changed);
  }
});

test("CAT-002: exact suffix and reserved names are portable", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const invalid = managedEntry({ type: "Wrong", location: "https://invalid.example/manual" });
  // Separate directories allow both spellings on a case-insensitive volume.
  for (const name of ["a/entry.md", "b/entry.MD", "b/index.md", "b/log.md",
    "a/Index.md", "a/Log.md", "a/.hidden.md", ".hidden/entry.md"]) put(cwd, `catalog/${name}`, invalid);
  put(cwd, "catalog/concept.md", markdown(["type: Ordinary"]));
  put(cwd, "catalog/no-marker.md", "x-fak-catalog-entry: text in the body only");
  assert.deepEqual(paths(json(cwd), "entryRecord"), ["catalog/a/Index.md", "catalog/a/Log.md", "catalog/a/entry.md"]);
});

test("CAT-003: proven absent or wrong-kind catalog never falls back", (t) => {
  const cwd = fixture(t);
  put(cwd, "catalog/ignored.md", managedEntry({ type: "Wrong" }));
  put(cwd, "not-a-directory", "Not a catalog");
  for (const catalog of ["missing", "not-a-directory", "Catalog"]) {
    put(cwd, "knowledge.md", manifest({ catalog }));
    const report = json(cwd);
    assert.ok(hasCode(report, "catalogRoute"), catalog);
    assert.ok(!hasCode(report, "entryRecord"), catalog);
  }
});

test("CAT-004: link/junction alias, active cycle, outside scope and excluded actual paths", (t) => {
  const cwd = fixture(t);
  const outside = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/live/item.md", targetEntry("unit.one", "base.label.example/unit.label.other"));
  put(cwd, "catalog/.hidden/item.md", targetEntry("unit.hidden", "base.label.example/unit.label.other"));
  put(outside, "item.md", targetEntry("unit.external", "base.label.example/unit.label.other"));
  const linkType = windows ? "junction" : "dir";
  symlinkSync(join(cwd, "catalog", "live"), join(cwd, "catalog", "alias"), linkType);
  symlinkSync(join(cwd, "catalog"), join(cwd, "catalog", "live", "cycle"), linkType);
  symlinkSync(join(cwd, "catalog", ".hidden"), join(cwd, "catalog", "hidden-alias"), linkType);
  symlinkSync(outside, join(cwd, "catalog", "outside"), linkType);
  const temporary = join(cwd, "catalog", "temporary");
  mkdirSync(temporary);
  symlinkSync(temporary, join(cwd, "catalog", "dangling"), linkType);
  rmSync(temporary, { recursive: true });
  const report = json(cwd);
  assert.deepEqual(paths(report, "continuity"), ["catalog/live/item.md"]);
  assert.deepEqual(paths(report, "catalogUnavailable"), ["catalog/dangling", "catalog/live/cycle", "catalog/outside"], JSON.stringify(report.occurrences));
  assert.ok(!hasCode(report, "duplicateUnit"));
});

test("CAT-005–007 and MSI-004: independent and ambiguous roots do not contribute child findings", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({ catalog: "." }));
  put(cwd, "child/knowledge.md", manifest({ id: "child.separate", extra: "  unexpected: unrelated defect" }));
  put(cwd, "child/catalog/item.md", managedEntry({ type: "Wrong" }));
  put(cwd, "child/deeper/knowledge.md", manifest({ id: "base.deeper" }));
  put(cwd, "child/source.md", managedSource("source.would-mismatch"));
  symlinkSync(join(cwd, "child"), join(cwd, "alias"), windows ? "junction" : "dir");
  put(cwd, "uncertain/knowledge.md", "---\nx-fak-knowledge-base: [\n---");
  put(cwd, "uncertain/item.md", managedEntry({ type: "Wrong" }));
  put(cwd, "unmarked/knowledge.md", markdown(["type: Note"]));
  put(cwd, "unmarked/finding.md", targetEntry("unit.example", "base.label.example/unit.label.changed"));
  put(cwd, "dependency.md", managedEntry({ location: "child/source.md" }));

  const report = json(cwd);
  assert.deepEqual(paths(report, "continuity"), ["unmarked/finding.md"]);
  assert.deepEqual(paths(report, "catalogUnavailable"), ["uncertain"], JSON.stringify(report.occurrences));
  assert.deepEqual(paths(report, "sourceUnavailable"), ["dependency.md"]);
  assert.ok(!hasCode(report, "entryRecord"));
  assert.ok(!hasCode(report, "sourceMismatch"));

  put(cwd, "knowledge.md", manifest({ catalog: "uncertain" }));
  const uncertain = json(cwd);
  assert.ok(hasCode(uncertain, "catalogUnavailable"));
  assert.ok(!hasCode(uncertain, "catalogRoute"));
  put(cwd, "knowledge.md", manifest({ catalog: "child/catalog" }));
  const independent = json(cwd);
  assert.ok(hasCode(independent, "catalogRoute"));
  assert.ok(!hasCode(independent, "entryRecord"));
});

test("CAT-008–010: entry shape, identity collisions, continuity and advertisements are independent", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({ extra: "  home: { id: page.present }\n  vocabulary: { id: page.redirect-only }" }));
  put(cwd, "catalog/reference.md", targetEntry("reference.present", "base.label.remote/unit.label.present"));
  put(cwd, "catalog/redirect.md", targetEntry("page.redirect-only", "base.label.remote/unit.label.redirect-only", "redirect"));
  put(cwd, "catalog/invalid.md", managedEntry({ id: "label.present", type: "Other", location: "https://invalid.example" }));
  put(cwd, "catalog/invalid-shape.md", markdown(["type: Catalog Entry", "x-fak-catalog-entry: {}"]));
  put(cwd, "catalog/discontinuity.md", targetEntry("page.actual", "base.label.remote/unit.label.wrong"));
  put(cwd, "catalog/invalid-encoding.md", targetEntry("page.encoded", "base.label.%FF/unit.label.encoded"));
  put(cwd, "catalog/decoded-once.md", targetEntry("page.%41", "base.label.remote/unit.label.%2541"));

  const stable = json(cwd);
  assert.deepEqual(paths(stable, "duplicateUnit"), ["catalog/invalid.md", "catalog/reference.md"]);
  assert.deepEqual(paths(stable, "entryRecord"), ["catalog/invalid-shape.md", "catalog/invalid.md"]);
  assert.deepEqual(paths(stable, "continuity"), ["catalog/discontinuity.md", "catalog/invalid-encoding.md"]);
  assert.deepEqual(paths(stable, "advertisement"), ["knowledge.md"]);
  const unmatched = stable.occurrences.find(({ code }) => code === diagnostics.advertisement.code);
  assert.match(unmatched.message, /vocabulary/u);

  put(cwd, "catalog/unknown.md", "---\nunfinished");
  const partial = json(cwd);
  assert.ok(hasCode(partial, "catalogUnavailable"));
  assert.ok(!hasCode(partial, "advertisement"));
  assert.ok(partial.limitations.some(({ reason }) => /advertised vocabulary/u.test(reason)));
  assert.ok(!partial.limitations.some(({ reason }) => /advertised home/u.test(reason)));
  assert.equal(partial.summary.conformance, "NONCONFORMANT");
});

test("MSI-002–003: actual destination matters, missing evidence stays unconfirmed", (t) => {
  const cwd = fixture(t);
  const outside = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/right.md", managedSource());
  put(cwd, "docs/wrong.md", managedSource("source.wrong"));
  put(cwd, "docs/unmarked.md", markdown(["type: Procedure"]));
  put(cwd, "docs/invalid.md", markdown(["type: 4", "x-fak-source-id: missing-descriptor"]));
  put(cwd, "docs/identity-only.md", markdown(["type: 4", "x-fak-source-id: source.wrong"]));
  put(cwd, "docs/section/deep/readme.md", "Unrelated");
  put(cwd, "docs/section/source.md", managedSource());
  put(outside, "source.md", managedSource());
  const linkType = windows ? "junction" : "dir";
  symlinkSync(outside, join(cwd, "foreign"), linkType);
  symlinkSync(join(cwd, "docs", "section", "deep"), join(cwd, "local"), linkType);
  const routes = {
    right: "docs/right.md", wrong: "docs/wrong.md", unmarked: "docs/unmarked.md",
    invalid: "docs/invalid.md", independent: "docs/identity-only.md", missing: "docs/absent.md",
    case: "docs/Right.md", external: "https://invalid.example/source.md", escape: "foreign/../docs/right.md",
    order: "local/../source.md",
  };
  for (const [name, location] of Object.entries(routes)) {
    put(cwd, `catalog/${name}.md`, managedEntry({ id: `unit.${name}`, location }));
  }
  const report = json(cwd);
  assert.deepEqual(paths(report, "sourceMismatch", "context"), ["catalog/independent.md", "catalog/wrong.md"]);
  assert.deepEqual(paths(report, "sourceUnavailable"),
    ["catalog/case.md", "catalog/escape.md", "catalog/external.md", "catalog/missing.md"], JSON.stringify(report.occurrences));
  for (const path of ["catalog/unmarked.md", "catalog/invalid.md", "catalog/independent.md"]) {
    assert.ok(paths(report, "sourceRecord").includes(path), path);
  }
});

test("CAT-003 and RPT-001: real catalog permission denial preserves another normative violation", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({
    extra: `  attributes: { fak-conform: { validate: { suppress: [${diagnostics.continuity.code}] } } }`,
  }));
  const hidden = put(cwd, "catalog/denied.md", targetEntry("unit.hidden", "base.label.main/unit.label.hidden"));
  put(cwd, "catalog/known.md", targetEntry("unit.known", "base.label.main/unit.label.mismatch"));
  denyRead(t, hidden, () => {
    const report = json(cwd);
    assert.deepEqual(paths(report, "catalogUnavailable"), ["catalog/denied.md"]);
    assert.ok(report.occurrences.find(({ code }) => code === diagnostics.continuity.code)?.suppressed);
    assert.equal(report.summary.conformance, "NONCONFORMANT");
    assert.deepEqual([report.summary.complete, report.summary.policyPassed, report.summary.exitCode], [false, false, 2]);
    assert.doesNotMatch(invoke(cwd).stdout, new RegExp(diagnostics.continuity.code));
  });
});

test("CAT-007: a denied boundary declaration prevents parent attribution", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({ catalog: "." }));
  const boundary = put(cwd, "child/knowledge.md", manifest({ id: "base.child" }));
  put(cwd, "child/bad.md", managedEntry({ type: "Wrong" }));
  put(cwd, "known.md", targetEntry("unit.known", "base.label.example/unit.label.other"));

  denyRead(t, boundary, () => {
    const report = json(cwd);
    assert.deepEqual(paths(report, "catalogUnavailable"), ["child"]);
    assert.ok(!hasCode(report, "entryRecord"));
    assert.deepEqual(paths(report, "continuity"), ["known.md"]);
  });
});

test("MSI-003 and RPT-001: a denied managed source leaves its identity unconfirmed", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/denied.md", managedEntry({ id: "unit.denied", location: "docs/denied.md" }));
  put(cwd, "catalog/known.md", managedEntry({ id: "unit.known", location: "docs/known.md" }));
  const denied = put(cwd, "docs/denied.md", managedSource());
  put(cwd, "docs/known.md", managedSource("source.different"));

  denyRead(t, denied, () => {
    const report = json(cwd);
    assert.deepEqual(paths(report, "sourceUnavailable"), ["catalog/denied.md"]);
    assert.deepEqual(paths(report, "sourceMismatch", "context"), ["catalog/known.md"]);
    assert.ok(!hasCode(report, "sourceRecord"));
    assert.ok(report.limitations.some(({ capability, location, reason }) =>
      capability === "FAK" && location?.path === "catalog/denied.md" && /denied access/u.test(reason)));
    assert.equal(report.summary.conformance, "NONCONFORMANT");

    const terminal = invoke(cwd);
    assert.equal(terminal.status, 2);
    assert.match(terminal.stdout, /Assessment incomplete .* Policy did not pass .* Exit 2/u);
    assert.match(terminal.stdout, /MANAGED_SOURCE_UNAVAILABLE \(catalog\/denied\.md\).*denied access/u);
    assert.match(terminal.stdout, /MANAGED_SOURCE_ID_MISMATCH \(docs\/known\.md via catalog\/known\.md\)/u);
  });
});

test("CAT-004 and RPT-001: limit exhaustion and observed changes are operational evidence", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/known.md", targetEntry("unit.known", "base.label.example/unit.label.other"));
  let deep = "catalog";
  for (let i = 0; i <= limits.pathComponents; i++) deep += "/d";
  put(cwd, `${deep}/unseen.md`, targetEntry("unit.unseen", "base.label.example/unit.label.other"));
  put(cwd, "catalog/too-large.md", `---\n#${"x".repeat(limits.frontmatterBytes)}\n---`);
  const report = json(cwd);
  assert.ok(report.occurrences.filter(({ code, message }) =>
    code === diagnostics.catalogUnavailable.code && /resource limit/u.test(message)).length >= 2);
  assert.deepEqual(paths(report, "continuity"), ["catalog/known.md"]);
  assert.equal(report.summary.conformance, "NONCONFORMANT");

  // Deterministically simulate a concurrent edit during the actual file read
  // and assert the read helper refuses to return the callback's stale evidence.
  const changing = put(cwd, "docs/changing.md", managedSource());
  assert.throws(() => readResolvedFile(changing, () => {
    appendFileSync(changing, "\nchanged");
    return "stale";
  }), (error) => error instanceof InputError && error.kind === "changed");
});

test("NAME-03–04: selected root requires the exact directory entry", (t) => {
  for (const alternate of [undefined, "Knowledge.md", "manifest.md", "catalog/knowledge.md"]) {
    const cwd = fixture(t);
    if (alternate) put(cwd, alternate, manifest());
    const report = json(cwd);
    assert.deepEqual(paths(report, "manifestEntry"), ["knowledge.md"]);
    assert.ok(!hasCode(report, "read"));
    assert.equal(report.summary.conformance, "NONCONFORMANT");
  }
});

test("NAME-06–09: registry role and location exclude only established artifacts", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({
    catalog: ".",
    extra: "  home: { id: page.note }\n  vocabulary: { id: page.terms }\nx-fak-catalog-entry: { id: unit.manifest }",
  }));
  put(cwd, "registry.md", markdown([
    "type: Knowledge Base Registry", "x-fak-registry: { id: registry.local }",
    "x-fak-catalog-entry: { id: unit.registry }",
  ]));
  // These exact basenames at unrelated paths still contribute to the catalog.
  put(cwd, "notes/registry.md", targetEntry("page.note", "base.label.example/unit.label.note"));
  put(cwd, "notes/knowledge.md", targetEntry("page.terms", "base.label.example/unit.label.terms"));
  put(cwd, "ordinary/item.md", targetEntry("page.ordinary", "base.label.example/unit.label.ordinary"));
  assert.equal(json(cwd).occurrences.length, 0);

  // The same base identity does not prove an independent nested boundary.
  put(cwd, "ambiguous/knowledge.md", manifest());
  put(cwd, "ambiguous/entry.md", managedEntry({ type: "Wrong" }));
  put(cwd, "known.md", targetEntry("page.known", "base.label.example/unit.label.different"));
  const partial = json(cwd);
  assert.deepEqual(paths(partial, "catalogUnavailable"), ["ambiguous"]);
  assert.deepEqual(paths(partial, "continuity"), ["known.md"]);
  assert.ok(!hasCode(partial, "entryRecord"));
});

test("CAT-004 and MSI-003: eligible file aliases resolve once and excluded names stay out of discovery", (t) => {
  const cwd = fixture(t);
  const outside = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const file = put(cwd, "catalog/original.md", targetEntry("unit.real", "base.label.example/unit.label.different"));
  const firstLink = join(cwd, "catalog", "alias.md");
  try {
    symlinkSync(file, firstLink, "file");
  } catch (error) {
    if (!windows || !["EPERM", "EACCES", "ENOSYS"].includes(error.code)) throw error;
    fixtureUnavailable(t, "Windows runner could not create file symlinks for collection fixtures.");
    return;
  }
  symlinkSync(firstLink, join(cwd, "catalog", "second.md"), "file");
  const hidden = put(cwd, "catalog/.hidden/hidden.md", managedEntry({ type: "Wrong" }));
  const foreign = put(outside, "outside.md", managedEntry({ type: "Wrong" }));
  symlinkSync(hidden, join(cwd, "catalog", "hidden.md"), "file");
  symlinkSync(foreign, join(cwd, "catalog", "outside.md"), "file");
  const outOfCatalog = put(cwd, "docs/other.md", managedEntry({ type: "Wrong" }));
  symlinkSync(outOfCatalog, join(cwd, "catalog", "out-of-catalog.md"), "file");
  symlinkSync(foreign, join(cwd, "catalog", "index.md"), "file");
  symlinkSync(join(outside, "missing.md"), join(cwd, "catalog", "log.md"), "file");
  symlinkSync(join(cwd, "catalog", "missing.md"), join(cwd, "catalog", "dangling.md"), "file");
  const ordinaryFile = put(cwd, "catalog/plain.txt", "Unrelated");
  symlinkSync(ordinaryFile, join(cwd, "catalog", "irrelevant.md"), "file");

  const registry = put(cwd, "catalog/bases.md", markdown([
    "type: Knowledge Base Registry", "x-fak-registry: { id: registry.example }",
    "x-fak-catalog-entry: { id: unit.registry }",
  ]));
  symlinkSync(registry, join(cwd, "catalog", "registry.md"), "file");

  const source = put(cwd, "docs/source.md", managedSource());
  symlinkSync(source, join(cwd, "docs", "source-alias.md"), "file");
  symlinkSync(join(cwd, "docs", "missing.md"), join(cwd, "docs", "dangling.md"), "file");
  put(cwd, "catalog/source-alias.md", managedEntry({ id: "unit.alias", location: "docs/source-alias.md" }));
  put(cwd, "catalog/source-missing.md", managedEntry({ id: "unit.unverified", location: "docs/dangling.md" }));

  const report = json(cwd);
  assert.deepEqual(paths(report, "continuity"), ["catalog/original.md"]);
  assert.deepEqual(paths(report, "catalogUnavailable"), ["catalog/dangling.md", "catalog/out-of-catalog.md", "catalog/outside.md"]);
  assert.deepEqual(paths(report, "sourceUnavailable"), ["catalog/source-missing.md"]);
  for (const key of ["duplicateUnit", "entryRecord", "sourceMismatch"]) assert.ok(!hasCode(report, key), key);
});

test("MSI-001: hard-linked source files are each assessed at their designated path", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const source = put(cwd, "docs/source.md", managedSource());
  const alias = join(cwd, "docs", "hard-link.md");
  linkSync(source, alias);
  put(cwd, "catalog/first.md", managedEntry({ id: "unit.first" }));
  put(cwd, "catalog/second.md", managedEntry({
    id: "unit.second", location: "docs/hard-link.md", sourceId: "source.different",
  }));
  // Physical equivalence cannot suppress the second designation's check.
  const report = json(cwd);
  assert.deepEqual(paths(report, "sourceMismatch"), ["docs/hard-link.md"]);
  assert.deepEqual(paths(report, "sourceMismatch", "context"), ["catalog/second.md"]);
  assert.ok(!hasCode(report, "orphan"));
  assert.ok(report.limitations.some(({ reason, location }) =>
    location?.path === "docs/hard-link.md" && /multiply linked source/u.test(reason)));
  assert.equal(readFileSync(source, "utf8"), managedSource());
  assert.equal(readFileSync(alias, "utf8"), managedSource());
});

test("MSI-016: a YAML projection limit leaves a valid managed source unverified", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/limited.md", managedEntry({ id: "unit.limited", location: "docs/limited.md" }));
  const expansions = ["type: Procedure", "x-fak-source-id: source.manual",
    "a: &a [0,0,0,0,0,0,0,0,0,0]", "b: &b [*a,*a,*a,*a,*a,*a,*a,*a,*a,*a]",
    "c: &c [*b,*b,*b,*b,*b,*b,*b,*b,*b,*b]", "d: [*c,*c,*c,*c,*c,*c,*c,*c,*c,*c]"];
  put(cwd, "docs/limited.md", markdown(expansions));
  const limited = json(cwd);
  assert.deepEqual(paths(limited, "sourceUnavailable"), ["catalog/limited.md"]);
  assert.ok(!hasCode(limited, "sourceRecord"));
  assert.equal(limited.summary.conformance, "UNDETERMINED");
  assert.deepEqual([limited.summary.complete, limited.summary.policyPassed, limited.summary.exitCode], [false, false, 2]);

  // A previous independently malformed value survives projection exhaustion.
  put(cwd, "docs/limited.md", markdown(["invalid: .nan", ...expansions]));
  const malformed = json(cwd);
  assert.deepEqual(paths(malformed, "sourceUnavailable"), ["catalog/limited.md"]);
  assert.deepEqual(paths(malformed, "sourceRecord"), ["catalog/limited.md"]);
  assert.equal(malformed.summary.conformance, "NONCONFORMANT");
});

test("MSI-005, MSI-006, MSI-009, MSI-013 and MSI-015: asserted scope respects independent and ambiguous bases", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/owned.md", managedSource("source.owned"));
  put(cwd, "docs/cataloged.md", managedSource("source.cataloged"));
  put(cwd, "docs/note.md", "Ordinary Markdown");
  put(cwd, "docs/okf.md", markdown(["type: Procedure"], "x-fak-source-id: source.in-body"));
  put(cwd, "child/knowledge.md", manifest({ id: "base.independent" }));
  put(cwd, "child/catalog/invalid.md", managedEntry({ type: "Wrong" }));
  put(cwd, "child/catalog/alternate.md", managedEntry({ id: "unit.child", location: "../docs/owned.md", sourceId: "source.owned" }));
  put(cwd, "child/managed.md", managedSource("source.foreign"));
  put(cwd, "ambiguous/knowledge.md", manifest()); // The selected base identity is repeated.
  put(cwd, "ambiguous/marked.md", managedSource("source.unknown"));
  for (const unit of ["first", "second"]) {
    put(cwd, `catalog/${unit}.md`, managedEntry({ id: `unit.${unit}`, location: "docs/cataloged.md", sourceId: "source.cataloged" }));
  }

  const report = json(cwd);
  assert.deepEqual(paths(report, "orphan"), ["docs/owned.md"]);
  assert.equal(report.summary.conformance, "NONCONFORMANT");
  assert.ok(!hasCode(report, "entryRecord"));
  assert.ok(report.limitations.some(({ location, reason }) =>
    location?.path === "ambiguous" && /Reverse managed-source assessment/u.test(reason)));
});

test("MSI-007: a denied catalog candidate blocks absence while preserving a match and a mismatch", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/owned.md", managedSource("source.owned"));
  put(cwd, "docs/cataloged.md", managedSource("source.cataloged"));
  put(cwd, "catalog/known.md", managedEntry({ id: "unit.known", location: "docs/cataloged.md", sourceId: "source.cataloged" }));
  put(cwd, "catalog/mismatch.md", managedEntry({ id: "unit.mismatch", location: "docs/cataloged.md", sourceId: "source.wrong" }));
  const denied = put(cwd, "catalog/denied.md", managedEntry({ id: "unit.denied", location: "docs/owned.md", sourceId: "source.owned" }));
  denyRead(t, denied, () => {
    const report = json(cwd);
    assert.deepEqual(paths(report, "sourceMismatch", "context"), ["catalog/mismatch.md"]);
    assert.ok(!hasCode(report, "orphan"));
    assert.ok(report.limitations.some(({ location, reason }) => location?.path === "docs/owned.md" && /absence/u.test(reason)));
    assert.ok(!report.limitations.some(({ location, reason }) => location?.path === "docs/cataloged.md" && /absence/u.test(reason)));
  });
});

test("MSI-008 and MSI-010: exact destination matters and only plausible unresolved claims block absence", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/owned.md", managedSource());
  put(cwd, "docs/other.md", managedSource()); // The ID alone cannot match docs/owned.md.
  put(cwd, "catalog/other.md", managedEntry({ id: "unit.other", location: "docs/other.md" }));
  put(cwd, "catalog/wrong.md", managedEntry({ id: "unit.mismatched", location: "docs/owned.md", sourceId: "source.wrong" }));
  put(cwd, "catalog/reference.md", targetEntry("unit.reference", "base.label.example/unit.label.reference"));
  put(cwd, "catalog/unmanaged.md", markdown([
    "type: Catalog Entry", "title: Unmanaged", "description: Another role",
    "x-fak-catalog-entry:", "  id: unit.unmanaged", "  type: canonical",
    "  source: { type: unmanaged, location: docs/owned.md }",
  ]));
  const established = json(cwd);
  assert.deepEqual(paths(established, "orphan"), ["docs/owned.md"]);
  assert.deepEqual(paths(established, "sourceMismatch", "context"), ["catalog/wrong.md"]);

  put(cwd, "catalog/remote.md", managedEntry({ id: "unit.remote", location: "https://invalid.example/source" }));
  const uncertain = json(cwd);
  assert.ok(!hasCode(uncertain, "orphan"));
  assert.deepEqual(paths(uncertain, "sourceUnavailable"), ["catalog/remote.md"]);
  assert.ok(uncertain.limitations.some(({ location, reason }) => location?.path === "docs/owned.md" && /absence/u.test(reason)));
});

test("MSI-017: reliable relationship facts survive unrelated defects and noncompeting duplicates", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/main.md", managedSource());
  const canonical = managedEntry({ id: "unit.duplicate", location: "docs/main.md" });
  put(cwd, "catalog/defective.md", canonical.replace("title: A catalog entry\n", ""));
  put(cwd, "catalog/reference.md", targetEntry("label.duplicate", "base.label.example/unit.label.duplicate"));
  const report = json(cwd);
  assert.deepEqual(paths(report, "entryRecord"), ["catalog/defective.md"]);
  assert.deepEqual(paths(report, "duplicateUnit"), ["catalog/defective.md", "catalog/reference.md"]);
  assert.ok(!hasCode(report, "orphan"));
  assert.ok(!report.limitations.some(({ location, reason }) => location?.path === "docs/main.md" && /absence/u.test(reason)));

  put(cwd, "docs/other.md", managedSource());
  put(cwd, "catalog/competing.md", managedEntry({ id: "label.duplicate", location: "docs/other.md" }));
  const ambiguous = json(cwd);
  assert.ok(!hasCode(ambiguous, "orphan"));
  assert.ok(ambiguous.limitations.some(({ location, reason }) =>
    location?.path === "docs/main.md" && /absence/u.test(reason)));
});

test("MSI-020: reverse eligibility requires a closed, structurally valid relationship", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/source.md", managedSource());
  const canonical = managedEntry();
  for (const invalidField of ["true: invalid key", "attributes: { adopter: true }", "selection: false"]) {
    put(cwd, "catalog/invalid.md", canonical.replace("\n---", `\n    ${invalidField}\n---`));
    const report = json(cwd);
    assert.deepEqual(paths(report, "entryRecord"), ["catalog/invalid.md"], invalidField);
    assert.deepEqual(paths(report, "orphan"), ["docs/source.md"], invalidField);
  }

  // A separate eligible designation still counts, even for the same unit.
  // Catalog attributes and native metadata are outside the closed source mapping.
  put(cwd, "catalog/valid.md", canonical.replace("x-fak-catalog-entry:", "adopter: example\nx-fak-catalog-entry:")
    .replace("  source:", "  attributes: { adopter: example }\n  source:"));
  put(cwd, "policy.yml", `validate: { suppress: [${diagnostics.entryRecord.code}] }`);
  const report = json(cwd, "--config", "policy.yml");
  assert.deepEqual(paths(report, "entryRecord"), ["catalog/invalid.md"]);
  assert.ok(report.occurrences.find(({ code }) => code === diagnostics.entryRecord.code)?.suppressed);
  assert.ok(!hasCode(report, "orphan"));
  assert.ok(!report.limitations.some(({ location, reason }) => location?.path === "docs/source.md" && /absence/u.test(reason)));
  assert.equal(report.summary.conformance, "NONCONFORMANT");
});

test("MSI-021: uncertain relationship eligibility does not establish absence", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/source.md", managedSource());
  // The alias repeats a scalar key after projection. Neither value wins.
  const uncertain = managedEntry().replace("x-fak-catalog-entry:", "key: &selection selection\nx-fak-catalog-entry:")
    .replace("\n---", "\n    selection: first\n    *selection : second\n---");
  put(cwd, "catalog/uncertain.md", uncertain);
  const report = json(cwd);
  assert.deepEqual(paths(report, "catalogYaml"), ["catalog/uncertain.md"]);
  assert.ok(!hasCode(report, "orphan"));
  assert.ok(report.limitations.some(({ location, reason }) => location?.path === "docs/source.md" && /absence/u.test(reason)));
});

test("MSI-018: source-root narrows discovery without changing manifest-relative forward checks", (t) => {
  const cwd = fixture(t);
  const base = join(cwd, "base");
  put(base, "knowledge.md", manifest());
  put(base, "catalog/forward.md", managedEntry({ location: "outside/forward.md" }));
  put(base, "outside/forward.md", managedSource("source.wrong"));
  put(base, "owned/orphan.md", managedSource("source.orphan"));
  put(cwd, "sibling/foreign.md", managedSource("source.foreign"));

  const report = json(cwd, "--base-path", "base", "--source-root", "owned");
  assert.equal(report.scope.basePath, "base");
  assert.deepEqual(paths(report, "orphan"), ["owned/orphan.md"]);
  assert.deepEqual(paths(report, "sourceMismatch", "context"), ["catalog/forward.md"]);
  assert.ok(report.limitations.some(({ reason }) => /outside it remains unverified/u.test(reason)));

  const rejected = json(cwd, "--base-path", "base", "--source-root", "../sibling");
  assert.deepEqual(paths(rejected, "orphan"), []);
  assert.deepEqual(paths(rejected, "sourceMismatch", "context"), ["catalog/forward.md"]);
  assert.ok(rejected.limitations.some(({ reason }) => /Reverse source scope could not be established/u.test(reason)));
});

test("MSI-019: symbolic source aliases yield one orphan at the actual path", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const actual = put(cwd, "docs/actual.md", managedSource());
  try {
    symlinkSync(actual, join(cwd, "docs", "alias.md"), "file");
  } catch (error) {
    if (!windows || !["EPERM", "EACCES", "ENOSYS"].includes(error.code)) throw error;
    fixtureUnavailable(t, "Windows runner could not create file symlinks for reverse fixtures.");
    return;
  }
  symlinkSync(actual, join(cwd, "docs", "second-alias.md"), "file");
  symlinkSync(actual, join(cwd, "docs", "log.md"), "file");
  assert.deepEqual(paths(json(cwd), "orphan"), ["docs/actual.md"]);
  put(cwd, "catalog/entry.md", managedEntry({ location: "docs/alias.md" }));
  const report = json(cwd);
  assert.ok(!hasCode(report, "orphan"));
  assert.deepEqual(paths(report, "sourceRecord"), ["docs/log.md"]);
});

test("MSI-011: exhausted source discovery evidence does not erase an independent orphan", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/limited.md", `---\n#${"x".repeat(limits.frontmatterBytes)}\n---`);
  put(cwd, "docs/owned.md", managedSource());
  const report = json(cwd);
  assert.deepEqual(paths(report, "orphan"), ["docs/owned.md"]);
  assert.ok(report.limitations.some(({ reason, location }) =>
    location?.path === "docs/limited.md" && /resource limit/u.test(reason)));
});

test("MSI-022: reserved files are inspected for source claims and cannot designate concepts", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/index.md", managedSource("source.index"));
  put(cwd, "docs/log.md", managedSource("source.log"));
  put(cwd, "catalog/index.md", managedEntry({ type: "Wrong" }));
  put(cwd, "catalog/reserved.md", managedEntry({ location: "docs/index.md", sourceId: "source.index" }));
  put(cwd, "ordinary/log.md", "# Change history");
  put(cwd, "limited/log.md", `---\n#${"x".repeat(limits.frontmatterBytes)}\n---`);

  const report = json(cwd);
  assert.deepEqual(paths(report, "sourceRecord"), ["catalog/reserved.md", "docs/index.md", "docs/log.md"]);
  assert.ok(!hasCode(report, "entryRecord"));
  assert.ok(!hasCode(report, "orphan"));
  assert.ok(report.limitations.some(({ reason, location }) =>
    location?.path === "limited/log.md" && /resource limit/u.test(reason)));
});

test("MSI-023: hidden source scope does not redefine the applicable OKF bundle", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry({ location: "docs/.sources/main.md" }));
  put(cwd, "docs/.sources/main.md", managedSource());
  put(cwd, "docs/.sources/.owned.md", managedSource("source.unmatched"));
  put(cwd, "docs/.sources/plain.md", "# No claim");
  put(cwd, "docs/.sources/asset.txt", managedSource("source.nonmarkdown"));
  put(cwd, "docs/.sources/child/knowledge.md", manifest({ id: "base.child" }));
  put(cwd, "docs/.sources/child/source.md", managedSource("source.child"));
  const alias = join(cwd, "docs", "alias");
  symlinkSync(join(cwd, "docs", ".sources"), alias, windows ? "junction" : "dir");

  for (const args of [[], ["--source-root", "docs/.sources"], ["--source-root", "docs/alias"]]) {
    const report = json(cwd, ...args);
    assert.deepEqual(paths(report, "orphan"), ["docs/.sources/.owned.md"]);
    assert.ok(!hasCode(report, "sourceUnavailable"));
  }

  // A recognized index identifies an enclosing bundle without requiring
  // a version field. Neither spelling of the hidden root changes that scope,
  // and both spellings still allow bounded FAK document checks.
  put(cwd, "docs/index.md", markdown(["title: Nested OKF bundle"]));
  put(cwd, "docs/.sources/malformed.md", markdown(["type: Procedure", "x-fak-source-id: [source.invalid]"]));
  put(cwd, "docs/.sources/limited.md", `---\n#${"x".repeat(limits.frontmatterBytes)}\n---`);
  put(cwd, "docs/.sources/child/malformed.md", markdown(["type: Procedure", "x-fak-source-id: false"]));
  for (const args of [[], ["--source-root", "docs/.sources"], ["--source-root", "docs/alias"]]) {
    const report = json(cwd, ...args);
    assert.ok(!hasCode(report, "orphan"));
    assert.deepEqual(paths(report, "sourceUnavailable"), ["catalog/entry.md"]);
    assert.deepEqual(paths(report, "sourceRecord"), ["docs/.sources/malformed.md"]);
    assert.match(report.scope.description, /Hidden paths outside an established OKF bundle/u);
    assert.ok(report.limitations.some(({ reason, location }) =>
      location?.path === "docs/.sources/limited.md" && /resource limit/u.test(reason)));
    assert.ok(!report.limitations.some(({ reason }) => /Reverse source scope could not be established/u.test(reason)));
  }
});

test("MSI-023: denied bundle evidence leaves eligibility unverified and preserves document findings", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/ordinary.md", "# No catalog marker");
  put(cwd, "visible.md", managedSource("source.visible"));
  put(cwd, "docs/.owned.md", managedSource("source.hidden"));
  put(cwd, "docs/.malformed.md", markdown(["type: Procedure", "x-fak-source-id: false"]));
  const index = put(cwd, "docs/index.md", markdown(["okf_version: '0.3'"]));
  denyRead(t, index, () => {
    const report = json(cwd);
    assert.deepEqual(paths(report, "orphan"), ["visible.md"]);
    assert.deepEqual(paths(report, "sourceRecord"), ["docs/.malformed.md"]);
    assert.ok(report.limitations.some(({ reason, location }) =>
      location?.path === "docs/.owned.md" && /bundle evidence could not be established/u.test(reason)));
    assert.ok(report.limitations.some(({ reason, location }) =>
      location?.path === "docs/index.md" && /denied access/u.test(reason)));
  });
});

test("MSI-025: denied hidden document access preserves the bundle and independent source results", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry({ location: ".docs/denied.md" }));
  put(cwd, "index.md", markdown(["okf_version: '0.3'"]));
  const denied = put(cwd, ".docs/denied.md", managedSource());
  put(cwd, ".docs/malformed.md", markdown(["type: Procedure", "x-fak-source-id: false"]));
  // This source shares the declared ID, but has a different destination.
  put(cwd, "visible.md", managedSource());
  denyRead(t, denied, () => {
    const report = json(cwd);
    assert.deepEqual(paths(report, "orphan"), ["visible.md"]);
    assert.deepEqual(paths(report, "sourceRecord"), [".docs/malformed.md"]);
    assert.match(report.scope.description, /Hidden paths outside an established OKF bundle/u);
    assert.ok(report.limitations.some(({ capability, reason, location }) =>
      capability === "FAK" && location?.path === ".docs/denied.md" && /denied access/u.test(reason)));
  });
});

test("MSI-026: index extension metadata and FAK representation are assessed independently", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry({ location: "docs/.matched.md" }));
  put(cwd, "docs/.matched.md", managedSource());
  put(cwd, "docs/.unmatched.md", managedSource("source.unmatched"));
  put(cwd, "docs/index.md", "# Ordinary listing without frontmatter");

  const ordinary = json(cwd);
  assert.ok(!hasCode(ordinary, "sourceUnavailable"));
  assert.deepEqual(paths(ordinary, "orphan"), ["docs/.unmatched.md"]);

  for (const fields of [
    ["title: Bundle"],
    ["custom_owner: Example"],
    ["x-fak-source-id: source.index"],
    ["x-fak-source-id: false"],
    ["title: Bundle", "type: Procedure", "x-fak-source-id: .nan"],
  ]) {
    put(cwd, "docs/index.md", markdown(fields));
    const report = json(cwd);
    assert.deepEqual(paths(report, "sourceRecord"),
      fields.some((field) => field.startsWith("x-fak-source-id:")) ? ["docs/index.md"] : [], fields.join(", "));
    assert.deepEqual(paths(report, "sourceUnavailable"), ["catalog/entry.md"], fields.join(", "));
    assert.ok(!hasCode(report, "orphan"), fields.join(", "));
    assert.match(report.scope.description, /Hidden paths outside an established OKF bundle/u, fields.join(", "));
  }
});

test("MSI-026: ambiguous index evidence cannot grant hidden source eligibility", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry({ location: "docs/.matched.md" }));
  put(cwd, "docs/.matched.md", managedSource());
  put(cwd, "docs/.unmatched.md", managedSource("source.unmatched"));

  for (const fields of [["type: Procedure"], ["title: null"], ["title: ["]]) {
    put(cwd, "docs/index.md", markdown(fields));
    const report = json(cwd);
    assert.deepEqual(paths(report, "sourceUnavailable"), ["catalog/entry.md"], fields.join(", "));
    assert.ok(!hasCode(report, "orphan"), fields.join(", "));
    assert.ok(report.limitations.some(({ reason, location }) =>
      location?.path === "docs/.unmatched.md" && /bundle evidence could not be established/u.test(reason)), fields.join(", "));
  }

  // The last inner index is still malformed. It cannot erase a separately
  // established enclosing bundle boundary.
  put(cwd, "index.md", markdown(["title: Enclosing bundle"]));
  const enclosing = json(cwd);
  assert.ok(!hasCode(enclosing, "orphan"));
  assert.match(enclosing.scope.description, /Hidden paths outside an established OKF bundle/u);
});

test("MSI-024: both catalog roles must be established for reverse eligibility", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "docs/source.md", managedSource());
  const entry = managedEntry();
  for (const invalid of [entry.replace("type: Catalog Entry", "type: Procedure"),
    entry.replace("type: Catalog Entry\n", ""), entry.replace("  type: canonical", "  type: reference")]) {
    put(cwd, "catalog/entry.md", invalid);
    const report = json(cwd);
    assert.deepEqual(paths(report, "entryRecord"), ["catalog/entry.md"]);
    assert.deepEqual(paths(report, "orphan"), ["docs/source.md"]);
  }

  put(cwd, "catalog/entry.md", entry.replace("type: Catalog Entry", "kind: &role type\ntype: Catalog Entry\n*role : Procedure"));
  const unknown = json(cwd);
  assert.deepEqual(paths(unknown, "catalogYaml"), ["catalog/entry.md"]);
  assert.ok(!hasCode(unknown, "orphan"));
  assert.ok(unknown.limitations.some(({ reason, location }) =>
    location?.path === "docs/source.md" && /absence/u.test(reason)));

  put(cwd, "catalog/entry.md", entry.replace("title: A catalog entry\n", ""));
  const unrelated = json(cwd);
  assert.deepEqual(paths(unrelated, "entryRecord"), ["catalog/entry.md"]);
  assert.ok(!hasCode(unrelated, "orphan"));
  assert.ok(!unrelated.limitations.some(({ reason, location }) =>
    location?.path === "docs/source.md" && /absence/u.test(reason)));
});

test("SEL-001–003: selection declarations are opaque and preserve independent source checks", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const selector = "PRIVATE non-heading mechanism: section by color";
  const selected = managedEntry().replace("\n---\n", `\n    selection: ${JSON.stringify(selector)}\n---\n`);
  const managed = put(cwd, "catalog/managed.md", selected);
  const unmanaged = put(cwd, "catalog/unmanaged.md", markdown([
    "type: Catalog Entry", "title: Other unit", "description: Unmanaged selection",
    "x-fak-catalog-entry:", "  id: unit.other", "  type: canonical",
    "  source: { type: unmanaged, location: 'provider:opaque', selection: 'A phrase' }",
  ]));
  const source = put(cwd, "docs/source.md", managedSource());

  const good = json(cwd);
  assert.equal(good.summary.conformance, "CONFORMANT");
  assert.equal(good.occurrences.length, 0);
  assert.equal(good.limitations.length, 0);
  assert.equal((good.scope.description.match(/Passage verification/gu) ?? []).length, 1);
  assert.ok(invoke(cwd).stdout.includes(good.scope.description));
  assert.doesNotMatch(JSON.stringify(good), /PRIVATE non-heading/u);

  // A bad declaration invalidates its relationship for reverse matching.
  // The independently resolved destination still gives a forward mismatch.
  writeFileSync(managed, selected.replace(JSON.stringify(selector), "false"));
  writeFileSync(unmanaged, readFileSync(unmanaged, "utf8").replace("'A phrase'", "[]"));
  writeFileSync(source, managedSource("source.changed"));
  const bad = json(cwd);
  assert.deepEqual(paths(bad, "entryRecord"), ["catalog/managed.md", "catalog/unmanaged.md"]);
  assert.deepEqual(paths(bad, "sourceMismatch"), ["docs/source.md"]);
  assert.deepEqual(paths(bad, "sourceMismatch", "context"), ["catalog/managed.md"]);
  assert.deepEqual(paths(bad, "orphan"), ["docs/source.md"]);

  rmSync(source);
  writeFileSync(managed, selected);
  const missing = json(cwd);
  assert.deepEqual(paths(missing, "sourceUnavailable"), ["catalog/managed.md"]);
  assert.match(missing.scope.description, /Passage verification/u);
});

test("CAT-013–016: target and unmanaged declaration checks stay local", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const external = targetEntry("unit.external", "registry.named.remote/base.example.remote/unit.label.external");
  put(cwd, "catalog/external.md", external);
  const redirect = (hint) => targetEntry("unit.local", "base.alias.example/unit.label.local", "redirect")
    .replace("\n---\n", `\n    base: { location: '${hint}' }\n---\n`);
  const local = put(cwd, "catalog/local.md", redirect("./missing/knowledge.md"));
  const unmanaged = put(cwd, "catalog/unmanaged.md", markdown([
    "type: Catalog Entry", "title: Other unit", "description: A provider-native source",
    "x-fak-catalog-entry:", "  id: unit.other", "  type: canonical",
    "  source: { type: unmanaged, location: 'service:opaque//path' }",
  ]));
  const valid = json(cwd);
  assert.deepEqual(valid.occurrences, []);
  assert.ok(!valid.limitations.some(({ reason }) => /redirect destinations/u.test(reason)));

  writeFileSync(local, redirect("./missing/Knowledge.md"));
  writeFileSync(unmanaged, readFileSync(unmanaged, "utf8").replace("service:opaque//path", "./malformed//path"));
  const invalid = json(cwd);
  assert.deepEqual(paths(invalid, "entryRecord"), ["catalog/local.md", "catalog/unmanaged.md"]);
  assert.ok(!hasCode(invalid, "sourceUnavailable"));
});

test("MAN-001 and OKF-001: known delimiter and body encoding failures preserve independent facts", (t) => {
  const cwd = fixture(t);
  const file = put(cwd, "knowledge.md", "---\ntype: Knowledge Base\nx-fak-knowledge-base: {}\n");
  assert.ok(hasCode(json(cwd), "yaml"));
  writeFileSync(file, `---\ntype: Knowledge Base\n#${"a".repeat(limits.frontmatterBytes)}\n`);
  assert.ok(!hasCode(json(cwd), "yaml"));
  // A body decoding failure can coexist with the FAK mismatch located on the source.
  writeFileSync(file, manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  put(cwd, "docs/source.md", Buffer.concat([Buffer.from(managedSource("source.changed", "Some body")), Buffer.from([0xff])]));
  const source = json(cwd);
  assert.deepEqual(paths(source, "sourceMismatch"), ["docs/source.md"]);
  assert.deepEqual(paths(source, "okfUtf8"), ["docs/source.md"]);

  writeFileSync(file, Buffer.concat([Buffer.from(manifest({ version: "0.2.0", body: "Body" })), Buffer.from([0xff])]));
  const unsupported = json(cwd);
  assert.ok(hasCode(unsupported, "unsupported"));
  assert.deepEqual(paths(unsupported, "okfUtf8"), ["knowledge.md"]);
});

test("OKF-002 and OKF-009: native representations observe optional and link-syntax rules", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  const fields = [
    "type: Attested Computation", "runtime: example", "x-fak-source-id: source.manual",
    "generated: { by: 'tool:example', at: 2026-01-01 }",
    "verified: { by: 'human:someone', at: '2026-01-01T10:00:00+01:00' }",
    "sources: { id: provenance, resource: all results in a scope, author: 'team:example' }",
    "parameters: { name: example, type: integer }",
    "executor: { resource: ./runner.md, receipt: [result] }",
    "tags: one, two", "status: unknown-status", "stale_after: null", "x-adopter-rule: arbitrary",
  ];
  const body = [
    "[unavailable](missing.md)\n",
    "Claim.[^provenance]\n\n[^provenance]: <prose with spaces>\n",
    "# Computation\n\n~~~\n[example syntax](bad%xx)\n~~~\n",
  ].join("\n");
  const source = put(cwd, "docs/source.md", markdown(fields, body).replaceAll("\n", "\r\n"));
  assert.equal(json(cwd).occurrences.length, 0);

  writeFileSync(source, markdown(fields.map((field) =>
    field === "runtime: example" ? "runtime: null" :
    field === "stale_after: null" ? "stale_after: 2026-02-30" :
    field.startsWith("parameters:") ? "parameters: { name: example, type: integer, required: 'yes' }" : field),
  "[bad](<unencoded space.md>) and [bad escape](bad%zz)"));
  const invalid = json(cwd);
  const messages = invalid.occurrences.map(({ message }) => message);
  assert.ok(messages.some((message) => /requires a runtime/u.test(message)));
  assert.ok(messages.some((message) => /stale_after/u.test(message)));
  assert.ok(!messages.some((message) => /must declare a file or an inline computation/u.test(message)));
  assert.ok(messages.some((message) => /computation parameter/u.test(message)));
  assert.equal(messages.filter((message) => /URI-reference syntax/u.test(message)).length, 2);
  assert.ok(!hasCode(invalid, "sourceMismatch"));
});

test("OKF-003–008: exact index evidence, ordinary indexes, versions and reserved roles", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const indexBody = "# Overview\n\n- [Entry](missing.md)\n";
  put(cwd, "other/Index.md", markdown(["okf_version: '9.0'"], indexBody));
  put(cwd, "catalog/sub/index.md", indexBody);
  assert.equal(json(cwd).occurrences.length, 0);

  const root = put(cwd, "index.md", markdown(["okf_version: '9.0'"], indexBody));
  const ordinary = json(cwd);
  assert.equal(ordinary.occurrences.length, 0);
  assert.deepEqual(ordinary.limitations.filter(({ reason }) => /declared OKF version/u.test(reason))
    .map(({ location }) => location.path), ["index.md"]);

  writeFileSync(root, markdown(["x-identifies: A bundle"], indexBody));
  put(cwd, "catalog/sub/index.md", markdown(["title: Frontmatter is prohibited here"], indexBody));
  put(cwd, "catalog/sub/log.md", "# History\n\n## 2026-03-01\n\n- first\n\n## 2026-11-02\n\n- wrong order");
  put(cwd, "other/log.md", markdown(["title: Frontmatter"], "# History\n\n## 2026-01-01\n\n- entry"));
  const invalid = json(cwd);
  assert.deepEqual(paths(invalid, "okfIndex"), ["catalog/sub/index.md"]);
  assert.deepEqual(paths(invalid, "okfLog"), ["catalog/sub/log.md", "other/log.md"]);
  assert.deepEqual(readdirSync(cwd).sort(), ["catalog", "index.md", "knowledge.md", "other"]);
  assert.equal(readFileSync(root, "utf8"), markdown(["x-identifies: A bundle"], indexBody));
});

test("Bounded native analysis keeps metadata findings and suppresses only eligible detail", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  put(cwd, "docs/source.md", markdown([
    "type: Procedure", "x-fak-source-id: source.manual", "resource: bad%zz",
  ], "x".repeat(limits.markdownStructureBytes + 1)));
  put(cwd, "policy.yml", `validate: { suppress: [${diagnostics.okfUri.code}] }`);
  const args = ["--config", "policy.yml"];
  const report = json(cwd, ...args);
  assert.equal(report.summary.conformance, "NONCONFORMANT");
  assert.ok(report.limitations.some(({ capability, location, reason }) =>
    capability === "OKF" && location?.path === "docs/source.md" && /processing limit/u.test(reason)));
  assert.deepEqual(report.occurrences.map(({ code, suppressed }) => [code, suppressed]), [[diagnostics.okfUri.code, true]]);
  assert.ok(!invoke(cwd, ...args).stdout.includes(diagnostics.okfUri.code));
});

test("Reviewed OKF computation absence, relative provenance and bundle uncertainty", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  const source = put(cwd, "docs/source.md", markdown([
    "type: Attested Computation", "runtime: python", "x-fak-source-id: source.manual",
    "sources: [{resource: references/source.md}, {resource: all queries in project X}]",
  ]));
  assert.equal(json(cwd).occurrences.length, 0);
  writeFileSync(source, readFileSync(source, "utf8").replace("references/source.md", "references/source%zz.md"));
  assert.equal(json(cwd).occurrences.length, 0);
  writeFileSync(source, readFileSync(source, "utf8").replace("references/source%zz.md", "./references/source%zz.md"));
  assert.equal(json(cwd).occurrences.length, 0);

  writeFileSync(source, readFileSync(source, "utf8").replace("./references/source%zz.md", "https://example.com/source%zz.md"));
  const index = put(cwd, "index.md", "---\ntitle: [\n---\n# Listing");
  const unresolved = json(cwd);
  assert.ok(unresolved.limitations.some(({ capability, location, reason }) =>
    capability === "OKF" && location?.path === "index.md" && /bundle role could not be established/u.test(reason)));
  assert.deepEqual(paths(unresolved, "okfUri"), ["docs/source.md"]);
  assert.ok(!hasCode(unresolved, "okfIndex"));
  writeFileSync(index, "# Listing\n\n- [Source](docs/source.md)");
  const ordinary = json(cwd);
  assert.ok(!ordinary.limitations.some(({ reason }) => /bundle role could not be established/u.test(reason)));
  writeFileSync(index, markdown(["okf_version: '0.3'"], "# Listing\n\n- [Source](docs/source.md)"));
  const identified = json(cwd);
  assert.ok(!identified.limitations.some(({ reason }) => /bundle role could not be established/u.test(reason)));
  assert.deepEqual(paths(identified, "okfUri"), ["docs/source.md"]);
});

test("FR-01: provenance descriptors and explicit URI intent match approved dispositions", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  for (const [resource, invalid] of [
    ["https://example.com/report%zz.pdf", true],
    ["./references/report%zz.md", false],
    ["references/report%zz.md", false],
    ["100%", false],
    ["All transactions during Q1/Q2", false],
  ]) {
    put(cwd, "docs/source.md", markdown([
      "type: Procedure", "x-fak-source-id: source.manual",
      `sources: [{resource: ${JSON.stringify(resource)}}]`,
    ]));
    const report = json(cwd);
    assert.equal(hasCode(report, "okfUri"), invalid, resource);
    assert.equal(report.occurrences.length, invalid ? 1 : 0, resource);
  }
});

test("FR-03: native identifiers support targeted suppression and opaque actor IDs", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  const source = put(cwd, "docs/source.md", markdown([
    "type: Procedure", "x-fak-source-id: source.manual",
    "generated: {by: 'reference_agent/version-1'}",
    "verified: [{by: 'unfamiliar:opaque name / percent%', at: '2026-01-01'}, {by: 'human:Jane Smith', at: '2026-01-01'}]",
    "sources: [{resource: 'All transactions', author: 'team:finance'}]",
  ]));
  assert.equal(json(cwd).occurrences.length, 0);
  writeFileSync(source, markdown([
    "type: Attested Computation", "x-fak-source-id: source.manual",
    "generated: {by: Jane Smith, at: '2026-02-30'}", "resource: bad%zz",
    "runtime: null", "parameters: [{name: x, type: integer, required: 'yes'}]",
    "executor: {receipt: false}",
  ]));
  const original = json(cwd);
  for (const key of ["okfActor", "okfTimestamp", "okfUri", "okfRuntime", "okfParameter", "okfReceipt"]) {
    assert.ok(hasCode(original, key), key);
  }
  put(cwd, "policy.yml", `validate: {suppress: [${diagnostics.okfTimestamp.code}]}`);
  const selected = json(cwd, "--config", "policy.yml", "--fail-on-warnings");
  assert.deepEqual(selected.occurrences.map(({ suppressed, ...item }) => item),
    original.occurrences.map(({ suppressed, ...item }) => item));
  assert.equal(selected.occurrences.filter(({ suppressed }) => suppressed).length, 1);
  assert.equal(selected.occurrences.find(({ suppressed }) => suppressed).code, diagnostics.okfTimestamp.code);
  assert.equal(selected.summary.conformance, "NONCONFORMANT");
  const terminal = invoke(cwd, "--config", "policy.yml");
  assert.ok(!terminal.stdout.includes(diagnostics.okfTimestamp.code));
  assert.ok(terminal.stdout.includes(diagnostics.okfActor.code));
});

test("Native computation metadata tolerates incomplete entries and enforces supplied forms", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  const source = put(cwd, "docs/source.md", markdown([
    "type: Attested Computation", "runtime: example", "x-fak-source-id: source.manual",
    "parameters: [{name: x, type: adopter-specific, required: false, x-extra: allowed}, {name: incomplete}, {type: integer}]",
    "generated: {at: not-a-timestamp}",
    "verified: [{by: incomplete}, {at: not-a-timestamp}]",
    "sources: [{author: incomplete, last_modified: not-a-timestamp}]",
  ]));
  assert.equal(json(cwd).occurrences.length, 0);
  // A supplied computation can point to an unavailable or remote resource.
  // Assessment checks its syntax and never retrieves or executes its text.
  const declared = markdown([
    "type: Attested Computation", "runtime: example", "x-fak-source-id: source.manual",
    "computation: https://invalid.example/never-run.sql",
  ]);
  writeFileSync(source, declared);
  assert.equal(json(cwd).occurrences.length, 0);
  writeFileSync(source, declared + "\n# Computation\n\n~~~sql\nselect 'never execute'\n~~~\n");
  assert.deepEqual(paths(json(cwd), "okfComputationForms"), ["docs/source.md"]);
  writeFileSync(source, declared.replace("never-run.sql", "bad%zz.sql"));
  assert.deepEqual(paths(json(cwd), "okfUri"), ["docs/source.md"]);
});

test("Index sections can omit entries while entries require grouping", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const index = put(cwd, "index.md", markdown(["okf_version: '0.3'"], "# Empty section"));
  assert.equal(json(cwd).occurrences.length, 0);
  writeFileSync(index, markdown(["okf_version: '0.3'"], ""));
  assert.deepEqual(paths(json(cwd), "okfIndex"), ["index.md"]);
  writeFileSync(index, markdown(["okf_version: '0.3'"], "- [Ungrouped](missing.md)\n\n# Later section"));
  assert.deepEqual(paths(json(cwd), "okfIndex"), ["index.md"]);
  writeFileSync(index, markdown(["okf_version: '9.0'"], "# Valid section"));
  const unsupported = json(cwd);
  assert.equal(unsupported.occurrences.length, 0);
  assert.ok(unsupported.limitations.some(({ reason }) => /declared OKF version/u.test(reason)));
});

test("FR-02: content cannot override Markdown ceilings through embedded policy", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({
    extra: "  attributes: {fak-conform: {limits: {markdownStructureBytes: 999999999}}}",
    body: "x".repeat(limits.markdownStructureBytes + 1),
  }));
  const report = json(cwd);
  assert.equal(report.occurrences.length, 0);
  assert.ok(report.limitations.some(({ capability, location }) => capability === "OKF" && location?.path === "knowledge.md"));
  put(cwd, "policy.yml", "limits: {markdownBytes: 999999999}");
  const explicit = json(cwd, "--config", "policy.yml");
  assert.ok(hasCode(explicit, "config"));
  assert.ok(explicit.limitations.some(({ capability }) => capability === "OKF"));
});

test("Unresolved enclosing index does not invent a nested bundle or subordinate violation", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "index.md", "---\ntitle: [\n---\n# Unclassifiable");
  put(cwd, "docs/index.md", markdown(["title: Possible root or subordinate index"], "# Section"));
  const report = json(cwd);
  assert.equal(report.occurrences.length, 0);
  for (const path of ["index.md", "docs/index.md"]) {
    assert.ok(report.limitations.some(({ capability, location, reason }) =>
      capability === "OKF" && location?.path === path && /bundle role could not be established/u.test(reason)));
  }
});

test("FR-02 explicit budgets raise and lower structural evidence independently of embedded policy", (t) => {
  const cwd = fixture(t);
  const candidate = put(cwd, "knowledge.md", manifest({
    extra: `  attributes: {fak-conform: {limits: {markdownStructureBytes: 1}, validate: {suppress: [${diagnostics.okfUri.code}]}}}`,
    body: "Text with no links.\n".repeat(30000),
  }));
  const baseText = readFileSync(candidate, "utf8");
  assert.equal(json(cwd).occurrences.length, 0);
  assert.ok(json(cwd).limitations.some(({ reason }) => /processing limit/u.test(reason)));
  put(cwd, "operator.yml", "limits: {markdownStructureBytes: 700000}");
  const raised = json(cwd, "--config", "operator.yml");
  assert.equal(raised.occurrences.length, 0);
  assert.equal(raised.policy.mode, "EXPLICIT");
  assert.equal(raised.limitations.length, 0);
  writeFileSync(candidate, manifest({ body: "A complete small body." }));
  put(cwd, "operator.yml", "limits: {markdownStructureBytes: 1}");
  const lower = json(cwd, "--config", "operator.yml");
  assert.equal(lower.occurrences.length, 0);
  assert.ok(lower.limitations.some(({ reason }) => /processing limit/u.test(reason)));
  assert.equal(json(cwd, "--strict").limitations.length, 0);
  writeFileSync(candidate, baseText);
  assert.ok(json(cwd, "--strict", "--config", "operator.yml").occurrences.some(({ code }) =>
    code === diagnostics.invocation.code));

  // No secondary byte maximum prevents accepting a large operator budget.
  // The test keeps its actual input small to verify the configuration only.
  writeFileSync(candidate, manifest());
  put(cwd, "operator.yml", "limits: {markdownStructureBytes: 9007199254740991, collectionMarkdownBytes: 9007199254740991}");
  assert.equal(json(cwd, "--config", "operator.yml").occurrences.length, 0);
});

test("FR-02 invalid operator values leave policy unavailable and preserve independent findings", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({ id: "invalid ID", body: "A body that must remain unread" }));
  for (const limitsText of [
    "null", "[]", "{unknown: 1}", "{markdownBytes: 1}",
    "{markdownStructureBytes: 0}", "{markdownStructureBytes: -1}",
    "{markdownStructureBytes: 1.5}", "{markdownStructureBytes: true}",
    "{collectionMarkdownBytes: '1024'}", "{collectionMarkdownBytes: null}",
    "{collectionMarkdownBytes: 9007199254740992}",
  ]) {
    put(cwd, "operator.yml", `limits: ${limitsText}`);
    const report = json(cwd, "--config", "operator.yml");
    assert.ok(hasCode(report, "config"), limitsText);
    assert.ok(hasCode(report, "structure"), limitsText);
    assert.equal(report.policy, undefined, limitsText);
    assert.ok(report.limitations.some(({ capability, location }) =>
      capability === "OKF" && location?.path === "knowledge.md"), limitsText);
  }
});

test("FR-02 aggregate exhaustion keeps metadata and suppression cannot recover missing evidence", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({ body: "A sufficiently long body" }));
  put(cwd, "catalog/entry.md", managedEntry());
  put(cwd, "docs/source.md", markdown(["type: Procedure", "x-fak-source-id: source.manual", "resource: bad%zz"], "More body"));
  put(cwd, "operator.yml", `limits: {collectionMarkdownBytes: 1}
validate: {suppress: [${diagnostics.okfUri.code}]}`);
  const report = json(cwd, "--config", "operator.yml");
  assert.ok(report.limitations.some(({ capability, location }) =>
    capability === "OKF" && location?.path === "knowledge.md"));
  assert.ok(report.limitations.some(({ capability, location }) =>
    capability === "OKF" && location?.path === "docs/source.md"));
  assert.equal(report.occurrences.length, 1);
  assert.equal(report.occurrences[0].code, diagnostics.okfUri.code);
  assert.equal(report.occurrences[0].suppressed, true);
  assert.equal(report.summary.conformance, "NONCONFORMANT");
  assert.equal(report.summary.complete, false);
  assert.equal(report.summary.policyPassed, false);
});

test("FR-02 streaming UTF-8 continues beyond the removed document ceiling", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({
    body: "x".repeat(4 * 1024 * 1024 + 1),
  }));
  // UTF-8 validation must reach the final byte despite structural text
  // already exceeding its separate lexer budget.
  appendFileSync(join(cwd, "knowledge.md"), Buffer.from([0xff]));
  assert.deepEqual(paths(json(cwd), "okfUtf8"), ["knowledge.md"]);
});

test("FRV-02: defined bundle fields establish role before their original YAML types are validated", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  const index = put(cwd, "index.md", "");
  for (const [field, declaration] of [
    ["okf_version", "okf_version: 0.3"],
    ["title", "title: false"],
    ["description", "description: [not, text]"],
    ["license", "license: {value: MIT}"],
    ["okf_version", "okf_version: 9007199254740993"],
  ]) {
    writeFileSync(index, markdown([declaration], "# Entries"));
    const report = json(cwd);
    assert.deepEqual(paths(report, "okfBundleMetadata"), ["index.md"], declaration);
    assert.match(report.occurrences[0].message, new RegExp(field), declaration);
    assert.ok(!report.limitations.some(({ reason }) => /bundle role could not be established/u.test(reason)), declaration);
    assert.ok(!report.limitations.some(({ reason }) => /declared OKF version differs/u.test(reason)), declaration);
  }
  writeFileSync(index, markdown([
    "okf_version: '0.3'", "title: Bundle", "description: Optional text", "license: MIT",
  ], "# Entries"));
  assert.equal(json(cwd).occurrences.length, 0);
  writeFileSync(index, markdown([
    "title: Bundle", "okf_version: ''", "description: null", "license: []",
  ], "# Entries"));
  assert.equal(json(cwd).occurrences.length, 0);

  for (const declaration of ["type: Procedure", "title: null", "title: ''", "title: []", "title: ["]) {
    writeFileSync(index, markdown([declaration], "# Entries"));
    const ambiguous = json(cwd);
    assert.equal(ambiguous.occurrences.length, 0, declaration);
    assert.ok(ambiguous.limitations.some(({ location, reason }) =>
      location?.path === "index.md" && /bundle role could not be established/u.test(reason)), declaration);
  }
  writeFileSync(index, "# Ordinary directory listing");
  assert.equal(json(cwd).limitations.length, 0);
});

test("FRV-02: malformed bundle metadata still establishes applicable hidden-path boundaries", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "index.md", markdown(["okf_version: 0.3"], "# Entries"));
  put(cwd, ".source.md", managedSource());
  put(cwd, "catalog/entry.md", managedEntry({ location: ".source.md" }));
  const report = json(cwd);
  assert.deepEqual(paths(report, "okfBundleMetadata"), ["index.md"]);
  assert.deepEqual(paths(report, "sourceUnavailable"), ["catalog/entry.md"]);
  assert.ok(report.occurrences.some(({ code, message }) =>
    code === diagnostics.sourceUnavailable.code && /outside the applicable OKF bundle/u.test(message)));
  assert.ok(!hasCode(report, "orphan"));
});

test("FRV-01: offset-aware leap-second placement rejects impossible timestamps and preserves occurrence uncertainty", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/entry.md", managedEntry());
  const source = put(cwd, "docs/source.md", managedSource());
  for (const value of [
    "1990-12-31T23:59:60Z",
    "1990-12-31T15:59:60-08:00",
    "1991-01-01T00:59:60+01:00",
    "2016-12-31t23:59:60.5z",
    "2017-01-01T00:00:60+00:01",
    "2025-03-31T23:59:60Z",
  ]) {
    writeFileSync(source, markdown([
      "type: Procedure", "x-fak-source-id: source.manual", `stale_after: '${value}'`,
    ]));
    const possible = json(cwd);
    assert.equal(possible.occurrences.length, 0, value);
    assert.ok(possible.limitations.some(({ capability, location, reason }) =>
      capability === "OKF" && location?.path === "docs/source.md" && /actual occurrence remains unverified/u.test(reason)), value);
  }
  for (const value of [
    "2016-12-31T12:59:60Z",
    "2016-12-31T23:58:60Z",
    "2016-12-30T23:59:60Z",
    "2017-01-01T00:00:60Z",
    "2017-01-01T00:59:60-01:00",
    "2016-12-31T23:59:60+00:01",
    "2016-12-31T23:59:61Z",
    "2016-12-31T24:00:60Z",
    "2016-02-30T23:59:60Z",
  ]) {
    writeFileSync(source, markdown([
      "type: Procedure", "x-fak-source-id: source.manual", `stale_after: '${value}'`,
    ]));
    const invalid = json(cwd);
    assert.deepEqual(paths(invalid, "okfTimestamp"), ["docs/source.md"], value);
    assert.ok(!invalid.limitations.some(({ reason }) => /actual occurrence remains unverified/u.test(reason)), value);
  }
  writeFileSync(source, markdown([
    "type: Procedure", "x-fak-source-id: source.manual", "stale_after: '2016-12-31T23:59:59Z'",
  ]));
  assert.equal(json(cwd).limitations.length, 0);

  // Leap occurrence uncertainty cannot erase an independent field violation.
  writeFileSync(source, markdown([
    "type: Procedure", "x-fak-source-id: source.manual",
    "stale_after: '1990-12-31T23:59:60Z'", "resource: bad%zz",
  ]));
  const partial = json(cwd);
  assert.deepEqual(paths(partial, "okfUri"), ["docs/source.md"]);
  assert.equal(partial.summary.conformance, "NONCONFORMANT");
  assert.ok(partial.limitations.some(({ reason }) => /actual occurrence remains unverified/u.test(reason)));
});

test("INC03: completion, policy and evidence gaps agree in JSON and terminal", (t) => {
  const cwd = fixture(t);
  const manifestPath = put(cwd, "knowledge.md", manifest());
  const card = put(cwd, "catalog/card.md", managedEntry());
  put(cwd, "docs/source.md", managedSource());
  const original = readFileSync(card, "utf8");
  const verify = (expected, ...args) => {
    const report = json(cwd, ...args);
    const output = invoke(cwd, ...args);
    assert.deepEqual([report.summary.conformance, report.summary.complete, report.summary.policyPassed, report.summary.exitCode], expected);
    assert.equal(output.status, expected[3]);
    assert.match(output.stdout, new RegExp(`FAK conformance ${expected[0]}`));
    assert.match(output.stdout, new RegExp(`Assessment ${expected[1] ? "complete" : "incomplete"} .* Exit ${expected[3]}`));
    return report;
  };
  verify(["CONFORMANT", true, true, 0]);
  writeFileSync(card, original.replace("title: A catalog entry", "title: ''"));
  const bad = verify(["NONCONFORMANT", true, false, 1]);
  assert.ok(hasCode(bad, "entryRecord"));
  const cfg = put(cwd, "policy.yml", `validate:\n  suppress: [${diagnostics.entryRecord.code}]\n`);
  const suppressed = verify(["NONCONFORMANT", true, true, 0], "--config", cfg);
  assert.ok(suppressed.occurrences.some((item) => item.code === diagnostics.entryRecord.code && item.suppressed));
  assert.doesNotMatch(invoke(cwd, "--config", cfg).stdout, new RegExp(diagnostics.entryRecord.code));
  const mixed = verify(["NONCONFORMANT", false, false, 2], "--config", cfg, "--source-root", "docs");
  assert.ok(mixed.occurrences.some((item) => item.suppressed));
  writeFileSync(card, original);
  verify(["UNDETERMINED", false, false, 2], "--source-root", "docs");
  writeFileSync(cfg, "limits: {markdownStructureBytes: 0}");
  verify(["UNDETERMINED", false, false, 2], "--config", cfg);
  writeFileSync(cfg, "common: {suppress: [FAK-COMMON-ADVISORY-UNKNOWN_RULE]}");
  verify(["CONFORMANT", true, false, 1], "--config", cfg, "--fail-on-warnings");
  assert.equal(readFileSync(manifestPath, "utf8"), manifest());
  assert.equal(readFileSync(card, "utf8"), original);
});

test("completion distinguishes known exclusions and incomplete metadata", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "index.md", markdown(["title: Bundle"], "# Entries"));
  put(cwd, ".hidden.md", managedSource());
  const excluded = json(cwd);
  assert.equal(excluded.summary.conformance, "CONFORMANT");
  assert.equal(excluded.summary.exitCode, 0);
  assert.match(excluded.scope.description, /Hidden paths outside an established OKF bundle/u);
  put(cwd, "catalog/broken.md", managedEntry().replace("description: A synthetic unit", "description: .nan"));
  const incomplete = json(cwd);
  assert.equal(incomplete.summary.conformance, "NONCONFORMANT");
  assert.equal(incomplete.summary.complete, false);
  assert.equal(incomplete.summary.exitCode, 2);
  assert.equal(incomplete.capabilities.okf.status, "UNCONFIRMED");
});


test("invalid managed metadata reports its cause without inventing a processing limit", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "catalog/card.md", managedEntry());
  for (const body of ["---\ntype: Procedure\nx-fak-source-id: source.manual\nbroken: [\n---\n",
    markdown(["type: Procedure", "x-fak-source-id: source.manual", "broken: .nan"])]) {
    put(cwd, "docs/source.md", body);
    const report = json(cwd);
    const occurrence = report.occurrences.find(({code}) => code === diagnostics.sourceUnavailable.code);
    assert.match(occurrence.message, /Invalid managed-source metadata/u);
    assert.doesNotMatch(occurrence.message, /processing.*limit/u);
    assert.deepEqual([report.summary.conformance, report.summary.complete, report.summary.policyPassed, report.summary.exitCode],
      ["NONCONFORMANT", false, false, 2]);
  }
});

/** A complete local bundle with both initial lint concerns and a populated index. */
function lintFixture(t, extra = "") {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest({ extra }));
  put(cwd, "catalog/card.md", managedEntry());
  put(cwd, "docs/source.md", markdown([
    "type: Procedure", "x-fak-source-id: source.manual",
    "generated: {by: fixture/generator, at: '2026-12-31'}",
    "verified: [{by: fixture/verifier, at: '2026-12-31'}, {by: fixture/verifier, at: '2027-01-01'}]",
  ]));
  put(cwd, "index.md", markdown(["okf_version: '0.3'"], "# Navigation\n\n- Material pending"));
  put(cwd, "docs/index.md", "# Documents\n\n- [Source](source.md)");
  return cwd;
}

const lintOccurrences = (report) => report.occurrences.filter(({ type }) => type === "LINT");
const lintPolicy = (list) => `  attributes:\n    fak-conform:\n      lint:\n        suppress: ${list}`;

test("LINT-001/004/005/007/008/011: opt-in checks, documented commands, policy overrides and warning exits", (t) => {
  const cwd = lintFixture(t);
  const snapshot = () => readdirSync(cwd, { recursive: true, withFileTypes: true })
    .filter((item) => item.isFile())
    .map(({ parentPath, name }) => join(parentPath, name)).sort()
    .map((path) => [path, readFileSync(path)]);
  const before = snapshot();
  const baseline = json(cwd);
  assert.equal(baseline.capabilities.lint.status, "NOT_REQUESTED");
  assert.equal(baseline.summary.exitCode, 0);
  assert.deepEqual(baseline.occurrences, []);
  assert.equal(invoke(cwd).status, 0);

  const linted = json(cwd, "--lint");
  assert.equal(linted.lintRequested, true);
  assert.equal(linted.capabilities.lint.status, "COMPLETE");
  assert.deepEqual(
    [linted.summary.conformance, linted.summary.complete, linted.summary.policyPassed, linted.summary.exitCode],
    ["CONFORMANT", true, true, 0],
  );
  assert.deepEqual(linted.capabilities.fak, baseline.capabilities.fak);
  assert.deepEqual(linted.capabilities.okf, baseline.capabilities.okf);
  const concerns = lintOccurrences(linted);
  assert.equal(concerns.length, 2);
  assert.deepEqual(concerns.map(({ code, location, category, severity }) => [code, location.path, category, severity]).sort(), [
    [diagnostics.lintDateOnly.code, "docs/source.md", "ADVISORY", "WARNING"],
    [diagnostics.lintEmptyIndex.code, "index.md", "ADVISORY", "WARNING"],
  ]);
  assert.match(concerns.find(({ code }) => code === diagnostics.lintDateOnly.code).message,
    /generated\.at and verified\[\]\.at.*UTC offset/u);
  assert.match(invoke(cwd, "--lint").stdout, /Lint COMPLETE/u);
  assert.equal(invoke(cwd, "--lint", "--strict").status, 0);
  const gated = json(cwd, "--lint", "--fail-on-warnings");
  assert.deepEqual([gated.summary.conformance, gated.summary.complete, gated.summary.policyPassed, gated.summary.exitCode],
    ["CONFORMANT", true, false, 1]);
  assert.equal(invoke(cwd, "--lint", "--fail-on-warnings").status, 1);
  assert.deepEqual(snapshot(), before);

  const codes = `[${diagnostics.lintDateOnly.code}, ${diagnostics.lintEmptyIndex.code}]`;
  put(cwd, "knowledge.md", manifest({ extra: lintPolicy(codes) }));
  const options = ["--lint", "--fail-on-warnings"];
  const embedded = json(cwd, ...options);
  assert.equal(embedded.summary.exitCode, 0);
  assert.deepEqual(embedded.summary.total, { detected: 2, suppressed: 2, reported: 0 });
  assert.ok(lintOccurrences(embedded).every(({ suppressed, severity }) => suppressed && severity === "WARNING"));
  assert.doesNotMatch(invoke(cwd, ...options).stdout, /FAK-LINT-ADVISORY/u);
  for (const override of [["--strict"], ["--config", put(cwd, "policy.yml", "{}")]]) {
    const result = json(cwd, ...options, ...override);
    assert.equal(result.summary.conformance, embedded.summary.conformance);
    assert.equal(result.summary.exitCode, 1);
    assert.deepEqual(result.summary.total, { detected: 2, suppressed: 0, reported: 2 });
  }
  const explicit = put(cwd, "policy.yml", `lint: {suppress: ${codes}}`);
  assert.equal(json(cwd, ...options, "--config", explicit).summary.total.suppressed, 2);
  assert.equal(json(cwd, "--config", explicit).summary.exitCode, 0);
});

test("LINT-002/003: whole-base gating preserves suppressed violations and independent incomplete evidence", (t) => {
  const cwd = lintFixture(t);
  put(cwd, "catalog/card.md", managedEntry().replace("title: A catalog entry", "title: ''"));
  const config = put(cwd, "policy.yml", `validate: {suppress: [${diagnostics.entryRecord.code}]}`);
  const suppressed = json(cwd, "--lint", "--config", config);
  assert.equal(suppressed.capabilities.lint.status, "NOT_APPLICABLE");
  assert.match(suppressed.capabilities.lint.reason, /normative violation/u);
  assert.match(invoke(cwd, "--lint", "--config", config).stdout, /Lint NOT_APPLICABLE/u);
  assert.deepEqual([suppressed.summary.conformance, suppressed.summary.complete, suppressed.summary.exitCode],
    ["NONCONFORMANT", true, 0]);
  assert.ok(suppressed.occurrences.some(({ code, suppressed }) => code === diagnostics.entryRecord.code && suppressed));
  assert.deepEqual(lintOccurrences(suppressed), []);

  const narrowed = ["--lint", "--source-root", "docs", "--config", config];
  const mixed = json(cwd, ...narrowed);
  assert.equal(mixed.capabilities.lint.status, "NOT_APPLICABLE");
  assert.match(mixed.capabilities.lint.reason, /incomplete/u);
  assert.deepEqual([mixed.summary.conformance, mixed.summary.complete, mixed.summary.exitCode],
    ["NONCONFORMANT", false, 2]);
  assert.ok(hasCode(mixed, "entryRecord"));
  assert.deepEqual(lintOccurrences(mixed), []);
  put(cwd, "catalog/card.md", managedEntry());
  const incomplete = json(cwd, ...narrowed);
  assert.deepEqual([incomplete.summary.conformance, incomplete.summary.complete, incomplete.summary.exitCode],
    ["UNDETERMINED", false, 2]);
  assert.equal(incomplete.capabilities.lint.status, "NOT_APPLICABLE");
});

test("LINT-004/005/006: ordinary indexes and absent, ignored or precise timestamps add no advice", (t) => {
  const cwd = fixture(t);
  put(cwd, "knowledge.md", manifest());
  put(cwd, "index.md", "# Ordinary notes");
  put(cwd, "catalog/card.md", managedEntry());
  put(cwd, "docs/source.md", markdown([
    "type: Procedure", "x-fak-source-id: source.manual",
    "generated: {at: '2026-12-31'}",
    "verified: [{at: '2026-12-31'}, {by: fixture/verifier, at: '2026-12-31T15:12:00+01:00'}]",
    "stale_after: '2026-12-31'",
  ]));
  for (const extra of [undefined, markdown(["okf_version: '0.3'"], "# Navigation\n\n- [Source](docs/source.md)")]) {
    if (extra) put(cwd, "index.md", extra);
    const report = json(cwd, "--lint");
    assert.equal(report.capabilities.lint.status, "COMPLETE");
    assert.equal(report.summary.complete, true);
    assert.equal(report.summary.exitCode, 0);
    assert.deepEqual(report.occurrences, []);
  }
});

test("LINT-009/010: lint policy validation respects request, namespaces and precedence", (t) => {
  const cwd = lintFixture(t);
  for (const list of ["[invalid]", `[${diagnostics.structure.code}]`, `[${diagnostics.internal.code}]`]) {
    put(cwd, "knowledge.md", manifest({ extra: lintPolicy(list) }));
    assert.equal(json(cwd).summary.exitCode, 0);
    const report = json(cwd, "--lint");
    assert.equal(report.summary.exitCode, 2);
    assert.ok(hasCode(report, "config"));
    assert.equal(report.policy, undefined);
    assert.equal(report.capabilities.lint.status, "NOT_APPLICABLE");
    assert.equal(json(cwd, "--lint", "--strict").summary.exitCode, 0);
    const explicit = put(cwd, "explicit.yml", `lint: {suppress: ${list}}`);
    assert.ok(hasCode(json(cwd, "--config", explicit), "config"));
  }
  put(cwd, "knowledge.md", manifest({ extra: lintPolicy("[FAK-LINT-ADVISORY-FUTURE_RULE]") }));
  assert.ok(!hasCode(json(cwd), "unknownSuppression"));
  assert.ok(hasCode(json(cwd, "--lint"), "unknownSuppression"));
  const unknown = json(cwd, "--lint", "--fail-on-warnings");
  assert.equal(unknown.summary.exitCode, 1);
  assert.equal(unknown.capabilities.lint.status, "COMPLETE");
  assert.ok(unknown.occurrences.some(({ type, code, severity }) =>
    type === "COMMON" && code === diagnostics.unknownSuppression.code && severity === "WARNING"));
  const noCandidates = fixture(t);
  put(noCandidates, "knowledge.md", manifest({ extra: lintPolicy(`[${diagnostics.lintDateOnly.code}]`) }));
  assert.deepEqual(json(noCandidates, "--lint").occurrences, []);
});

test("LINT-013: verbose detections stream during assessment and preserve final stdout, policy and read scope", (t) => {
  const cwd = lintFixture(t, lintPolicy(`[${diagnostics.lintDateOnly.code}]`));
  // Record actual file opens inside the fixture in the same stderr stream.
  // A detection before a subsequent read proves it was emitted during
  // assessment. Comparing traces also detects file reads added by lint.
  // Use the same native root spelling as the CLI for Windows path aliases.
  const traceReads = `
    import fs from "node:fs";
    import { syncBuiltinESMExports } from "node:module";
    import { isAbsolute, relative, sep } from "node:path";
    const root = fs.realpathSync.native(process.cwd());
    const open = fs.openSync;
    fs.openSync = (path, ...args) => {
      if (typeof path === "string") {
        const display = relative(root, path);
        if (display && !isAbsolute(display) && display.split(sep)[0] !== "..") {
          process.stderr.write("READ " + display.split(sep).join("/") + "\\n");
        }
      }
      return open(path, ...args);
    };
    syncBuiltinESMExports();
  `;
  const traced = (...args) => {
    const result = spawnSync(process.execPath, [
      "--import", `data:text/javascript,${encodeURIComponent(traceReads)}`, cli, ...args, "--json",
    ], { cwd, encoding: "utf8", timeout: 10_000, env: { ...process.env, NODE_OPTIONS: "" } });
    assert.ifError(result.error);
    assert.equal(result.signal, null);
    return result;
  };
  const plain = traced();
  const verbose = traced("--lint", "--verbose");
  const unobserved = invoke(cwd, "--lint", "--json");
  assert.equal(verbose.stdout, unobserved.stdout);
  assert.equal(verbose.status, unobserved.status);
  assert.match(verbose.stderr, /^PROGRESS .+/mu);
  assert.match(verbose.stderr, new RegExp(`^DETECTED ${diagnostics.lintDateOnly.code} \\(docs/source\\.md\\)`, "mu"));
  const report = JSON.parse(verbose.stdout);
  assert.ok(validate(report), JSON.stringify(validate.errors));
  assert.ok(report.occurrences.some(({ code, suppressed }) => code === diagnostics.lintDateOnly.code && suppressed));
  const reads = (result) => result.stderr.match(/^READ .+$/gmu) ?? [];
  assert.ok(reads(plain).includes("READ docs/source.md"), plain.stderr);
  assert.deepEqual(reads(verbose), reads(plain));

  const normPolicy = `  attributes:\n    fak-conform:\n      validate:\n        suppress: [${diagnostics.structure.code}]`;
  put(cwd, "knowledge.md", manifest({ id: "invalid id", extra: normPolicy }));
  const partial = traced("--lint", "--verbose");
  const detection = partial.stderr.indexOf(`DETECTED ${diagnostics.structure.code}`);
  const laterRead = partial.stderr.indexOf("READ docs/source.md");
  assert.ok(detection >= 0 && laterRead > detection, partial.stderr);
  assert.ok(JSON.parse(partial.stdout).occurrences.some(({ code, suppressed }) =>
    code === diagnostics.structure.code && suppressed));
});

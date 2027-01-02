/**
 * Run via npm run test:package after npm ci. Pack the real artifact, install
 * it without lifecycle scripts into a fresh npm prefix, then
 * invoke its platform bin shim from a clean synthetic base. Verify the
 * installed copy, including behavior when a packaged schema is absent.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv2020 } from "ajv/dist/2020.js";
import { diagnostics } from "../dist/diagnostics.js";
import { managedEntry, managedSource, manifest, markdown } from "./fixture.mjs";

const npm = process.env.npm_execpath;
assert.ok(npm, "launch this check through npm run test:package");
const windows = process.platform === "win32";
const scratch = realpathSync(mkdtempSync(join(tmpdir(), "fak-pack-")));
const checkout = fileURLToPath(new URL("../", import.meta.url));
const schema = JSON.parse(readFileSync(join(checkout, "docs/requirements/report/report.schema.json"), "utf8"));
const validate = new Ajv2020({ strict: false }).compile(schema);

/** Run npm using the same Node and npm that launched this check. */
function npmResult(cwd, ...args) {
  const result = spawnSync(process.execPath, [npm, ...args], { cwd, encoding: "utf8", timeout: 60_000 });
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
  return result.stdout;
}

/**
 * Execute npm's installed .cmd shim on Windows and the shebang bin on Unix.
 * Windows receives fixed test-only flags and a quoted temporary shim path.
 */
function binResult(shim, cwd, ...args) {
  const env = { ...process.env, NODE_OPTIONS: `--import=${new URL("./no-network.mjs", import.meta.url).href}` };
  const settings = { cwd, encoding: "utf8", env, timeout: 15_000 };
  const result = windows
    ? spawnSync(process.env.ComSpec ?? "cmd.exe",
      ["/d", "/s", "/c", `""${shim}" ${args.join(" ")}"`], { ...settings, windowsVerbatimArguments: true })
    : spawnSync(shim, args, settings);
  assert.ifError(result.error);
  assert.equal(result.signal, null);
  assert.equal(result.stderr, "");
  return result;
}

/** Assert report shape and partial exit from the actual installed executable. */
function installedReport(shim, cwd, ...args) {
  const result = binResult(shim, cwd, ...args, "--json");
  const report = JSON.parse(result.stdout);
  assert.ok(validate(report), JSON.stringify(validate.errors));
  assert.equal(report.summary.exitCode, result.status);
  return report;
}

try {
  const [packed] = JSON.parse(npmResult(checkout, "pack", "--ignore-scripts", "--json", "--pack-destination", scratch));
  for (const { path } of packed.files) {
    assert.match(path, /^(?:dist\/[^/]+\.js|assets\/fak\/(?:LICENSE|README\.md|(?:manifest|common|catalog-entry|managed-source)\.schema\.json)|LICENSE|README\.md|package\.json)$/u);
  }
  for (const path of ["dist/cli.js", "assets/fak/manifest.schema.json", "assets/fak/common.schema.json", "assets/fak/catalog-entry.schema.json",
    "assets/fak/managed-source.schema.json", "assets/fak/LICENSE"]) {
    assert.ok(packed.files.some((entry) => entry.path === path), path);
  }

  const installation = join(scratch, "installation");
  const base = join(scratch, "base");
  mkdirSync(installation);
  mkdirSync(base);
  mkdirSync(join(base, "catalog"));
  mkdirSync(join(base, "docs"));
  npmResult(installation, "install", "--prefer-offline", "--ignore-scripts", "--no-audit", "--no-fund",
    "--omit=dev", join(scratch, packed.filename));
  const modules = join(installation, "node_modules");
  const shim = join(modules, ".bin", windows ? "fak-conform.cmd" : "fak-conform");
  assert.equal(existsSync(join(modules, "typescript")), false);
  assert.equal(binResult(shim, base, "--version").status, 0);
  const file = join(base, "knowledge.md");
  const original = manifest();
  writeFileSync(file, original);
  const entry = join(base, "catalog", "entry.md");
  const source = join(base, "docs", "source.md");
  const entryText = managedEntry().replace("\n---\n", "\n    selection: A source-specific passage\n---\n");
  writeFileSync(entry, managedEntry());
  writeFileSync(source, managedSource("label.manual"));
  const plain = installedReport(shim, base);
  assert.deepEqual([plain.summary.conformance, plain.summary.complete, plain.summary.policyPassed, plain.summary.exitCode],
    ["CONFORMANT", true, true, 0]);
  writeFileSync(entry, entryText);
  const tree = readdirSync(base, { recursive: true }).sort();
  const initial = installedReport(shim, base);
  assert.equal(initial.occurrences.length, 0);
  assert.equal(initial.specification.contractVersion, "0.1.0-draft.1");
  assert.equal(initial.specification.sourceRevision, "2f1719c4ef6b740ec09335633ca76e1d126ebd4a");
  assert.deepEqual([initial.summary.conformance, initial.summary.complete, initial.summary.policyPassed, initial.summary.exitCode],
    ["CONFORMANT", true, true, 0]);
  assert.match(initial.scope.description, /Passage verification/u);
  assert.equal(initial.limitations.length, 0);

  // The installed shim loads the lexer with network access explicitly
  // disabled. Markdown syntax and managed identity remain independent.
  writeFileSync(source, markdown(["type: Procedure", "x-fak-source-id: label.manual"],
    "[invalid destination](<space here.md>) [missing but valid](missing.md)"));
  const native = installedReport(shim, base);
  assert.deepEqual(native.occurrences.map(({ code, location }) => [code, location?.path]),
    [[diagnostics.okfUri.code, "docs/source.md"]]);
  writeFileSync(source, markdown(["type: Attested Computation", "runtime: example",
    "x-fak-source-id: label.manual", "computation: https://invalid.example/never-run.sql",
    "sources: [{resource: './references/report%zz.md'}, {resource: '100%'}]"]));
  assert.equal(installedReport(shim, base).occurrences.length, 0);
  const operatorConfig = join(base, "operator.yml");
  writeFileSync(operatorConfig, "limits: {markdownStructureBytes: 1, collectionMarkdownBytes: 1024}");
  writeFileSync(source, managedSource("label.manual", "A body longer than one byte"));
  const bounded = installedReport(shim, base, "--config", "operator.yml");
  assert.equal(bounded.occurrences.length, 0);
  assert.equal(bounded.policy.mode, "EXPLICIT");
  assert.ok(bounded.limitations.some(({ capability, location }) =>
    capability === "OKF" && location?.path === "docs/source.md"));
  rmSync(operatorConfig);
  writeFileSync(source, managedSource("label.manual"));
  const bundleIndex = join(base, "index.md");
  writeFileSync(bundleIndex, markdown(["okf_version: 0.3"], "# Entries"));
  const typedBundle = installedReport(shim, base);
  assert.deepEqual(typedBundle.occurrences.map(({ code, location }) => [code, location?.path]),
    [[diagnostics.okfBundleMetadata.code, "index.md"]]);
  writeFileSync(source, markdown(["type: Procedure", "x-fak-source-id: label.manual",
    "stale_after: '1990-12-31T23:59:60Z'"]));
  const leap = installedReport(shim, base);
  assert.ok(!leap.occurrences.some(({ code }) => code === diagnostics.okfTimestamp.code));
  assert.ok(leap.limitations.some(({ reason }) => /actual occurrence remains unverified/u.test(reason)));
  assert.ok(leap.occurrences.some(({ code }) => code === diagnostics.okfBundleMetadata.code));
  rmSync(bundleIndex);
  writeFileSync(source, managedSource("label.manual"));

  // Exercise both opt-in rules through the same installed, offline shim.
  // The final warning gate can fail a complete conformant assessment.
  const lintSource = markdown([
    "type: Procedure", "x-fak-source-id: label.manual",
    "generated: {by: fixture/generator, at: '2026-12-31'}",
  ]);
  const lintIndex = markdown(["okf_version: '0.3'"], "# Navigation");
  writeFileSync(source, lintSource);
  writeFileSync(bundleIndex, lintIndex);
  const linted = installedReport(shim, base, "--lint", "--strict", "--fail-on-warnings");
  assert.equal(linted.capabilities.lint.status, "COMPLETE");
  assert.deepEqual([linted.summary.conformance, linted.summary.complete, linted.summary.policyPassed, linted.summary.exitCode],
    ["CONFORMANT", true, false, 1]);
  assert.deepEqual(linted.occurrences.map(({ code }) => code).sort(),
    [diagnostics.lintDateOnly.code, diagnostics.lintEmptyIndex.code]);
  assert.equal(readFileSync(source, "utf8"), lintSource);
  assert.equal(readFileSync(bundleIndex, "utf8"), lintIndex);
  rmSync(bundleIndex);
  writeFileSync(source, managedSource("label.manual"));

  // MSI-006: invoke the installed CLI under the default ownership
  // convention. Only the unmatched marked source belongs in orphan findings.
  const orphanBase = join(scratch, "orphan-base");
  const nested = join(orphanBase, "nested");
  mkdirSync(join(orphanBase, "catalog"), { recursive: true });
  mkdirSync(join(orphanBase, "docs"));
  mkdirSync(nested);
  writeFileSync(join(orphanBase, "knowledge.md"), manifest());
  writeFileSync(join(orphanBase, "catalog", "card.md"), managedEntry());
  writeFileSync(join(orphanBase, "docs", "source.md"), managedSource());
  writeFileSync(join(orphanBase, "docs", "orphan.md"), managedSource("source.orphan"));
  writeFileSync(join(orphanBase, "docs", "ordinary.md"), "An ordinary note.");
  writeFileSync(join(nested, "knowledge.md"), manifest({ id: "base.independent" }));
  writeFileSync(join(nested, "foreign.md"), managedSource("source.foreign"));
  const orphanTree = readdirSync(orphanBase, { recursive: true }).sort();
  const reverse = installedReport(shim, orphanBase);
  assert.deepEqual(reverse.occurrences.map(({ code, location }) => [code, location?.path]),
    [[diagnostics.orphan.code, "docs/orphan.md"]]);
  assert.equal(reverse.summary.conformance, "NONCONFORMANT");
  assert.deepEqual(readdirSync(orphanBase, { recursive: true }).sort(), orphanTree);
  assert.equal(readFileSync(join(orphanBase, "docs", "orphan.md"), "utf8"), managedSource("source.orphan"));

  // Change only the destination identity, so the installed outcome proves
  // that it inspected the declared file and ran the new comparison.
  const changedSource = managedSource("source.different");
  writeFileSync(source, changedSource);
  const mismatch = installedReport(shim, base);
  // Verify that the packaged executable preserves both generic references
  // after serializing the mismatch to schema-valid JSON.
  const mismatches = mismatch.occurrences.filter(({ code }) => code === diagnostics.sourceMismatch.code);
  assert.equal(mismatches.length, 1);
  assert.deepEqual(mismatches[0].location, { path: "docs/source.md", artifactType: "MANAGED_SOURCE" });
  assert.deepEqual(mismatches[0].context, { path: "catalog/entry.md", artifactType: "CATALOG_ENTRY" });
  assert.equal(mismatch.summary.conformance, "NONCONFORMANT");
  assert.equal(readFileSync(entry, "utf8"), entryText);
  assert.equal(readFileSync(source, "utf8"), changedSource);
  assert.deepEqual(readdirSync(base, { recursive: true }).sort(), tree);
  assert.equal(readFileSync(file, "utf8"), original);

  // Asset damage must not erase independently established forward identity.
  const managedAsset = join(modules, "fak-conform", "assets", "fak", "managed-source.schema.json");
  const managedBytes = readFileSync(managedAsset);
  rmSync(managedAsset);
  const partial = installedReport(shim, base);
  assert.ok(partial.occurrences.some(({ code }) => code === diagnostics.assets.code));
  assert.ok(partial.occurrences.some(({ code }) => code === diagnostics.sourceMismatch.code));
  writeFileSync(managedAsset, managedBytes);
  const manifestAsset = join(modules, "fak-conform", "assets", "fak", "manifest.schema.json");
  const manifestBytes = readFileSync(manifestAsset);
  rmSync(manifestAsset);
  const noManifestSchema = installedReport(shim, base);
  assert.ok(noManifestSchema.occurrences.some(({ code }) => code === diagnostics.assets.code));
  assert.ok(noManifestSchema.occurrences.some(({ code }) => code === diagnostics.sourceMismatch.code));
  writeFileSync(manifestAsset, manifestBytes);
  writeFileSync(source, managedSource());

  // A matching path and ID cannot establish reverse eligibility if the
  // installed contract for the canonical relationship is unavailable.
  const catalogAsset = join(modules, "fak-conform", "assets", "fak", "catalog-entry.schema.json");
  const catalogBytes = readFileSync(catalogAsset);
  rmSync(catalogAsset);
  const noRelationshipSchema = installedReport(shim, base);
  assert.ok(noRelationshipSchema.occurrences.some(({ code }) => code === diagnostics.assets.code));
  assert.ok(!noRelationshipSchema.occurrences.some(({ code }) => code === diagnostics.orphan.code));
  assert.ok(noRelationshipSchema.limitations.some(({ location, reason }) =>
    location?.path === "docs/source.md" && /absence/u.test(reason)));
  writeFileSync(catalogAsset, catalogBytes);

  // A wrong-case entry may be openable on the host but cannot supply the
  // required manifest. Test with a separate directory to avoid case-only renames.
  const wrongCaseBase = join(scratch, "wrong-case");
  mkdirSync(wrongCaseBase);
  writeFileSync(join(wrongCaseBase, "Knowledge.md"), original);
  const missingExact = installedReport(shim, wrongCaseBase);
  assert.ok(missingExact.occurrences.some(({ code }) => code === diagnostics.manifestEntry.code));
  assert.equal(missingExact.summary.conformance, "NONCONFORMANT");

  // A malformed manifest proves actual schema assessment on every platform.
  const invalid = manifest({ id: "invalid id" });
  writeFileSync(file, invalid);
  const assessed = installedReport(shim, base);
  assert.ok(assessed.occurrences.some(({ code }) => code === diagnostics.structure.code));
  assert.equal(assessed.summary.conformance, "NONCONFORMANT");

  // Missing or corrupt installed assets affect only dependent checks.
  const wrongEnvelope = original.replace("type: Knowledge Base", "type: Other");
  writeFileSync(file, wrongEnvelope);
  const asset = join(modules, "fak-conform", "assets", "fak", "common.schema.json");
  writeFileSync(asset, "{}");
  for (const damaged of ["altered", "missing"]) {
    if (damaged === "missing") rmSync(asset);
    const report = installedReport(shim, base);
    assert.ok(report.occurrences.some(({ code }) => code === diagnostics.assets.code), damaged);
    assert.ok(report.occurrences.some(({ code }) => code === diagnostics.envelope.code), damaged);
    assert.equal(report.summary.conformance, "NONCONFORMANT");
    assert.equal(report.specification.sourceRevision, undefined);
  }
  assert.equal(readFileSync(file, "utf8"), wrongEnvelope);
  console.log(`Installed-package checks passed on ${process.platform} ${process.arch} with Node ${process.version}.`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

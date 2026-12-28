/**
 * Run via npm run test:package after npm ci. Pack the real artifact, install
 * it without scripts or network access using the populated npm cache, then
 * invoke its platform bin shim from a clean synthetic base. Verify the
 * installed copy, including behavior when a packaged schema is absent.
 */
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { Ajv2020 } from "ajv/dist/2020.js";
import { diagnostics } from "../dist/diagnostics.js";
import { manifest } from "./fixture.mjs";

const npm = process.env.npm_execpath;
assert.ok(npm, "launch this check through npm run test:package");
const windows = process.platform === "win32";
const linux = process.platform === "linux";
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
function installedReport(shim, cwd) {
  const result = binResult(shim, cwd, "--json");
  assert.equal(result.status, 2, result.stdout);
  const report = JSON.parse(result.stdout);
  assert.ok(validate(report), JSON.stringify(validate.errors));
  assert.equal(report.summary.exitCode, 2);
  assert.equal(report.summary.complete, false);
  return report;
}

try {
  const [packed] = JSON.parse(npmResult(checkout, "pack", "--ignore-scripts", "--json", "--pack-destination", scratch));
  for (const { path } of packed.files) {
    assert.match(path, /^(?:dist\/[^/]+\.js|assets\/fak\/(?:LICENSE|README\.md|(?:manifest|common)\.schema\.json)|LICENSE|README\.md|package\.json)$/u);
  }
  for (const path of ["dist/cli.js", "assets/fak/manifest.schema.json", "assets/fak/common.schema.json", "assets/fak/LICENSE"]) {
    assert.ok(packed.files.some((entry) => entry.path === path), path);
  }

  const installation = join(scratch, "installation");
  const base = join(scratch, "base");
  mkdirSync(installation);
  mkdirSync(base);
  npmResult(installation, "install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund",
    "--omit=dev", join(scratch, packed.filename));
  const modules = join(installation, "node_modules");
  const shim = join(modules, ".bin", windows ? "fak-conform.cmd" : "fak-conform");
  assert.equal(existsSync(join(modules, "typescript")), false);
  assert.equal(binResult(shim, base, "--version").status, 0);
  const file = join(base, "knowledge.md");
  const original = manifest();
  writeFileSync(file, original);
  const initial = installedReport(shim, base);
  if (linux) {
    assert.equal(initial.occurrences.length, 0);
    assert.equal(initial.specification.contractVersion, "0.1.0-draft.1");
    assert.equal(initial.summary.conformance, "UNDETERMINED");

    // A corrupted install must fail locally even when the manifest is valid
    // enough to select the pinned contract. Preserve an independent violation.
    writeFileSync(file, original.replace("type: Knowledge Base", "type: Other"));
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
  } else {
    assert.match(initial.occurrences[0].message, /no-follow/u);
    assert.equal(initial.specification, undefined);
  }
  assert.equal(readFileSync(file, "utf8"), linux ? original.replace("type: Knowledge Base", "type: Other") : original);
  console.log(`Installed-package checks passed on ${process.platform} ${process.arch} with Node ${process.version}.`);
} finally {
  rmSync(scratch, { recursive: true, force: true });
}

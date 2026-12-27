/**
 * Differential POC for the pinned OKF Python CLI and the path-free TypeScript
 * sample. Invoke npm test with OKF_CHECKOUT pointing at the pinned checkout
 * and python3 + PyYAML on PATH. The harness checks the commit and script blob
 * before execution and refuses arbitrary assessment paths. It creates only
 * synthetic fixture trees alongside this file and removes them after each test.
 * A test mismatch or missing prerequisite makes node:test exit nonzero.
 */
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join, dirname, resolve } from "node:path";
import { test, type TestContext } from "node:test";
import { fileURLToPath } from "node:url";
import { inspect } from "./document-probe.ts";

const revision = "dfef2d1572aba0f9a1b7d305f6cf02836b62cce1";
const validatorBlob = "22be8fd1626a73475a87cacda7e3fa280deaa2fe";
const checkout = process.env.OKF_CHECKOUT;
assert.ok(checkout, "Set OKF_CHECKOUT to the pinned OKF Git checkout");
const script = resolve(checkout, "skills/okf-generate/scripts/validate.py");
assert.equal(execFileSync("git", ["-C", checkout, "rev-parse", "HEAD"], { encoding: "utf8" }).trim(), revision);
assert.equal(execFileSync("git", ["hash-object", "--no-filters", "--", script], { encoding: "utf8" }).trim(), validatorBlob);

const here = dirname(fileURLToPath(import.meta.url));
const now = "2026-12-26T12:00:00Z";
const index = '---\nokf_version: "0.3"\n---\n# Contents\n';
const concept = "---\ntype: New Type\n---\nBody\n";

type Finding = { path: string; line: number | null; level: string; code: string; message: string };
type BundleReport = {
  okf_version: unknown; files_checked: number; errors: number; warnings: number; info: number; findings: Finding[];
};

/**
 * Create an independently authorized workspace containing a pretend bundle
 * and an optional synthetic sibling. File paths come only from these tests.
 * The sibling simulates a location outside the test bundle's boundary.
 */
function fixture(t: TestContext, files: Record<string, string | Uint8Array>) {
  const root = mkdtempSync(join(here, ".fixture-"));
  t.after(() => rmSync(root, { recursive: true, force: true }));
  const bundle = join(root, "bundle");
  const put = (path: string, text: string | Uint8Array) => {
    const destination = join(bundle, path);
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, text);
  };
  mkdirSync(bundle);
  for (const [path, text] of Object.entries(files)) put(path, text);
  return { bundle, put };
}

/**
 * Exercise the Python CLI on a synthetic directory only. An arg vector with
 * shell disabled avoids quoting/interpolation issues. Bound runtime and
 * output so the research runner can distinguish failed/incomplete execution
 * from a completed report containing violations. Versions and findings are
 * printed as TAP diagnostics for a reproducible record.
 */
function run(t: TestContext, bundle: string, mode: "default" | "strict" | "bad-clock" = "default") {
  const flags = mode === "strict" ? ["--strict"] : [];
  const processResult = spawnSync("python3", [
    "-I", "-B", script, bundle, "--json", "--now", mode === "bad-clock" ? "invalid" : now, ...flags,
  ], { encoding: "utf8", timeout: 5000, maxBuffer: 256 * 1024, shell: false });
  assert.ifError(processResult.error);
  assert.equal(processResult.signal, null);
  const report = processResult.stdout.trim() ? JSON.parse(processResult.stdout) as BundleReport : undefined;
  t.diagnostic(JSON.stringify({
    status: processResult.status, version: report?.okf_version, files: report?.files_checked,
    errors: report?.errors, warnings: report?.warnings, info: report?.info,
    codes: report?.findings.map(({ path, line, code }) => [path, line, code]),
    stderr: processResult.stderr.replaceAll(dirname(bundle), "<fixture>").split("\n").filter(Boolean).at(-1),
  }));
  return { status: processResult.status, report, stderr: processResult.stderr };
}

test("unknown types and extensions pass; non-concepts and broken links are advisory", t => {
  const optional = "---\r\ntype: New Type\r\ncustomer: keep\r\nx-local: {extra: yes}\r\n---\r\n[Missing](missing.md)\r\n";
  const plain = "# README\n";
  const untyped = "---\ntitle: Guide\n---\n";
  const { bundle } = fixture(t, { "doc.md": optional, "README.md": plain, "guide.md": untyped });
  const actual = run(t, bundle);
  assert.equal(actual.status, 0);
  assert.deepEqual(actual.report?.findings.map(f => f.code).sort(), ["I203", "W115", "W120", "W120", "W125"]);
  assert.equal(run(t, bundle, "strict").status, 1);
  assert.equal(inspect(Buffer.from(optional), "required-concept").outcome, "passed");
  for (const text of [plain, untyped]) {
    assert.equal(inspect(Buffer.from(text), "markdown").outcome, "not-applicable");
    assert.equal(inspect(Buffer.from(text), "required-concept").outcome, "failed");
  }
});

test("malformed YAML, duplicates, wrong shape and exact delimiters", t => {
  const cases = [
    ["syntax.md", "---\ntype: [broken\n---\n", "invalid-frontmatter", "E002"],
    ["duplicate.md", "---\ntype: A\ntype: B\n---\n", "duplicate-key", "E007"],
    ["sequence.md", "---\n- A\n---\n", "not-mapping", "E002"],
    ["delimiter.md", "---\ntype: A\n--- \n", "unclosed-frontmatter", "E002"],
  ] as const;
  const { bundle } = fixture(t, { "index.md": index, ...Object.fromEntries(cases.map(([name, text]) => [name, text])) });
  const actual = run(t, bundle);
  assert.equal(actual.status, 1);
  for (const [name, text, native, upstream] of cases) {
    assert.equal(inspect(Buffer.from(text), "required-concept").code, native);
    assert.equal(actual.report?.findings.find(f => f.path === name)?.code, upstream);
  }
  assert.equal(inspect(Buffer.from(cases[1][1]), "required-concept").line, 3);
});

test("YAML 1.1, empty block and BOM differ from the candidate envelope", t => {
  const yaml12 = "---\ntype: yes\nx-values: {yes: first, true: second}\n---\n";
  const empty = "---\n---\n";
  const bom = "\ufeff" + concept;
  const { bundle } = fixture(t, { "core.md": yaml12, "empty.md": empty, "bom.md": bom, "index.md": index });
  const actual = run(t, bundle);
  assert.equal(actual.status, 1);
  assert.equal(actual.report?.findings.find(f => f.path === "core.md")?.code, "E007");
  assert.equal(actual.report?.findings.find(f => f.path === "empty.md")?.code, "W120");
  assert.equal(actual.report?.findings.some(f => f.path === "bom.md"), false);
  assert.equal(inspect(Buffer.from(yaml12), "required-concept").outcome, "passed");
  assert.equal(inspect(Buffer.from(empty), "markdown").code, "not-mapping");
  assert.equal(inspect(Buffer.from(bom), "required-concept").code, "missing-frontmatter");
});

test("reserved-file checks depend on the identified bundle role", t => {
  const log = "---\ntype: Metric\n---\n## Yesterday\n";
  const { bundle } = fixture(t, { "index.md": index, "sub/index.md": index, "sub/log.md": log });
  const actual = run(t, bundle);
  assert.equal(actual.status, 1);
  assert.deepEqual(actual.report?.findings.map(f => f.code).sort(), ["E004", "E005", "E006"]);
  assert.equal(inspect(Buffer.from(index), "root-index").outcome, "passed");
  assert.equal(inspect(Buffer.from(index), "sub-index").code, "reserved-frontmatter");
  assert.equal(inspect(Buffer.from(log), "log").code, "reserved-frontmatter");
  assert.equal(inspect(Buffer.from("## Yesterday\n"), "log").code, "log-date-shape");
});

test("a copied allowlist bounds recursion; the original tree enlists the nested base", t => {
  const { bundle, put } = fixture(t, { "doc.md": concept });
  assert.equal(run(t, bundle).report?.files_checked, 1);
  put("nested/knowledge.md", "---\ntype: Knowledge Base\n---\n");
  put("nested/README.md", "# Unselected\n");
  put(".hidden/broken.md", "---\n");
  put("Asset.MD", "---\n");
  put("asset.bin", new Uint8Array([255]));
  const actual = run(t, bundle);
  assert.equal(actual.report?.files_checked, 3);
  assert.ok(actual.report?.findings.some(f => f.path === "nested/README.md"));
  assert.equal(actual.status, 0);
  // Only the bytes selected by a hypothetical FAK loader are passed to the
  // TypeScript sample. The sample has no root/path input with which to enlist
  // the neighbors, and the selected input remains byte-for-byte unchanged.
  const input = readFileSync(join(bundle, "doc.md"));
  assert.equal(inspect(input, "required-concept").outcome, "passed");
  assert.deepEqual(readFileSync(join(bundle, "doc.md")), Buffer.from(concept));
});

test("staging selected bytes changes bundle link and index semantics", t => {
  const linked = concept + "[Sibling](sibling.md)\n";
  const original = fixture(t, { "index.md": index, "doc.md": linked, "sibling.md": concept });
  const copied = fixture(t, { "doc.md": readFileSync(join(original.bundle, "doc.md")) });
  const full = run(t, original.bundle);
  const selected = run(t, copied.bundle);
  assert.deepEqual(full.report?.findings, []);
  assert.deepEqual(selected.report?.findings.map(f => f.code), ["W125", "W115"]);
  assert.equal(full.report?.okf_version, "0.3");
  assert.equal(selected.report?.okf_version, null);
});

test("the Python bundle walk follows an internal file link and skips an external one", { skip: process.platform === "win32" }, t => {
  const { bundle } = fixture(t, { "plain.md": "# Plain\n", "../outside.md": "---\n" });
  symlinkSync("plain.md", join(bundle, "internal.md"), "file");
  symlinkSync("../outside.md", join(bundle, "external.md"), "file");
  const actual = run(t, bundle);
  assert.equal(actual.report?.files_checked, 2);
  assert.deepEqual(actual.report?.findings.filter(f => f.code === "W120").map(f => f.path), ["internal.md", "plain.md"]);
});

test("the reserved root index is pre-read even when its fixture link leaves bundle scope", { skip: process.platform === "win32" }, t => {
  const { bundle } = fixture(t, { "../outside-index.md": '---\nokf_version: "0.2"\n---\n', "doc.md": concept });
  symlinkSync("../outside-index.md", join(bundle, "index.md"), "file");
  const actual = run(t, bundle);
  assert.equal(actual.status, 0);
  assert.equal(actual.report?.okf_version, "0.2");
  assert.equal(actual.report?.files_checked, 1);
});

test("operational failure, confirmed invalid bytes and unconfirmed bounded input are distinct", t => {
  const badBytes = new Uint8Array([255]);
  const { bundle } = fixture(t, { "a-malformed.md": "---\n", "z-bytes.md": badBytes });
  const actual = run(t, bundle);
  assert.equal(actual.status, 1);
  assert.equal(actual.report, undefined);
  assert.match(actual.stderr, /UnicodeDecodeError/);
  const setupFailure = run(t, bundle, "bad-clock");
  assert.equal(setupFailure.status, 2);
  assert.equal(setupFailure.report, undefined);
  assert.equal(inspect(badBytes, "required-concept").code, "not-utf8");
  assert.equal(inspect(Buffer.from(concept), "required-concept", 8).outcome, "unconfirmed");
});

test("malformed optional fields and missing computation runtime stay outside the bundle error count", t => {
  const { bundle } = fixture(t, {
    "index.md": index,
    "compute.md": "---\ntype: Attested Computation\nverified: {by: human:example}\n---\n",
  });
  const actual = run(t, bundle);
  assert.equal(actual.status, 0);
  assert.deepEqual(actual.report?.findings.map(f => f.code).sort(), ["I205", "W104", "W111", "W112"]);
  assert.equal(actual.report?.errors, 0);
});

/**
 * Focused behavior probes for delimiters, YAML semantics and lazy body reads.
 *
 * Expected failures are asserted as parser evidence; this file does not
 * replace the project's versioned contract fixtures or conformance suite.
 */
import assert from "node:assert/strict";
import { mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import { loadBody, loadFrontmatter, parseFrontmatterText, sourceLocationAt, toSafeJson } from "./frontmatter.js";

test("extracts YAML metadata with source ranges and leaves body separate", () => {
  const parsed = parseFrontmatterText("---\ntitle: Example\n---\nbody\n");
  assert.equal(parsed.document.toJS().title, "Example");
  assert.equal(parsed.document.range?.[0], 0);
  assert.ok(parsed.bodyByteOffset < Buffer.byteLength("---\ntitle: Example\n---\nbody\n"));
  assert.equal("body" in (parsed.document.toJS() as object), false);
});

test("duplicate mapping keys are parser errors with a source position", () => {
  const parsed = parseFrontmatterText("---\ntitle: One\ntitle: Two\n---\n");
  assert.ok(parsed.document.errors.length > 0);
  const position = parsed.document.errors[0]?.pos?.[0];
  assert.equal(typeof position, "number");
  assert.deepEqual(sourceLocationAt(parsed, position as number), { line: 3, column: 1 });
});

test("YAML 1.2 Core scalar, alias, custom tag and recursive alias behavior is observable", () => {
  const core = parseFrontmatterText("---\nanswer: yes\ntruth: true\n---\n");
  const value = core.document.toJS() as Record<string, unknown>;
  assert.equal(value.answer, "yes");
  assert.equal(value.truth, true);
  assert.equal(typeof (parseFrontmatterText("---\nwhen: 2026-12-26\n---\n").document.toJS() as Record<string, unknown>).when, "string");
  const custom = parseFrontmatterText("---\nvalue: !unknown thing\n---\n");
  assert.ok(custom.document.errors.length + custom.document.warnings.length > 0);
  assert.throws(() => toSafeJson(custom), /errors or warnings/);
  const recursive = parseFrontmatterText("---\na: &a [*a]\n---\n");
  assert.doesNotThrow(() => recursive.document.toJS({ maxAliasCount: 10 }));
  assert.throws(() => toSafeJson(recursive), /recursive/);
  const nonStringKey = parseFrontmatterText("---\n? [a, b]\n: value\n---\n");
  assert.throws(() => toSafeJson(nonStringKey), /keys must be strings/);
  const expandedAliases = parseFrontmatterText("---\nx: &x [x]\ny: [*x, *x, *x]\n---\n");
  assert.throws(() => toSafeJson(expandedAliases, 1), /alias count/);
  const nestedText = `---\n${Array.from({ length: 80 }, (_, index) => `${" ".repeat(index * 2)}a:\n`).join("")}${" ".repeat(160)}end: true\n---\n`;
  assert.doesNotThrow(() => parseFrontmatterText(nestedText));
});

test("metadata loading stops before a large Markdown body", async () => {
  const root = await mkdtemp(join(tmpdir(), "fak-yaml-lazy-"));
  const path = join(root, "large-body.md");
  try {
    const body = "z".repeat(1024 * 1024);
    await writeFile(path, `---\ntitle: Small\n---\n${body}`, "utf8");
    const result = await loadFrontmatter(path);
    assert.equal(result.document.toJS().title, "Small");
    assert.ok(result.bytesRead < 1024 * 1024);
    assert.equal((await loadBody(path, result.bodyByteOffset)).length, body.length);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test("invalid UTF-8 and over-limit front matter fail explicitly", async () => {
  const root = await mkdtemp(join(tmpdir(), "fak-yaml-invalid-"));
  const path = join(root, "invalid.md");
  try {
    await writeFile(path, Buffer.from([0x2d, 0x2d, 0x2d, 0x0a, 0xff]));
    await assert.rejects(loadFrontmatter(path), /encoded data|encoding/i);
    await writeFile(path, `---\ntitle: ${"x".repeat(5000)}\n---\n`);
    await assert.rejects(loadFrontmatter(path, 1024), /exceeds/);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

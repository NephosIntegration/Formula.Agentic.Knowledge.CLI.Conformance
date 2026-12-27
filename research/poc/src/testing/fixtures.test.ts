/**
 * Node built-in test-runner study for isolated, synthetic knowledge bases.
 *
 * These tests validate fixture creation and cleanup mechanics. Scenario
 * labels are not claims that production FAK assessment behavior exists.
 */
import assert from "node:assert/strict";
import { chmod, lstat, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

/** Requested synthetic cases: data names only, not implemented rule behavior. */
const fixtureScenarios = [
  "minimal-valid-base", "unusual-flat-layout", "nested-knowledge-bases", "shared-source-relationships",
  "orphaned-managed-sources", "duplicate-identities", "catalog-centric-suppression",
  "operator-configuration-overrides", "malformed-yaml", "missing-files", "unreadable-files",
  "oversized-documents", "excessively-nested-yaml", "symlinks-and-junctions", "path-traversal-attempts",
  "concurrent-file-modifications", "partial-discovery", "cyclic-references",
];

/** Write one named case into a fresh temporary base and always clean it up. */
async function withCase(name: string, body: (root: string) => Promise<void>): Promise<void> {
  const root = await mkdtemp(join(tmpdir(), `fak-${name}-`));
  try {
    await body(root);
  } finally {
    // Recursive removal is kept in finally so assertion failures cannot leave
    // synthetic knowledge behind in the operator's temporary directory.
    await rm(root, { recursive: true, force: true });
  }
}

/** Create a tiny manifest/catalog/source fixture without implying semantics. */
async function writeBase(root: string, layout: "flat" | "nested" = "flat"): Promise<void> {
  const catalog = layout === "flat" ? root : join(root, "catalog", "entries");
  await mkdir(catalog, { recursive: true });
  await writeFile(join(root, "knowledge.md"), "---\ncontract_version: 0.1.0-draft.1\n---\n", "utf8");
  await writeFile(join(catalog, "entry.md"), "---\ntitle: fixture\n---\n", "utf8");
}

test("Node test runner can create and clean representative layouts repeatedly", async () => {
  for (const layout of ["flat", "nested"] as const) {
    await withCase(`layout-${layout}`, async root => {
      await writeBase(root, layout);
      assert.match(await readFile(join(root, "knowledge.md"), "utf8"), /contract_version/);
      assert.equal((await lstat(join(root, layout === "flat" ? "entry.md" : "catalog/entries/entry.md"))).isFile(), true);
    });
  }
});

test("all requested edge-case bases can be materialized as isolated fixtures", async () => {
  await withCase("scenario-matrix", async root => {
    for (const scenario of fixtureScenarios) {
      const base = join(root, scenario);
      await mkdir(base, { recursive: true });
      await writeBase(base, scenario === "unusual-flat-layout" ? "flat" : "nested");
      // Store the label as inert fixture data; the test runner never consumes
      // it as an instruction and the harness does not assert production rules.
      await writeFile(join(base, "fixture-scenario.txt"), `${scenario}\n`, "utf8");
    }
    assert.equal(fixtureScenarios.length, 18);
    for (const scenario of fixtureScenarios) {
      assert.equal((await readFile(join(root, scenario, "fixture-scenario.txt"), "utf8")).trim(), scenario);
    }
  });
});

test("static-shaped relationships and policy inputs can be generated", async () => {
  await withCase("relationships", async root => {
    await writeBase(root);
    await writeFile(join(root, "entry-a.md"), "source: shared\n", "utf8");
    await writeFile(join(root, "entry-b.md"), "source: shared\n", "utf8");
    await writeFile(join(root, "policy.yml"), "suppress: [FAK-VALIDATE-NORMATIVE-POC]\n", "utf8");
    const names = await (await import("node:fs/promises")).readdir(root);
    assert.ok(names.includes("entry-a.md") && names.includes("entry-b.md") && names.includes("policy.yml"));
  });
});

test("filesystem edge cases can be represented without following them", async t => {
  await withCase("filesystem", async root => {
    await writeBase(root);
    await writeFile(join(root, "outside.md"), "outside", "utf8");
    try {
      await symlink(join(root, "outside.md"), join(root, "linked.md"));
      assert.equal((await lstat(join(root, "linked.md"))).isSymbolicLink(), true);
    } catch (error) {
      if (process.platform === "win32") t.skip(`symlink creation unavailable: ${String(error)}`);
      else throw error;
    }
    const traversal = join(root, "..", "outside-target.md");
    assert.equal(traversal.startsWith(root), false);
    await chmod(join(root, "outside.md"), 0o000);
    // chmod creates an unreadable-file test input, but process privilege and
    // Windows ACL semantics determine whether an actual read will fail.
    assert.equal((await lstat(join(root, "outside.md"))).mode & 0o777, 0);
  });
});

test("changed, partial and cyclic discovery inputs are reproducible data", async () => {
  await withCase("mutable-graph", async root => {
    await writeBase(root);
    await writeFile(join(root, "a.ref"), "b.ref\n", "utf8");
    await writeFile(join(root, "b.ref"), "a.ref\n", "utf8");
    const before = await readFile(join(root, "a.ref"), "utf8");
    await writeFile(join(root, "a.ref"), "changed-after-discovery\n", "utf8");
    assert.notEqual(before, await readFile(join(root, "a.ref"), "utf8"));
    assert.match(await readFile(join(root, "b.ref"), "utf8"), /a\.ref/);
  });
});

test("generated pathological YAML and document sizes have stable inputs", async () => {
  await withCase("limits", async root => {
    await writeBase(root);
    await writeFile(join(root, "malformed.md"), "---\na: [\n---\n", "utf8");
    await writeFile(join(root, "large.md"), `---\ntitle: small header\n---\n${"x".repeat(1024 * 1024)}`, "utf8");
    const deepYaml = Array.from({ length: 80 }, (_, index) => `${" ".repeat(index * 2)}a:\n`).join("");
    await writeFile(join(root, "deep.md"), `---\n${deepYaml}${" ".repeat(160)}end: true\n---\n`, "utf8");
    const invalid = Buffer.from([0x2d, 0x2d, 0x2d, 0x0a, 0xff, 0x2d, 0x2d, 0x2d]);
    await writeFile(join(root, "invalid-encoding.md"), invalid);
    assert.equal((await readFile(join(root, "large.md"))).length > 1024 * 1024, true);
    assert.equal((await readFile(join(root, "invalid-encoding.md")))[4], 0xff);
  });
});

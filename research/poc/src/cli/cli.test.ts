/**
 * CLI shape checks for Commander, including process streams and exit mapping.
 *
 * This POC reports a placeholder result and performs no FAK assessment.
 */
import assert from "node:assert/strict";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { createCommand, exitCodeFor } from "./cli.js";

test("Commander provides help and version text", () => {
  const help = createCommand().helpInformation();
  assert.match(help, /--base-path <path>/);
  assert.match(help, /--fail-on-warnings/);
  assert.match(String(createCommand().version()), /^0\.0\.0-poc$/);
});

test("boolean defaults and explicit switches are parsed", () => {
  const command = createCommand().exitOverride();
  command.parse([], { from: "user" });
  assert.deepEqual(command.opts(), { lint: false, json: false, verbose: false, failOnWarnings: false });
  const enabled = createCommand().exitOverride();
  enabled.parse(["--lint", "--strict", "--json", "--fail-on-warnings"], { from: "user" });
  assert.deepEqual(enabled.opts(), { lint: true, strict: true, json: true, verbose: false, failOnWarnings: true });
});

test("path and configuration options preserve argument values", () => {
  const command = createCommand().exitOverride();
  command.parse(["--base-path", "a base", "--config", "operator.yml"], { from: "user" });
  assert.equal(command.opts().basePath, "a base");
  assert.equal(command.opts().config, "operator.yml");
});

test("invalid and unknown options are rejected", () => {
  for (const args of [["--unknown"], ["--base-path"], ["extra"]]) {
    assert.throws(() => createCommand().exitOverride().parse(args, { from: "user" }));
  }
});

test("exit mapping gives incomplete assessment precedence", () => {
  assert.equal(exitCodeFor({ complete: true, policySatisfied: true }), 0);
  assert.equal(exitCodeFor({ complete: true, policySatisfied: false }), 1);
  assert.equal(exitCodeFor({ complete: false, policySatisfied: true }), 2);
});

test("JSON stdout stays parseable while verbose events use stderr", () => {
  const cli = new URL("./cli.js", import.meta.url);
  const result = spawnSync(process.execPath, [fileURLToPath(cli), "--json", "--verbose", "--lint"], { cwd: process.cwd(), encoding: "utf8" });
  assert.equal(result.status, 0);
  assert.equal(JSON.parse(result.stdout).options.lint, true);
  assert.match(result.stderr, /^DETECTED /);
});

test("real help and version invocations exit successfully", () => {
  const cli = new URL("./cli.js", import.meta.url);
  const help = spawnSync(process.execPath, [fileURLToPath(cli), "--help"], { encoding: "utf8" });
  const version = spawnSync(process.execPath, [fileURLToPath(cli), "--version"], { encoding: "utf8" });
  assert.equal(help.status, 0);
  assert.match(help.stdout, /Usage: fak-conform/);
  assert.equal(version.status, 0);
  assert.match(version.stdout, /0\.0\.0-poc/);
});

test("the prototype can run from a different working directory", async () => {
  const root = await mkdtemp(join(tmpdir(), "fak-cli-cwd-"));
  try {
    const cli = new URL("./cli.js", import.meta.url);
    const result = spawnSync(process.execPath, [fileURLToPath(cli), "--json"], { cwd: root, encoding: "utf8" });
    assert.equal(result.status, 0);
    assert.equal(JSON.parse(result.stdout).options.basePath, root);
  } finally {
    await (await import("node:fs/promises")).rm(root, { recursive: true, force: true });
  }
});

test("--strict and --config conflict is an invocation error", () => {
  const cli = new URL("./cli.js", import.meta.url);
  const result = spawnSync(process.execPath, [fileURLToPath(cli), "--strict", "--config", "policy.yml"], { encoding: "utf8" });
  assert.equal(result.status, 2);
  assert.match(result.stderr, /cannot be combined/);
});

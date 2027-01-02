#!/usr/bin/env node
/**
 * Executable entry point. Commander owns supported argument syntax and
 * informational output. Assessment failures use one shared final report,
 * including reliably requested JSON when argument validation fails.
 */
import { readFileSync } from "node:fs";
import { Command, CommanderError } from "commander";
import { assess, type Invocation } from "./assessment.js";
import { diagnostics, recordFinding } from "./diagnostics.js";
import { assessLint } from "./lint.js";
import { diagnosticDetail, evaluate, terminal, validationOutcome, type Evidence } from "./report.js";

const { version: toolVersion } = JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8"));

/**
 * Recognize JSON intent without swallowing option values or treating values
 * after -- as flags. Commander can stop at the first invalid argument, so
 * its partial option state is insufficient for reliable startup reports.
 */
function requestedJson(args: readonly string[]): boolean {
  for (let index = 0; index < args.length; index++) {
    const argument = args[index];
    if (argument === "--") break;
    if (argument === "--json") return true;
    if (argument === "--base-path" || argument === "--source-root" || argument === "--config") index++;
  }
  return false;
}

/** Map Commander failures to safe text that does not echo untrusted arguments. */
function invocationMessage(error: CommanderError): string {
  switch (error.code) {
    case "commander.optionMissingArgument": return "An option is missing its required value.";
    case "commander.conflictingOption": return "--strict and --config cannot be combined.";
    case "commander.excessArguments": return "Positional commands and arguments are unavailable. Run fak-conform --help.";
    default: return "An argument or option is unavailable or invalid. Run fak-conform --help.";
  }
}

/** Configure the executable, routing parser errors through our final report. */
function command(): Command {
  return new Command("fak-conform")
    .description("Assess the selected FAK base, its catalog and local managed-source relationships.")
    .helpOption("--help", "display help without assessing a base")
    .version(toolVersion, "--version", "display the executable version")
    .option("--base-path <path>", "select this exact local directory instead of cwd")
    .option("--source-root <path>", "assert source ownership in this base-relative directory (default: selected base root)")
    .option("--config <path>", "use explicit local operator configuration")
    .option("--strict", "ignore embedded tool policy")
    .option("--fail-on-warnings", "apply the warning gate to otherwise complete assessment")
    .option("--lint", "add eligible advisory checks after validation")
    .option("--verbose", "stream pre-policy diagnostics and progress to stderr")
    .option("--json", "emit a single JSON assessment report")
    .allowExcessArguments(false)
    .configureOutput({ writeErr: () => {} })
    .exitOverride();
}

/** Parse once, preserve previously established facts on failure, render once. */
function run(args: string[]): number {
  const program = command();
  const evidence: Evidence = { findings: [], limitations: [] };
  let json = requestedJson(args);
  try {
    program.parse(args, { from: "user" });
    const options = program.opts<Invocation & { lint?: boolean; verbose?: boolean }>();
    json = options.json ?? false;
    if (options.strict && options.config !== undefined) {
      throw new CommanderError(2, "commander.conflictingOption", "");
    }
    if (options.basePath === "" || options.sourceRoot === "" || options.config === "") {
      throw new CommanderError(2, "commander.optionMissingArgument", "");
    }
    const progress = options.verbose ? (message: string) => process.stderr.write(`PROGRESS ${message}\n`) : undefined;
    if (options.verbose) {
      evidence.onFinding = (finding) => {
        const { code } = diagnostics[finding.key];
        process.stderr.write(`DETECTED ${diagnosticDetail({ ...finding, code })}\n`);
      };
    }
    evidence.lintRequested = options.lint ?? false;
    if (evidence.lintRequested) evidence.lintCandidates = [];
    progress?.("Validating the selected base.");
    assess(options, evidence);
    if (evidence.lintCandidates && validationOutcome(evidence).conformance === "CONFORMANT") {
      progress?.("Running eligible lint checks.");
      assessLint(evidence, evidence.lintCandidates);
    }
    progress?.("Preparing the final assessment report.");
  } catch (error) {
    if (error instanceof CommanderError) {
      if (error.exitCode === 0) return 0; // Commander has written help or version.
      const reason = invocationMessage(error);
      recordFinding(evidence, { key: "invocation", message: reason });
      evidence.limitations.push({ capability: "INVOCATION", reason });
    } else {
      const reason = "Assessment was interrupted before all required work could be established.";
      recordFinding(evidence, { key: "internal", message: reason });
      evidence.limitations.push({ capability: "INVOCATION", reason });
    }
  }
  const report = evaluate(evidence, toolVersion);
  process.stdout.write((json ? JSON.stringify(report) : terminal(report)) + "\n");
  return report.summary.exitCode;
}

process.exitCode = run(process.argv.slice(2));

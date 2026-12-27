/**
 * Commander.js command-shape probe for the FAK Conformance CLI research.
 *
 * It demonstrates parsing, output-channel separation and exit mapping only.
 * It does not inspect a knowledge base and must not be used as a validator.
 */
import { Command } from "commander";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

/** The small subset of invocation data needed by the prototype renderer. */
export interface CliOptions {
  basePath: string;
  lint: boolean;
  strict: boolean;
  config?: string;
  json: boolean;
  verbose: boolean;
  failOnWarnings: boolean;
}

/** Derive the established numeric exit code from assessment-level facts. */
export function exitCodeFor(result: { complete: boolean; policySatisfied: boolean }): number {
  if (!result.complete) return 2;
  return result.policySatisfied ? 0 : 1;
}

/** Construct a fresh command so tests can capture output without global state. */
export function createCommand(): Command {
  return new Command("fak-conform")
    .description("Research prototype for the FAK Conformance CLI command shape")
    .version("0.0.0-poc", "--version")
    .allowExcessArguments(false)
    .option("--base-path <path>", "select the exact knowledge-base root")
    .option("--lint", "include optional advisory checks", false)
    .option("--strict", "ignore embedded policy")
    .option("--config <path>", "use an explicit operator configuration")
    .option("--json", "write a JSON report to stdout", false)
    .option("--verbose", "stream detected events to stderr", false)
    .option("--fail-on-warnings", "fail policy when unsuppressed warnings remain", false);
}

/** Run the parse-only demonstration and keep progress out of JSON stdout. */
export function run(args: string[], cwd: string, stdout: NodeJS.WriteStream, stderr: NodeJS.WriteStream): number {
  const command = createCommand().exitOverride();
  try {
    command.parse(args, { from: "user" });
  } catch (error) {
    // Commander exposes stable error codes, which the adapter can map to the
    // invocation/assessment-incomplete exit code without altering diagnostics.
    const code = (error as { code?: string }).code;
    if (code === "commander.helpDisplayed" || code === "commander.version") return 0;
    stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
    return code === "commander.unknownOption" || code === "commander.excessArguments" ? 2 : 2;
  }

  const supplied = command.opts<{
    basePath?: string; lint?: boolean; strict?: boolean; config?: string;
    json?: boolean; verbose?: boolean; failOnWarnings?: boolean;
  }>();
  const options: CliOptions = {
    basePath: supplied.basePath ?? cwd,
    lint: supplied.lint ?? false,
    strict: supplied.strict ?? false,
    config: supplied.config,
    json: supplied.json ?? false,
    verbose: supplied.verbose ?? false,
    failOnWarnings: supplied.failOnWarnings ?? false,
  };

  if (options.strict && options.config) {
    stderr.write("--strict cannot be combined with --config\n");
    return 2;
  }
  if (options.verbose) stderr.write("DETECTED FAK-COMMON-ADVISORY-POC_EVENT\n");
  const report = { complete: true, conformance: "CONFORMANT", policy: "SATISFIED", options };
  stdout.write(options.json ? `${JSON.stringify(report)}\n` : `FAK conformance POC: ${options.basePath}\n`);
  return exitCodeFor({ complete: true, policySatisfied: true });
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  process.exitCode = run(process.argv.slice(2), process.cwd(), process.stdout, process.stderr);
}

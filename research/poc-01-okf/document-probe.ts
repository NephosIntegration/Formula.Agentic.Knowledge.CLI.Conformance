/**
 * Narrow native OKF v0.3 document experiment using the seeded yaml dependency.
 * A caller supplies bounded bytes and an independently determined artifact role.
 * This module cannot discover, open or resolve a path, and has no write effects.
 * Run the paired fixtures with npm test. This sample checks selected envelope
 * and reserved-file rules only. See README.md for gaps and production boundaries.
 */
import { isMap, parseDocument } from "yaml";

type Role = "required-concept" | "markdown" | "root-index" | "sub-index" | "log";
type Outcome = "passed" | "failed" | "not-applicable" | "unconfirmed";
type Result = { outcome: Outcome; code: string; line?: number };

/**
 * Evaluate only the rules exercised by the differential fixtures. "markdown"
 * means ordinary Markdown already selected within an explicit OKF bundle,
 * whereas "required-concept" means FAK established concept applicability.
 * The same absence can therefore be permissible or a known violation.
 *
 * The limit represents unavailable evidence in this buffered experiment.
 * An unexpected parser exception propagates to the caller's failure boundary.
 */
export function inspect(bytes: Uint8Array, role: Role, maxBytes = 4096): Result {
  if (bytes.byteLength > maxBytes) {
    return { outcome: "unconfirmed", code: "probe-byte-limit" };
  }

  let text: string;
  try {
    // fatal prevents replacement characters from concealing malformed UTF-8.
    // ignoreBOM retains the BOM for the exact first-line comparison below.
    text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    return { outcome: "failed", code: "not-utf8" };
  }

  const lines = text.split(/\r?\n/);
  const hasHeader = lines[0] === "---";
  if ((role === "sub-index" || role === "log") && hasHeader) {
    return { outcome: "failed", code: "reserved-frontmatter", line: 1 };
  }
  if (role === "log") {
    // This is the date-heading shape check only. Calendar semantics and
    // Markdown heading recognition beyond these sample lines are untested.
    const heading = lines.findIndex(line => line.startsWith("## ") && !/^## \d{4}-\d{2}-\d{2}$/.test(line));
    if (heading !== -1) return { outcome: "failed", code: "log-date-shape", line: heading + 1 };
  }
  if (!hasHeader) {
    if (role === "required-concept") {
      return { outcome: "failed", code: "missing-frontmatter", line: 1 };
    }
    return role === "markdown"
      ? { outcome: "not-applicable", code: "non-concept" }
      : { outcome: "passed", code: "selected-checks-passed" };
  }

  const close = lines.indexOf("---", 1);
  if (close === -1) return { outcome: "failed", code: "unclosed-frontmatter", line: 1 };
  const document = parseDocument(lines.slice(1, close).join("\n"), {
    version: "1.2",
    schema: "core",
    merge: false,
    uniqueKeys: true,
  });

  // Inspect the YAML tree before converting to JavaScript. Duplicate-key
  // evidence survives, and this sample never expands YAML aliases.
  const problem = document.errors[0] ?? document.warnings[0];
  if (problem) {
    return {
      outcome: "failed",
      code: problem.code === "DUPLICATE_KEY" ? "duplicate-key" : "invalid-frontmatter",
      line: problem.linePos?.[0].line === undefined ? 1 : problem.linePos[0].line + 1,
    };
  }
  if (!isMap(document.contents)) return { outcome: "failed", code: "not-mapping", line: 1 };

  if (role !== "root-index") {
    const type = document.get("type");
    if (typeof type !== "string" || type.trim() === "") {
      return role === "required-concept"
        ? { outcome: "failed", code: "missing-concept-type", line: 1 }
        : { outcome: "not-applicable", code: "non-concept" };
    }
  }

  return { outcome: "passed", code: "selected-checks-passed" };
}

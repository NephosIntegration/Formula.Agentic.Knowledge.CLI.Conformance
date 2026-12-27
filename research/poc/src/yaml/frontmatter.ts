/**
 * Small front-matter probe for the FAK conformance technology study.
 *
 * This module tests whether the `yaml` document API can support a narrow,
 * source-aware Markdown metadata reader while leaving body loading separate.
 * It is an experiment, not the production FAK parser or an OKF validator.
 */
import { open, readFile } from "node:fs/promises";
import { TextDecoder } from "node:util";
import { parseDocument, type Document } from "yaml";

/** One zero-based half-open byte range in the original UTF-8 file. */
export interface SourceRange {
  start: number;
  end: number;
}

/** Parsed front matter plus YAML diagnostics and the body byte offset. */
export interface FrontmatterResult {
  document: Document;
  yamlSource: string;
  yamlByteOffset: number;
  bodyByteOffset: number;
}

/** Exact one-based line and column in the Markdown file. */
export interface SourceLocation {
  line: number;
  column: number;
}

/** A narrow, line-oriented delimiter scan that rejects missing boundaries. */
export function parseFrontmatterText(source: string): FrontmatterResult {
  const opening = /^---\r?\n/.exec(source);
  if (!opening) throw new Error("Missing opening YAML front-matter delimiter");

  // Frontmatter closes only on a standalone `---` line by this experiment's
  // explicit convention; we do not quietly treat arbitrary Markdown as YAML.
  const closePattern = /^---[ \t]*\r?$/gm;
  closePattern.lastIndex = opening[0].length;
  const closing = closePattern.exec(source);
  if (!closing) throw new Error("Missing closing YAML front-matter delimiter");

  const yamlSource = source.slice(opening[0].length, closing.index);
  const yamlByteOffset = Buffer.byteLength(source.slice(0, opening[0].length), "utf8");
  let bodyStartChars = closing.index + closing[0].length;
  if (source.startsWith("\r\n", bodyStartChars)) bodyStartChars += 2;
  else if (source.startsWith("\n", bodyStartChars)) bodyStartChars += 1;
  const bodyByteOffset = Buffer.byteLength(source.slice(0, bodyStartChars), "utf8");
  const document = parseDocument(yamlSource, {
    version: "1.2",
    schema: "core",
    uniqueKeys: true,
    prettyErrors: false,
    strict: true,
  });

  return { document, yamlSource, yamlByteOffset, bodyByteOffset };
}

/**
 * Read only enough UTF-8 bytes to find the front-matter closing delimiter.
 *
 * The loop uses a streaming decoder because a four-byte Unicode scalar may
 * cross a filesystem chunk boundary. It intentionally stops after metadata,
 * so a large Markdown body is not materialized just to run metadata checks.
 */
export async function loadFrontmatter(path: string, maxHeaderBytes = 256 * 1024): Promise<FrontmatterResult & { bytesRead: number }> {
  const file = await open(path, "r");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  const chunk = Buffer.alloc(4096);
  let source = "";
  let bytesRead = 0;
  try {
    while (bytesRead < maxHeaderBytes) {
      const { bytesRead: count } = await file.read(chunk, 0, Math.min(chunk.length, maxHeaderBytes - bytesRead), bytesRead);
      if (count === 0) break;
      bytesRead += count;
      source += decoder.decode(chunk.subarray(0, count), { stream: true });
      if (/^---[ \t]*\r?$/m.test(source.slice(4))) {
        // The closing line has arrived. Finish decoding any buffered codepoint
        // before parsing; fatal mode turns invalid UTF-8 into a useful failure.
        source += decoder.decode();
        const result = parseFrontmatterText(source);
        return { ...result, bytesRead };
      }
    }
    source += decoder.decode();
    if (Buffer.byteLength(source, "utf8") >= maxHeaderBytes) {
      throw new Error(`Front matter exceeds the ${maxHeaderBytes}-byte limit`);
    }
    throw new Error("Missing closing YAML front-matter delimiter");
  } finally {
    await file.close();
  }
}

/** Load a Markdown body only when a later assessment rule actually needs it. */
export async function loadBody(path: string, bodyByteOffset: number): Promise<string> {
  const bytes = await readFile(path);
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes.subarray(bodyByteOffset));
}

/** Map the YAML parser's UTF-16 character offset to Markdown line/column. */
export function sourceLocationAt(result: FrontmatterResult, offset: number): SourceLocation {
  const before = result.yamlSource.slice(0, offset);
  const lines = before.split("\n");
  return { line: lines.length + 1, column: (lines.at(-1)?.length ?? 0) + 1 };
}

/**
 * Reject non-JSON values and cyclic aliases before a schema sees the data.
 *
 * `yaml` is a parser, not the FAK trust boundary. This small recursive guard
 * demonstrates how the caller can keep YAML node graphs from silently
 * becoming unsupported JavaScript objects or infinite JSON serialization.
 */
export function toSafeJson(result: FrontmatterResult, maxAliasCount = 100): unknown {
  if (result.document.errors.length > 0 || result.document.warnings.length > 0) {
    throw new Error("Front matter contains YAML errors or warnings");
  }
  // Map mode is essential: ordinary object conversion stringifies YAML keys
  // that are not strings, losing the evidence the FAK contract must reject.
  const value = result.document.toJS({ maxAliasCount, mapAsMap: true });
  const ancestors = new Set<object>();
  const project = (item: unknown): unknown => {
    if (item === null || typeof item === "string" || typeof item === "boolean") return item;
    if (typeof item === "number" && Number.isFinite(item)) return item;
    if (typeof item !== "object") throw new Error("YAML value is not JSON-compatible");
    if (ancestors.has(item)) throw new Error("YAML aliases create a recursive value");
    if (!Array.isArray(item) && !(item instanceof Map)) {
      throw new Error("YAML value is not a plain JSON object");
    }
    ancestors.add(item);
    let projected: unknown;
    if (Array.isArray(item)) {
      projected = item.map(child => project(child));
    } else {
      const object = Object.create(null) as Record<string, unknown>;
      for (const [key, child] of item as Map<unknown, unknown>) {
        if (typeof key !== "string") throw new Error("YAML mapping keys must be strings");
        object[key] = project(child);
      }
      projected = object;
    }
    ancestors.delete(item);
    return projected;
  };
  return project(value);
}

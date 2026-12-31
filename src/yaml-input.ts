/**
 * Bounded YAML 1.2 Core evidence extraction. This layer never constructs
 * application objects from YAML tags. It keeps an explicit marker at values
 * that are invalid or cannot be represented with their original meaning.
 * Downstream assessments can still use independent facts from the document.
 */
import { readSync } from "node:fs";
import { Composer, CST, isAlias, isMap, isScalar, isSeq, Lexer, Parser, visit, type Node } from "yaml";
import { limits } from "./limits.js";
import { InputError } from "./local-input.js";

export const unknownValue = Symbol("unavailable logical value");
export const unavailableNumber = Symbol("numeric value unavailable at runtime precision");
export type Value = null | boolean | number | string | typeof unknownValue |
  typeof unavailableNumber | Value[] | Mapping;
export interface Mapping { [key: string]: Value }
export const isMapping = (value: unknown): value is Mapping =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
const permittedTags = new Set(["null", "bool", "int", "float", "str", "seq", "map"]
  .map((tag) => `tag:yaml.org,2002:${tag}`));
// YAML's non-specific ! uses the default tag for that node kind.
permittedTags.add("!");

/**
 * Scan exact delimiter lines, accepting LF or CRLF including a closing
 * delimiter at EOF. Decode only the frontmatter bytes, even if the final
 * bounded chunk temporarily contains part of the body. An absent opening
 * delimiter is evidence only when the first line was readable UTF-8.
 */
export function readFrontmatter(fd: number): { kind: "unmarked" } |
  { kind: "unfinished"; text: string } | { kind: "yaml"; text: string; bodyOffset: number } {
  const bytes = Buffer.alloc(limits.frontmatterBytes + 1);
  const delimiter = Buffer.from("---");
  let used = 0;
  let line = 0;
  let contentStart: number | undefined;

  while (used <= limits.frontmatterBytes) {
    const count = readSync(fd, bytes, used, Math.min(4096, bytes.length - used), null);
    const end = Math.min(used + count, limits.frontmatterBytes);
    // Start at the previous read boundary so a long line is scanned only once.
    for (let cursor = used; cursor <= end; cursor++) {
      if (!(cursor < end && bytes[cursor] === 10) && !(count === 0 && cursor === end)) continue;
      const lineEnd = cursor > line && bytes[cursor - 1] === 13 && cursor < end ? cursor - 1 : cursor;
      const data = bytes.subarray(line, lineEnd);
      if (contentStart === undefined) {
        if (!data.equals(delimiter)) {
          decoder.decode(data);
          return { kind: "unmarked" };
        }
        contentStart = cursor + 1;
      } else if (data.equals(delimiter)) {
        return { kind: "yaml", text: decoder.decode(bytes.subarray(contentStart, line)),
          bodyOffset: cursor < end ? cursor + 1 : cursor };
      }
      line = cursor + 1;
    }
    if (count === 0) return { kind: "unfinished", text: decoder.decode(bytes.subarray(contentStart, end)) };
    used += count;
    if (used > limits.frontmatterBytes) break;
  }
  throw new InputError("limit");
}

/** Decode a bounded operator file independently of manifest delimiters. */
export function decodeConfig(bytes: Buffer): string {
  return decoder.decode(bytes);
}

/**
 * Normalize a decimal spelling to signed significant digits and a decimal
 * exponent. Trailing zeros move into the exponent. A saturated exponent is
 * sufficient for comparison because an IEEE-754 value has a much smaller
 * possible decimal exponent. Avoid constructing giant powers from input.
 */
function decimalMeaning(source: string): string {
  const [mantissa = "", exponentText] = source.toLowerCase().split("e");
  const unsigned = mantissa.replace(/^[-+]/u, "");
  const dot = unsigned.indexOf(".");
  const digits = unsigned.replace(".", "");
  const first = digits.search(/[1-9]/u);
  if (first < 0) return "0";
  let last = digits.length;
  while (digits[last - 1] === "0") last--;
  const fractionLength = dot < 0 ? 0 : unsigned.length - dot - 1;
  const parsedExponent = Number(exponentText ?? 0);
  const bound = limits.frontmatterBytes * 2;
  const exponent = Math.max(-bound, Math.min(bound, parsedExponent)) - fractionLength + digits.length - last;
  return `${mantissa.startsWith("-") ? "-" : ""}${digits.slice(first, last)}e${exponent}`;
}

/**
 * Recover the exact value of a binary64 float instead of using Number's
 * shortest rounded display string. For a negative binary exponent k,
 * n / 2^k equals n*5^k / 10^k. k is bounded by binary64 itself (1074).
 * Comparison detects rounded fractions, overflow, and underflow.
 */
function exactDecimal(value: number): string {
  if (value === 0) return "0";
  const bits = new DataView(new ArrayBuffer(8));
  bits.setFloat64(0, Math.abs(value));
  const raw = bits.getBigUint64(0);
  const exponentBits = Number(raw >> 52n);
  const fraction = raw & ((1n << 52n) - 1n);
  const coefficient = exponentBits === 0 ? fraction : fraction + (1n << 52n);
  const exponent = (exponentBits === 0 ? 1 : exponentBits) - 1023 - 52;
  const sign = value < 0 ? "-" : "";
  if (exponent >= 0) return decimalMeaning(sign + (coefficient << BigInt(exponent)).toString());
  return decimalMeaning(`${sign}${coefficient * 5n ** BigInt(-exponent)}e${exponent}`);
}

export interface ParsedYaml {
  marked: boolean;
  mapping?: Mapping;
  /** Mappings with rejected keys that do not appear in their projection. */
  rejectedKeys?: WeakSet<Mapping>;
  syntaxInvalid: boolean;
  logicalInvalid: boolean;
  incomplete: boolean;
  precisionUnconfirmed: boolean;
}

/**
 * Cap yaml's concrete-syntax stack before recursive composition. Then walk
 * the composed AST ourselves with a per-document value budget and active
 * node set. Aliases resolve only inside this YAML document; counting the
 * expanded values prevents a short alias graph from creating a large value.
 * The role-specific marker preserves evidence of participation on malformed
 * input without treating any partial values as a valid record.
 */
export function parseBoundedYaml(text: string, marker = "x-fak-knowledge-base"): ParsedYaml {
  const parser = new Parser();
  const tokens = [];
  for (const lexeme of new Lexer().lex(text)) {
    tokens.push(...parser.next(lexeme));
    // The CST stack includes the document and the current scalar in addition
    // to logical collection frames. The AST walk below enforces the exact limit.
    if (parser.stack.length > limits.yamlDepth + 2) throw new InputError("limit");
  }
  tokens.push(...parser.end());
  // Bound composed collection entries before yaml's duplicate-key checks.
  // Expansion and actual logical values still have their own per-walk count.
  let collectionEntries = 0;
  for (const token of tokens) {
    if (token.type !== "document") continue;
    CST.visit(token, () => {
      if (++collectionEntries > limits.yamlValues) throw new InputError("limit");
    });
  }
  const documents = Array.from(new Composer({
    version: "1.2", schema: "core", intAsBigInt: true, merge: false, strict: true,
    resolveKnownTags: false,
    // YAML Core's float expression accepts integral spellings with an
    // explicit float tag. Extend only yaml's decimal float matcher. Implicit
    // integers keep their earlier BigInt resolver; exponent and special
    // float forms keep their original resolvers.
    customTags: (tags) => tags.map((tag) =>
      typeof tag !== "string" && tag.tag === "tag:yaml.org,2002:float" && tag.test?.test("0.125")
        ? { ...tag, test: /^[-+]?(?:\.[0-9]+|[0-9]+(?:\.[0-9]*)?)$/u }
        : tag),
  }).compose(tokens, true, text.length));
  const doc = documents[0];
  const root = doc?.contents;
  const result: ParsedYaml = {
    marked: isMap(root) && root.items.some(({ key }) => isScalar(key) && key.value === marker),
    syntaxInvalid: documents.length !== 1 || !doc || !!doc.errors.length ||
      doc.directives.yaml.version !== "1.2" ||
      doc.warnings.some(({ code }) => code === "TAG_RESOLVE_FAILED"),
    logicalInvalid: false,
    incomplete: false,
    precisionUnconfirmed: false,
  };
  if (!doc || result.syntaxInvalid) return result;

  // Index aliases once in document order. An alias points to the latest
  // preceding anchor with that name, including a potentially cyclic ancestor.
  const anchors = new Map<string, Node>();
  const targets = new WeakMap<Node, Node>();
  visit(doc, {
    Node(_key, node) {
      if (isAlias(node)) {
        const target = anchors.get(node.source);
        if (target) targets.set(node, target);
      } else if (node.anchor) {
        anchors.set(node.anchor, node);
      }
    },
  });
  let remaining = limits.yamlValues;
  const active = new Set<Node>();

  /** Record an invalid logical value while keeping independently readable siblings. */
  function invalid(): typeof unknownValue {
    result.logicalInvalid = true;
    return unknownValue;
  }

  /** Preserve known numeric type for shape checks without supplying a rounded value. */
  function incomplete(): typeof unavailableNumber {
    result.precisionUnconfirmed = true;
    return unavailableNumber;
  }

  /** Project one AST node, expanding only acyclic aliases to earlier anchors. */
  function project(node: unknown, depth: number): Value {
    if (--remaining < 0) throw new InputError("limit");
    if (depth > limits.yamlDepth) throw new InputError("limit");
    if (node === null) return null;
    if (isAlias(node)) {
      const target = targets.get(node);
      if (!target || active.has(target)) return invalid();
      return project(target, depth);
    }
    if (isMap(node) || isSeq(node)) {
      if (node.tag && !permittedTags.has(node.tag)) return invalid();
      active.add(node);
      try {
        if (isSeq(node)) return node.items.map((item) => project(item, depth + 1));
        const record: Mapping = Object.create(null);
        for (const { key, value } of node.items) {
          // Keep << as an ordinary key, and reject non-string or tagged keys.
          const field = project(key, depth + 1);
          if (typeof field !== "string") {
            invalid();
            (result.rejectedKeys ??= new WeakSet()).add(record);
            continue;
          }
          if (Object.hasOwn(record, field)) {
            // A resolved alias key may duplicate a literal key even when the
            // CST duplicate check could not compare them. Neither value wins.
            record[field] = invalid();
            continue;
          }
          record[field] = project(value, depth + 1);
        }
        return record;
      } finally {
        active.delete(node);
      }
    }
    if (!isScalar(node) || (node.tag && !permittedTags.has(node.tag))) return invalid();
    const value = node.value;
    if (typeof value === "bigint") {
      const numeric = Number(value);
      return Number.isFinite(numeric) && BigInt(numeric) === value ? numeric : incomplete();
    }
    if (typeof value === "number") {
      if (/^[-+]?\.(?:inf|nan)$/iu.test(node.source ?? "")) return invalid();
      if (!Number.isFinite(value)) return incomplete();
      if (!node.source) return incomplete();
      const source = decimalMeaning(node.source);
      // This slice uses ordinary decimals only as JSON-compatible data. A
      // round-trip preserves their decimal spelling modulo normalization.
      // At integer precision or subnormal magnitudes require exact binary
      // representation, so a rounded large integer or tiny value cannot pass
      // merely because it matches Number's shortest printed spelling.
      const magnitude = Math.abs(value);
      if (magnitude >= 2 ** -1022 && magnitude <= Number.MAX_SAFE_INTEGER &&
          source === decimalMeaning(String(value))) return value;
      return source === exactDecimal(value) ? value : incomplete();
    }
    if (typeof value === "string") return value.isWellFormed() ? value : invalid();
    return typeof value === "boolean" || value === null ? value : invalid();
  }

  try {
    const value = project(root, 1);
    if (isMapping(value)) result.mapping = value;
    else result.logicalInvalid = true;
  } catch (error) {
    if (!(error instanceof InputError) || error.kind !== "limit") throw error;
    result.incomplete = true;
    // A partially projected collection is not evidence of absent fields.
  }
  return result;
}

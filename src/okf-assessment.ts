/**
 * Native OKF v0.3 representation checks for FAK subjects. Interpret only
 * established fields and Markdown tokens. The lexer receives bounded text
 * and never renders HTML, follows links or loads code or remote resources.
 */
import { fstatSync, readSync } from "node:fs";
import { constants } from "node:buffer";
import { isIP } from "node:net";
import { marked, type Token, type Tokens } from "marked";
import { recordFinding, type Artifact, type DiagnosticKey } from "./diagnostics.js";
import { InputError } from "./local-input.js";
import { limits, type MarkdownLimits } from "./limits.js";
import type { Evidence } from "./report.js";
import { isMapping, parseBoundedYaml, readFrontmatter, unavailableNumber, unknownValue, type Mapping } from "./yaml-input.js";

/** Shared invocation state for Markdown reads and the per-document lexer bound. */
export interface MarkdownBudget {
  remainingBytes: number;
  structureBytes: number;
}
type Body = { kind: "invalid" | "limited" | "unavailable" } | { kind: "decoded"; text?: string };

export const selectionDisclosure =
  "Source selections were not interpreted. Passage verification was outside scope. Source integrity evidence applies to the source as a whole.";

/** Share one byte ceiling between manifest, catalog, source and bundle reads. */
export function markdownBudget(configured: MarkdownLimits = limits): MarkdownBudget {
  return { remainingBytes: configured.collectionMarkdownBytes, structureBytes: configured.markdownStructureBytes };
}

/**
 * Decode the bytes after the independently parsed frontmatter. Explicit byte
 * offsets avoid losing bytes read ahead by the frontmatter reader. Streaming
 * retains UTF-8 sequences that straddle chunks. The caller uses the same
 * verified file descriptor and snapshot for both observations.
 */
export function readMarkdownBody(fd: number, offset: number, budget: MarkdownBudget): Body {
  const buffer = Buffer.alloc(16 * 1024);
  const decoder = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });
  const chunks: string[] = [];
  let size = 0;
  let characters = 0;
  let retainText = true;
  try {
    // Snapshot-checked callers validate the same descriptor before and after
    // this read. Its observed size lets an exactly spent budget still finish
    // a document without an extra EOF probe beyond the aggregate allowance.
    const end = fstatSync(fd).size;
    if (!Number.isSafeInteger(end) || offset > end) return { kind: "limited" };
    while (offset + size < end) {
      const requested = Math.min(buffer.length, end - offset - size, budget.remainingBytes);
      if (!requested) return { kind: "limited" };
      const count = readSync(fd, buffer, 0, requested, offset + size);
      if (!count) return { kind: "unavailable" };
      budget.remainingBytes -= count;
      size += count;
      const chunk = decoder.decode(buffer.subarray(0, count), { stream: true });
      characters += chunk.length;
      if (retainText && (size > budget.structureBytes || characters > constants.MAX_STRING_LENGTH)) {
        retainText = false;
        chunks.length = 0;
      }
      if (retainText) chunks.push(chunk);
    }
    const tail = decoder.decode();
    if (!retainText || characters + tail.length > constants.MAX_STRING_LENGTH) return { kind: "decoded" };
    // Allocation or lexer stack limits can still be reached below the
    // intrinsic string maximum. Preserve completed UTF-8 decoding evidence.
    try {
      return { kind: "decoded", text: chunks.join("") + tail };
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
      return { kind: "decoded" };
    }
  } catch (error) {
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ERR_ENCODING_INVALID_ENCODED_DATA") return { kind: "invalid" };
    if (code === "EACCES" || code === "EPERM" || code === "EIO" || code === "ESTALE") return { kind: "unavailable" };
    throw error;
  }
}

/** Read Markdown body evidence only after its role is established or explicitly requested. */
export function readConcept(
  fd: number, marker: string, budget: MarkdownBudget, bodyMode: "applicable" | "required" | "metadata",
) {
  const frontmatter = readFrontmatter(fd);
  let parsed;
  if (frontmatter.kind === "yaml" || (frontmatter.kind === "unfinished" && bodyMode !== "required")) {
    try {
      parsed = parseBoundedYaml(frontmatter.text, marker);
    } catch (error) {
      // A reliable EOF establishes a missing delimiter even if the partial
      // YAML cannot be classified. Keep that fact apart from participation.
      if (!(error instanceof InputError) || frontmatter.kind !== "unfinished") throw error;
    }
  }
  const marked = !!parsed && (parsed.marked || (!!parsed.mapping && Object.hasOwn(parsed.mapping, marker)));
  const body = frontmatter.kind === "yaml" && bodyMode !== "metadata" && (bodyMode === "required" || marked) ?
    readMarkdownBody(fd, frontmatter.bodyOffset, budget) : undefined;
  return { frontmatter, parsed, marked, body };
}

export function okfGap(evidence: Evidence, reason: string, location?: Artifact): void {
  evidence.limitations.push({ capability: "OKF", reason, ...(location && { location }) });
}

function violation(evidence: Evidence, key: DiagnosticKey, message: string, location?: Artifact): void {
  recordFinding(evidence, { key, message, ...(location && { location }) });
}

const uriCharacters = /^[A-Za-z0-9._~:/?#[\]@!$&'()*+,;=%-]+$/u;

/** Check URI reference representation without interpreting or resolving the destination. */
function uriReference(value: string): boolean {
  if (!uriCharacters.test(value) || /%(?![0-9a-f]{2})/iu.test(value)) return false;
  const [path = "", ...fragments] = value.split("#");
  if (fragments.length > 1) return false;
  const withoutScheme = path.replace(/^[A-Za-z][A-Za-z0-9+.-]*:/u, "");
  const authority = withoutScheme.startsWith("//") ? withoutScheme.slice(2).split(/[/?]/u, 1)[0]! : undefined;
  const rest = authority === undefined ? withoutScheme : withoutScheme.slice(authority.length + 2);
  if (/[\[\]]/u.test(rest) || fragments.some((part) => /[\[\]]/u.test(part))) return false;
  if (authority && !/^(?:[^@[\]]*@)?(?:\[[^\[\]]+\]|[^:[\]@]*)(?::[0-9]*)?$/u.test(authority)) return false;
  const literal = authority?.match(/\[([^\]]+)\]/u)?.[1];
  if (literal && isIP(literal) !== 6 && !/^v[0-9a-f]+\.[A-Za-z0-9._~!$&'()*+,;=:-]+$/iu.test(literal)) return false;
  return withoutScheme !== path || rest.startsWith("/") || !rest.split(/[/?]/u, 1)[0]?.includes(":");
}

function dateOnly(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/u.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const february = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0) ? 29 : 28;
  const days = [31, february, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  return day > 0 && day <= (days[month - 1] ?? 0);
}

/**
 * YAML Core leaves ISO-shaped timestamps as strings. Validate ordinary RFC
 * 3339 forms and impossible leap-second placement without a leap calendar.
 * A plausible insertion remains unconfirmed: §5.7 requires an actual
 * announced occurrence, which syntax and UTC arithmetic cannot establish.
 */
function timestamp(value: string): "date-only" | "valid" | "invalid" | "unconfirmed" {
  if (dateOnly(value)) return "date-only";
  const time = /^(\d{4}-\d{2}-\d{2})[Tt]([01]\d|2[0-3]):([0-5]\d):([0-5]\d|60)(?:\.\d+)?([Zz]|[+-](?:[01]\d|2[0-3]):[0-5]\d)$/u.exec(value);
  if (!time || !dateOnly(time[1]!)) return "invalid";
  if (time[4] !== "60") return "valid";

  // Parse the preceding ordinary second. Date's fixed-offset conversion
  // handles day/month/year rollover without accepting or normalizing :60.
  // RFC 3339 §5.7 permits insertion at UTC month end; June/December are
  // historical examples, not a closed month vocabulary (see Appendix D).
  const preceding = new Date(`${time[1]}T${time[2]}:${time[3]}:59${time[5]!.toUpperCase()}`);
  const following = new Date(preceding.getTime() + 1000);
  if (preceding.getUTCHours() !== 23 || preceding.getUTCMinutes() !== 59 || following.getUTCDate() !== 1) {
    return "invalid";
  }
  return "unconfirmed";
}

const optional = (value: unknown): boolean =>
  value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);

/** Accept the single-item shorthand for families in OKF §11.2. */
function mappings(value: unknown): Mapping[] {
  return (Array.isArray(value) ? value : [value]).filter(isMapping);
}

/** YAML placeholders carry no reliable value. Optional empty forms are absent under §11.2. */
function knownPresent(value: unknown): boolean {
  return !optional(value) && value !== unknownValue && value !== unavailableNumber;
}

/** Assess metadata and retain only permitted date forms needed by optional lint. */
function reportMetadata(record: Mapping, evidence: Evidence, location?: Artifact): void {
  function checkPath(value: unknown, field: string): void {
    if (knownPresent(value) && (typeof value !== "string" || !uriReference(value))) {
      violation(evidence, "okfUri", `OKF ${field} must be a URI reference.`, location);
    }
  }
  function checkTimestamp(value: unknown, field: string) {
    if (!knownPresent(value)) return;
    const result = typeof value === "string" ? timestamp(value) : "invalid";
    if (result === "invalid") {
      violation(evidence, "okfTimestamp", `OKF ${field} must be an RFC 3339 date or date-time.`, location);
    } else if (result === "unconfirmed") {
      okfGap(evidence, `OKF ${field} has plausible leap-second placement, but its actual occurrence remains unverified.`, location);
    }
    return result;
  }
  function checkActor(value: unknown, field: string): void {
    if (knownPresent(value) && (typeof value !== "string" || !/^[^\s/:]+(?:\/[^\s]+|:.+)$/su.test(value))) {
      violation(evidence, "okfActor", `OKF ${field} must use the actor form defined by OKF v0.3.`, location);
    }
  }
  function checkWindow(value: unknown): void {
    if (!isMapping(value)) return;
    checkTimestamp(value.from, "usage_window.from");
    checkTimestamp(value.to, "usage_window.to");
  }

  checkPath(record.resource, "resource");
  if (record.status === "deprecated") checkPath(record.superseded_by, "superseded_by");
  checkTimestamp(record.stale_after, "stale_after");
  checkWindow(record.usage_window);
  let generatedDateOnly = false;
  let verifiedDateOnly = false;
  if (isMapping(record.generated) && !optional(record.generated.by)) {
    checkActor(record.generated.by, "generated.by");
    generatedDateOnly = checkTimestamp(record.generated.at, "generated.at") === "date-only";
  }
  for (const item of mappings(record.verified)) {
    if (optional(item.by) || optional(item.at)) continue;
    checkActor(item.by, "verified.by");
    if (checkTimestamp(item.at, "verified.at") === "date-only") verifiedDateOnly = true;
  }
  if (evidence.lintCandidates && (generatedDateOnly || verifiedDateOnly)) {
    evidence.lintCandidates.push({ kind: "dates", generatedDateOnly, verifiedDateOnly, location });
  }
  for (const item of mappings(record.sources)) {
    if (optional(item.resource)) continue;
    // §5.1 also permits scope descriptions. Only an explicit scheme
    // establishes URI intent here. Relative spellings remain ambiguous.
    if (typeof item.resource !== "string" || /^[A-Za-z][A-Za-z0-9+.-]*:/u.test(item.resource)) {
      checkPath(item.resource, "sources.resource");
    }
    checkActor(item.author, "sources.author");
    checkTimestamp(item.last_modified, "sources.last_modified");
    checkWindow(item.usage_window);
  }
  if (record.type !== "Attested Computation") return;
  if (typeof record.runtime !== "symbol" && (typeof record.runtime !== "string" || !record.runtime.length)) {
    violation(evidence, "okfRuntime", "An OKF Attested Computation requires a runtime.", location);
  }
  checkPath(record.computation, "computation");
  for (const parameter of mappings(record.parameters)) {
    if (optional(parameter.name) || optional(parameter.type)) continue;
    if ((knownPresent(parameter.name) && typeof parameter.name !== "string") ||
        (knownPresent(parameter.type) && typeof parameter.type !== "string") ||
        (knownPresent(parameter.required) && typeof parameter.required !== "boolean")) {
      violation(evidence, "okfParameter", "An OKF computation parameter must use a text name and type and a boolean required flag when present.", location);
    }
  }
  if (isMapping(record.executor)) {
    checkPath(record.executor.resource, "executor.resource");
    const receipt = record.executor.receipt;
    if (knownPresent(receipt) && (!Array.isArray(receipt) ||
        receipt.some((field) => knownPresent(field) && typeof field !== "string"))) {
      violation(evidence, "okfReceipt", "An OKF executor receipt must list the fields returned by the computation.", location);
    }
  }
  if (isMapping(record.attester)) checkPath(record.attester.resource, "attester.resource");
}

/** Lex only complete bounded text. A lexical resource failure leaves structure unconfirmed. */
function bodyTokens(body: Body | undefined, evidence: Evidence, location?: Artifact): TokensList | undefined {
  if (!body) return undefined;
  if (body.kind === "invalid") {
    violation(evidence, "okfUtf8", "The Markdown body contains invalid UTF-8.", location);
    return undefined;
  }
  if (body.kind === "decoded" && body.text !== undefined) {
    try {
      return marked.lexer(body.text);
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
  }
  okfGap(evidence, body.kind === "unavailable" ? "Required Markdown body evidence could not be read." :
    "Required Markdown body evidence reached a local processing limit.", location);
  return undefined;
}
type TokensList = ReturnType<typeof marked.lexer>;

/** Inspect actual Markdown link tokens; code samples and text that resembles links are data. */
function reportLinks(tokens: Token[], evidence: Evidence, location?: Artifact): void {
  marked.walkTokens(tokens, (token) => {
    if (token.type !== "link") return;
    const link = token as Tokens.Link;
    // A footnote definition may look like a reference-style link to the
    // lexer. OKF joins attribution by the label and gives the footnote
    // prose no destination semantics.
    if (/^\[\^[^\]\s]+\]$/u.test(link.raw)) return;
    if (link.raw.startsWith("[") && link.href && !uriReference(link.href)) {
      violation(evidence, "okfUri", "An OKF Markdown link destination has invalid URI-reference syntax.", location);
    }
  });
}

/** Find the first recognized fenced block in the §10.3 ATX Computation section. */
function hasInlineComputation(tokens: Token[]): boolean {
  let level: number | undefined;
  for (const token of tokens) {
    if (token.type === "heading") {
      const heading = token as Tokens.Heading;
      if (level !== undefined && heading.depth <= level) return false;
      if (level === undefined && /^ {0,3}#/u.test(heading.raw) && heading.text === "Computation") level = heading.depth;
    }
    if (level !== undefined) {
      let fenced = false;
      marked.walkTokens([token], (item) => {
        if (item.type === "code" && /^ {0,3}(?:```|~~~)/u.test(item.raw)) fenced = true;
      });
      if (fenced) return true;
    }
  }
  return false;
}

export function assessOkfConcept(
  mapping: Mapping | undefined, body: Body | undefined, evidence: Evidence, location?: Artifact,
): void {
  if (mapping) reportMetadata(mapping, evidence, location);
  const tokens = bodyTokens(body, evidence, location);
  if (!tokens) return;
  reportLinks(tokens, evidence, location);
  if (mapping?.type === "Attested Computation") {
    const inline = hasInlineComputation(tokens);
    // OKF §10.3 classifies a missing computation as non-attestable.
    // Its absence does not establish a representation violation.
    if (typeof mapping.computation === "string" && mapping.computation.length && inline) {
      violation(evidence, "okfComputationForms", "An OKF Attested Computation must use only one computation form.", location);
    }
  }
}

/** Validate the reserved role using headings and list tokens, without imposing example punctuation. */
export function assessReservedBody(body: Body, role: "index" | "log", evidence: Evidence, location?: Artifact): void {
  const tokens = bodyTokens(body, evidence, location);
  if (!tokens) return;
  reportLinks(tokens, evidence, location);

  let heading: string | undefined;
  let hasIndexSection = false;
  let hasIndexEntry = false;
  let ungroupedIndexEntries = false;
  let previousDate: string | undefined;
  let invalidLog = false;
  for (const token of tokens) {
    if (token.type === "heading") {
      heading = (token as Tokens.Heading).text;
      hasIndexSection = true;
      if (role === "log" && /^\d{4}-\d/u.test(heading)) {
        if (!dateOnly(heading) || (previousDate !== undefined && previousDate < heading)) invalidLog = true;
        else previousDate = heading;
      }
    }
    if (token.type !== "list") continue;
    if (role === "log") {
      if (!heading || !dateOnly(heading)) invalidLog = true;
      continue;
    }
    let link = false;
    marked.walkTokens([token], (item) => { if (item.type === "link" && item.raw.startsWith("[")) link = true; });
    if (link) {
      hasIndexEntry = true;
      if (!heading) ungroupedIndexEntries = true;
    }
  }
  if (role === "index" && (!hasIndexSection || ungroupedIndexEntries)) {
    violation(evidence, "okfIndex", "An OKF index must have a section heading and group its entries under headings.", location);
  }
  if (role === "index" && hasIndexSection && !hasIndexEntry) {
    evidence.lintCandidates?.push({ kind: "emptyIndex", location });
  }
  if (role === "log" && invalidLog) {
    violation(evidence, "okfLog", "An OKF log must group entries by ISO date with the newest dates first.", location);
  }
}

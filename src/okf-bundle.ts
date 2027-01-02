/**
 * Discover exact reserved files in directories already authorized for FAK.
 * Cache small boundary facts between forward resolution and the two walks.
 * Bundle evidence informs eligibility and reserved roles, never FAK membership.
 */
import { basename, dirname, join } from "node:path";
import { recordFinding, type Artifact, type DiagnosticKey } from "./diagnostics.js";
import { InputError, readResolvedFile, resolveLocal } from "./local-input.js";
import { assessReservedBody, okfGap, readMarkdownBody, type MarkdownBudget } from "./okf-assessment.js";
import type { Evidence } from "./report.js";
import { parseBoundedYaml, readFrontmatter, unknownValue, type ParsedYaml } from "./yaml-input.js";

const bundleFields = ["okf_version", "title", "description", "license"];
const conceptFields = new Set([
  ...bundleFields, "type", "resource", "tags", "sources", "usage_window", "generated", "verified",
  "status", "superseded_by", "stale_after", "runtime", "parameters", "computation", "executor", "attester",
]);

/**
 * Role evidence is independent of field type validity. §11.2 empty optional
 * forms are absent; an unavailable value cannot establish presence. A known
 * numeric placeholder still proves a non-absent, wrong-typed field.
 */
function hasBundleValue(value: unknown): boolean {
  return value !== undefined && value !== null && value !== "" && value !== unknownValue &&
    !(Array.isArray(value) && value.length === 0);
}

function identifiesRoot(parsed: ParsedYaml): boolean {
  const record = parsed.mapping;
  if (!record) return false;
  if (bundleFields.some((field) => hasBundleValue(record[field]))) return true;
  const keys = Object.keys(record);
  return keys.length > 0 && keys.every((field) => !conceptFields.has(field)) &&
    !parsed.logicalInvalid && !parsed.incomplete && !parsed.precisionUnconfirmed;
}

type Context = { bundle: boolean; uncertain: boolean; excluded?: boolean };

/**
 * Keep enclosing context explicit. An index in an established bundle is
 * a subdirectory index. Elsewhere a non-absent defined bundle metadata field can identify
 * a root. Unknown index evidence matters only when applicability depends on it.
 */
export function inspectBundles(
  root: string, evidence: Evidence, spend: () => void, spendRead: () => void,
  budget: MarkdownBudget, location: (path: string) => Artifact | undefined,
) {
  const contexts = new Map<string, Context>();
  function findReserved(directory: string, name: string): string {
    const result = resolveLocal(directory, directory, [name], spend, (destination) => {
      if (dirname(destination) !== directory) throw new InputError("outside");
    });
    if (result.kind !== "file") throw new InputError("absent");
    return result.path;
  }

  function invalid(key: DiagnosticKey, message: string, location?: Artifact): void {
    recordFinding(evidence, { key, message, ...(location && { location }) });
  }

  function inspectLog(directory: string): void {
    const artifact = location(join(directory, "log.md"));
    try {
      const log = findReserved(directory, "log.md");
      spendRead();
      const body = readResolvedFile(log, (fd) => {
        const frontmatter = readFrontmatter(fd);
        return frontmatter.kind === "unmarked" ? readMarkdownBody(fd, 0, budget) : undefined;
      });
      if (body) assessReservedBody(body, "log", evidence, artifact);
      else invalid("okfLog", "An OKF log must not contain frontmatter.", artifact);
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      if (error.kind === "encoding") invalid("okfUtf8", "The OKF log contains invalid UTF-8.", artifact);
      else if (error.kind !== "absent") okfGap(evidence, `Required OKF log evidence. ${error.message}`, artifact);
    }
  }

  function inspectIndex(directory: string, enclosing: Context): Context {
    const candidate = join(directory, "index.md");
    const artifact = location(candidate);
    try {
      const index = findReserved(directory, "index.md");
      spendRead();
      const result = readResolvedFile(index, (fd) => {
        const frontmatter = readFrontmatter(fd);
        const parsed = frontmatter.kind === "yaml" && !enclosing.bundle ? parseBoundedYaml(frontmatter.text) : undefined;
        // As in MSI-026, a same-directory alias is not positive root
        // identification on its own. Inside a proven bundle its index role
        // can still be checked separately from the destination's own role.
        const isRoot = index === candidate && !!parsed && identifiesRoot(parsed) && !enclosing.bundle && !enclosing.uncertain;
        const offset = frontmatter.kind === "yaml" ? frontmatter.bodyOffset : 0;
        const body = (isRoot || enclosing.bundle) && frontmatter.kind !== "unfinished"
          ? readMarkdownBody(fd, offset, budget) : undefined;
        return { kind: frontmatter.kind, parsed, body, isRoot };
      });
      if (enclosing.bundle && result.kind !== "unmarked") {
        invalid("okfIndex", "An OKF subdirectory index must not contain frontmatter.", artifact);
      }
      if (result.isRoot) {
        const mapping = result.parsed?.mapping;
        if (result.parsed?.logicalInvalid) invalid("okfBundleMetadata", "The OKF root index has invalid logical frontmatter.", artifact);
        if (mapping) {
          for (const field of bundleFields) {
            const value = mapping[field];
            if (hasBundleValue(value) && typeof value !== "string") invalid("okfBundleMetadata", `OKF index ${field} must be text.`, artifact);
          }
          if (typeof mapping.okf_version === "string" && mapping.okf_version.length &&
              mapping.okf_version !== "0.3") {
            okfGap(evidence, "The declared OKF version differs from the pinned v0.3. Compatibility remains unverified.", artifact);
          }
        }
      }
      if (result.body) assessReservedBody(result.body, "index", evidence, artifact);
      if (!enclosing.bundle && !result.isRoot && (result.kind !== "unmarked" || index !== candidate)) {
        okfGap(evidence, "The candidate index's bundle role could not be established. Applicable reserved-file assessment remains unverified.", artifact);
      }
      return {
        bundle: enclosing.bundle || result.isRoot,
        uncertain: !enclosing.bundle && !result.isRoot &&
          (enclosing.uncertain || result.kind !== "unmarked" || index !== candidate),
      };
    } catch (error) {
      if (!(error instanceof InputError)) throw error;
      if (error.kind === "absent") return enclosing;
      if (enclosing.bundle) {
        if (error.kind === "encoding") invalid("okfUtf8", "The OKF index contains invalid UTF-8.", artifact);
        else okfGap(evidence, `Required OKF index evidence. ${error.message}`, artifact);
      }
      if (!enclosing.bundle) {
        okfGap(evidence, `The candidate index's bundle role could not be established. ${error.message}`, artifact);
      }
      return { bundle: enclosing.bundle, uncertain: !enclosing.bundle };
    }
  }

  /** Ancestors are already within a verified route. Do not probe outside it. */
  function inspectDirectory(directory: string): Context {
    const known = contexts.get(directory);
    if (known) return known;
    const enclosing = directory === root ? { bundle: false, uncertain: false } : inspectDirectory(dirname(directory));
    const excluded = enclosing.excluded || (enclosing.bundle && directory !== root && basename(directory).startsWith("."));
    const context = excluded ? { ...enclosing, excluded: true } : inspectIndex(directory, enclosing);
    contexts.set(directory, context);
    if (context.bundle && !context.excluded) inspectLog(directory);
    return context;
  }
  return inspectDirectory;
}

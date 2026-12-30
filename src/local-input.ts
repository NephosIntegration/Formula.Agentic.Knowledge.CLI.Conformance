/**
 * Read-only filesystem access for selected-base assessment. Resolve the
 * operator's selected root once, enumerate its exact manifest spelling, and
 * read only eligible regular files. Explicit operator config is
 * a separate single-file input. Filesystem permissions remain with the host.
 */
import {
  closeSync, fstatSync, lstatSync, openSync, opendirSync, readlinkSync, readSync, realpathSync, statSync,
  type BigIntStats, type Dirent,
} from "node:fs";
import { dirname, isAbsolute, join, parse, sep } from "node:path";
import { limits } from "./limits.js";

type InputFailure = "manifestKind" | "absent" | "dangling" | "excluded" | "bundleExcluded" | "bundleUnknown" | "outside" | "type" | "changed" | "denied" | "loop" | "encoding" | "unavailable" | "limit";

const messages: Record<InputFailure, string> = {
  manifestKind: "The exact knowledge.md entry does not reach a regular file.",
  absent: "The required entry or its destination could not be found.",
  dangling: "An existing link has an unavailable destination.",
  excluded: "The route enters content excluded from this assessment.",
  bundleExcluded: "The dot-prefixed route is outside the applicable OKF bundle.",
  bundleUnknown: "Applicable OKF bundle evidence could not be established for the dot-prefixed route.",
  outside: "The resolved destination is outside the authorized assessment scope.",
  type: "The required input has an unexpected filesystem type.",
  changed: "The local input changed during inspection. Retry once the files are stable.",
  denied: "The operating system denied access. Check read permissions for the input and its directory.",
  loop: "The filesystem could not resolve the link chain. Check for circular links.",
  encoding: "The input contains invalid UTF-8. Save it as UTF-8 and retry.",
  unavailable: "The required local evidence could not be accessed or resolved.",
  limit: "Inspection reached a local resource limit.",
};

export class InputError extends Error {
  constructor(readonly kind: InputFailure) {
    super(messages[kind]);
  }
}

/** Translate expected input failures without including private OS paths. */
function access<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    if (error instanceof InputError) throw error;
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "EACCES" || code === "EPERM") throw new InputError("denied");
    if (code === "ELOOP") throw new InputError("loop");
    if (code === "ERR_ENCODING_INVALID_ENCODED_DATA") throw new InputError("encoding");
    if (code === "ENOENT") throw new InputError("absent");
    if (code === "ENOTDIR" || code === "EISDIR") throw new InputError("type");
    if (code) throw new InputError("unavailable");
    throw error;
  }
}

/** Compare inexpensive metadata to detect ordinary replacement or edits. */
function sameSnapshot(a: BigIntStats, b: BigIntStats): boolean {
  return a.dev === b.dev && a.ino === b.ino && a.size === b.size &&
    a.mtimeNs === b.mtimeNs && a.ctimeNs === b.ctimeNs;
}

/**
 * Select the directory named by the operator. Its resolved location is
 * the boundary, including when the operator selects a symlink or junction.
 */
export function selectDirectory(absolute: string): string {
  return access(() => {
    const root = realpathSync.native(absolute);
    if (!statSync(root).isDirectory()) throw new InputError("type");
    return root;
  });
}

/**
 * Stream directory entries from a checked route. Each entry consumes from a
 * shared invocation budget as well as the per-directory ceiling. If the
 * listing changes, callers may retain independently verified file findings
 * but cannot use that listing as proof of absence.
 */
export function* directoryEntries(path: string, spend: () => void = () => {}): Generator<Dirent> {
  const before = access(() => lstatSync(path, { bigint: true }));
  if (!before.isDirectory()) throw new InputError("changed");
  const directory = access(() => opendirSync(path));
  try {
    let count = 0;
    for (let entry = access(() => directory.readSync()); entry; entry = access(() => directory.readSync())) {
      spend();
      if (++count > limits.directoryEntries) throw new InputError("limit");
      yield entry;
    }
  } finally {
    access(() => directory.closeSync());
    if (!sameSnapshot(before, access(() => lstatSync(path, { bigint: true })))) throw new InputError("changed");
  }
}

/** Check exact spelling through enumeration even when the host folds case. */
function hasExactEntry(path: string, name: string, spend?: () => void): boolean {
  for (const entry of directoryEntries(path, spend)) {
    if (entry.name === name) return true;
  }
  return false;
}

/**
 * Read an already resolved regular file. The two metadata comparisons
 * detect straightforward changes before or during the read. The operator
 * and execution environment own isolation and consistency requirements.
 */
function inRegularFile<T>(destination: string, read: (fd: number, linkCount: bigint) => T): T {
  const expected = lstatSync(destination, { bigint: true });
  if (!expected.isFile()) throw new InputError("type");
  const fd = openSync(destination, "r");
  try {
    const before = fstatSync(fd, { bigint: true });
    if (!before.isFile()) throw new InputError("type");
    if (!sameSnapshot(expected, before)) throw new InputError("changed");
    const result = read(fd, before.nlink);
    if (!sameSnapshot(before, fstatSync(fd, { bigint: true })) ||
        !sameSnapshot(before, lstatSync(destination, { bigint: true }))) {
      throw new InputError("changed");
    }
    return result;
  } finally {
    closeSync(fd);
  }
}

/**
 * Resolve the exact-name manifest before opening it. A same-directory alias
 * still supplies the selected root's manifest. Descendant or external
 * destinations do not establish a root manifest in this slice. That keeps
 * the locator anchor at the declaring root. An unresolved link raises
 * an input error, while reliable entry absence returns undefined. Give
 * the reader the actual path so catalog discovery can exclude the manifest.
 */
export function readManifest<T>(root: string, read: (fd: number, path: string) => T, spend?: () => void): T | undefined {
  return access(() => {
    if (!hasExactEntry(root, "knowledge.md", spend)) return undefined;
    const candidate = join(root, "knowledge.md");
    const destination = resolveLocal(root, root, ["knowledge.md"], spend ?? (() => {}), () => {}, true);
    if (dirname(destination.path) !== root) throw new InputError("outside");
    if (destination.kind !== "file") throw new InputError("manifestKind");
    const result = afterObservation(() => inRegularFile(destination.path, (fd) => read(fd, destination.path)));
    afterObservation(() => verifyPath(candidate, destination.path));
    return result;
  });
}

/**
 * Read a verified actual file. Recheck canonical spelling before and after
 * reading to notice ordinary changes to the route, in addition to the
 * descriptor snapshot checks for the file itself. The callback can accept
 * a link count from that same snapshot to recognize link ambiguity without
 * comparing filesystem identities.
 */
export function readResolvedFile<T>(path: string, read: (fd: number, linkCount: bigint) => T): T {
  return access(() => {
    verifyPath(path, path);
    const result = inRegularFile(path, read);
    verifyPath(path, path);
    return result;
  });
}

/** A known entry disappearing during inspection is a change, not absence. */
function afterObservation<T>(operation: () => T): T {
  try {
    return access(operation);
  } catch (error) {
    if (error instanceof InputError && error.kind === "absent") throw new InputError("changed");
    throw error;
  }
}

/** Verify that a previously resolved route still has the expected destination. */
function verifyPath(path: string, expected: string): void {
  if (realpathSync.native(path) !== expected) throw new InputError("changed");
}

/** Use a component boundary so /base-elsewhere is outside /base. */
export function within(root: string, path: string): boolean {
  return path === root || path.startsWith(root.endsWith(sep) ? root : root + sep);
}

/** Split pinned local notation without normalizing dot or percent characters. */
export function localComponents(locator: string): string[] | undefined {
  if (!/^(?![A-Za-z]:)[^/\\\x00]+(?:\/[^/\\\x00]+)*\/?(?![\s\S])/u.test(locator)) return undefined;
  return (locator.endsWith("/") ? locator.slice(0, -1) : locator).split("/");
}

/**
 * Remove the already-authorized floor from an absolute native link target.
 * Windows may spell that known prefix with drive casing or an 8.3 alias.
 * Only probe a plausible equivalent prefix and prove its actual identity
 * before walking any remaining components. Locator components below the
 * floor still require exact directory evidence, regardless of host casing.
 */
function absoluteLinkSuffix(floor: string, target: string): string {
  if (within(floor, target)) return target.slice(floor.length);
  if (process.platform !== "win32") throw new InputError("outside");

  const floorVolume = parse(floor).root;
  const targetVolume = parse(target).root;
  if (floorVolume.toLowerCase() !== targetVolume.toLowerCase()) throw new InputError("outside");
  const wanted = floor.slice(floorVolume.length).split(sep).filter(Boolean);
  const supplied = target.slice(targetVolume.length).split(sep);
  const prefix = supplied.slice(0, wanted.length);
  if (prefix.length !== wanted.length || !wanted.every((part, index) => {
    const candidate = prefix[index]!;
    return part.toLowerCase() === candidate.toLowerCase() || /^[^~.]{1,6}~[0-9]+(?:\.[^.]+)?$/u.test(candidate);
  })) throw new InputError("outside");

  const observed = realpathSync.native(targetVolume + prefix.join(sep));
  if (observed !== floor) throw new InputError("outside");
  return supplied.slice(wanted.length).join(sep);
}

export type ResolvedInput = { path: string; kind: "directory" | "file" | "other" };

/**
 * Walk path components from a canonical floor that the caller has authorized.
 * `allow` enforces additional discovery or membership restrictions before
 * descent. `listed` is the first exact name already obtained from enumeration.
 * Absolute link targets must begin at this floor. Relative links are expanded
 * into the remaining queue so '..' steps run after, and never over, a link.
 * A caller can also check a link's own name before reading its target.
 */
export function resolveLocal(
  floor: string, anchor: string, components: string[], spend: () => void,
  allow: (path: string, kind: ResolvedInput["kind"]) => void,
  listed = false,
  allowLink?: (path: string) => void,
): ResolvedInput {
  return access(() => {
    if (!within(floor, anchor)) throw new InputError("outside");
    let path = anchor;
    let kind: ResolvedInput["kind"] = "directory";
    let remaining = [...components];
    let hops = 0;
    let steps = 0;
    while (remaining.length) {
      spend();
      if (++steps > limits.pathComponents) throw new InputError("limit");
      const part = remaining.shift()!;
      if (kind !== "directory") throw new InputError("type");
      if (part === ".") continue;
      if (part === "..") {
        if (path === floor) throw new InputError("outside");
        path = dirname(path);
        continue;
      }
      if (!(listed && steps === 1) && !hasExactEntry(path, part, spend)) {
        throw new InputError(hops ? "dangling" : "absent");
      }

      const next = join(path, part);
      // The name was already seen. If it vanishes now, that is observed
      // change rather than reliable absence of a required route.
      const observed = afterObservation(() => lstatSync(next, { bigint: true }));
      if (observed.isSymbolicLink()) {
        allowLink?.(next);
        if (++hops > limits.linkHops) throw new InputError("loop");
        let target = afterObservation(() => readlinkSync(next));
        if (!sameSnapshot(observed, afterObservation(() => lstatSync(next, { bigint: true })))) {
          throw new InputError("changed");
        }
        // Windows junctions can return a device-prefixed spelling. Convert
        // that spelling only, keeping the link path's components in order.
        if (process.platform === "win32") {
          target = target.replace(/^\\\\\?\\UNC\\/iu, "\\\\").replace(/^\\\\\?\\/u, "");
          target = target.replaceAll("/", sep);
        }
        if (isAbsolute(target)) {
          target = absoluteLinkSuffix(floor, target);
          path = floor;
        } else if (process.platform === "win32" && /^[A-Za-z]:/u.test(target)) {
          throw new InputError("unavailable");
        }
        const targetParts = target.split(sep).filter(Boolean);
        if (target.endsWith(sep)) targetParts.push(".");
        remaining = [...targetParts, ...remaining];
        continue;
      }

      path = next;
      kind = observed.isDirectory() ? "directory" : observed.isFile() ? "file" : "other";
      allow(path, kind);
    }
    afterObservation(() => verifyPath(path, path));
    return { path, kind };
  });
}

/** Read only the bounded file named by the operator, independently of the base. */
export function readConfigBytes(absolute: string): Buffer {
  return access(() => inRegularFile(realpathSync.native(absolute), (fd) => {
    const bytes = Buffer.alloc(limits.configBytes + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const count = readSync(fd, bytes, offset, bytes.length - offset, null);
      if (!count) return bytes.subarray(0, offset);
      offset += count;
    }
    throw new InputError("limit");
  }));
}

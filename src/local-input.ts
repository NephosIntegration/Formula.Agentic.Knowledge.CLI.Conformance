/**
 * Read-only filesystem access for the foundation slice. Resolve the
 * operator's selected root once, enumerate its exact manifest spelling, and
 * read only a regular file in that directory. Explicit operator config is
 * a separate single-file input. Filesystem permissions remain with the host.
 */
import {
  closeSync, fstatSync, openSync, opendirSync, readSync, realpathSync, statSync, type BigIntStats,
} from "node:fs";
import { dirname, join } from "node:path";
import { limits } from "./limits.js";

type InputFailure = "absent" | "outside" | "type" | "changed" | "denied" | "loop" | "encoding" | "unavailable" | "limit";

const messages: Record<InputFailure, string> = {
  absent: "The required entry or its destination could not be found.",
  outside: "The manifest destination is outside the selected directory’s root-level manifest scope.",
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
 * Enumerate only the root's entries. A direct path lookup could silently
 * match different casing on some volumes. Withhold an absence claim if the
 * enumeration hits its limit or a change is observed during the search.
 */
function hasExactManifest(root: string): boolean {
  const before = statSync(root, { bigint: true });
  const directory = opendirSync(root);
  try {
    let count = 0;
    for (let entry = directory.readSync(); entry; entry = directory.readSync()) {
      if (++count > limits.directoryEntries) throw new InputError("limit");
      if (entry.name === "knowledge.md") return true;
    }
    if (!sameSnapshot(before, statSync(root, { bigint: true }))) throw new InputError("changed");
    return false;
  } finally {
    directory.closeSync();
  }
}

/**
 * Read an already resolved regular file. The two metadata comparisons
 * detect straightforward changes before or during the read. The operator
 * and execution environment own isolation and consistency requirements.
 */
function inRegularFile<T>(destination: string, read: (fd: number) => T): T {
  const expected = statSync(destination, { bigint: true });
  if (!expected.isFile()) throw new InputError("type");
  const fd = openSync(destination, "r");
  try {
    const before = fstatSync(fd, { bigint: true });
    if (!before.isFile()) throw new InputError("type");
    if (!sameSnapshot(expected, before)) throw new InputError("changed");
    const result = read(fd);
    if (!sameSnapshot(before, fstatSync(fd, { bigint: true })) ||
        !sameSnapshot(before, statSync(destination, { bigint: true }))) {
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
 * the manifest directory and locator anchor together without probing for
 * nested bases. An existing but unresolved entry raises an input error.
 */
export function readManifest<T>(root: string, read: (fd: number) => T): T | undefined {
  return access(() => {
    if (!hasExactManifest(root)) return undefined;
    const candidate = join(root, "knowledge.md");
    const destination = realpathSync.native(candidate);
    if (dirname(destination) !== root) throw new InputError("outside");
    const result = inRegularFile(destination, read);
    if (realpathSync.native(candidate) !== destination) throw new InputError("changed");
    return result;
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

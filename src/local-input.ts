/**
 * Read-only boundary for the selected directory, exact manifest and explicit
 * operator file. Linux procfs exposes a directory handle as a trusted anchor
 * for individual child opens. No-follow applies to the child on every open,
 * including each ancestor. Windows and macOS currently decline assessment
 * reads until an equivalent reviewed and verified route is available.
 */
import {
  closeSync, constants, fstatSync, lstatSync, openSync, opendirSync,
  readlinkSync, readSync, statfsSync, type BigIntStats,
} from "node:fs";
import { basename, dirname, join, sep } from "node:path";
import { limits } from "./limits.js";

export type InputFailure = "absent" | "unsafe" | "changed" | "unavailable" | "platform" | "limit";

const failureMessages: Record<InputFailure, string> = {
  absent: "The required local entry is absent.",
  unsafe: "The route contains a link or an unexpected entry type.",
  changed: "The local route or file changed while it was being inspected.",
  unavailable: "The required local evidence could not be accessed.",
  platform: "This host cannot establish the required no-follow local read boundary.",
  limit: "Inspection reached a local resource limit.",
};

export class InputError extends Error {
  constructor(readonly kind: InputFailure) {
    super(failureMessages[kind]);
  }
}

const directoryFlags = constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_DIRECTORY;
const fileFlags = constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK;
const procPath = (fd: number) => `/proc/self/fd/${fd}`;

/** Translate expected OS failures without returning paths or libuv messages. */
function access<T>(operation: () => T): T {
  try {
    return operation();
  } catch (error) {
    if (error instanceof InputError) throw error;
    const code = (error as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT") throw new InputError("absent");
    if (code === "ENOTDIR" || code === "ELOOP" || code === "EISDIR") throw new InputError("unsafe");
    if (code) throw new InputError("unavailable");
    throw error;
  }
}

/** Device and inode identify the object independently of its path spelling. */
function sameObject(a: BigIntStats, b: BigIntStats): boolean {
  return a.ino !== 0n && a.dev === b.dev && a.ino === b.ino;
}

function sameSnapshot(a: BigIntStats, b: BigIntStats): boolean {
  return sameObject(a, b) && a.size === b.size && a.mtimeNs === b.mtimeNs && a.ctimeNs === b.ctimeNs;
}

/**
 * Open an absolute normalized route a component at a time. Each child is
 * looked up through its open parent rather than through the mutable user
 * route. Release old handles while descending to keep descriptor use bounded.
 */
export function inDirectory<T>(absolute: string, inspect: (fd: number) => T): T {
  if (process.platform !== "linux" || !constants.O_NOFOLLOW || !constants.O_DIRECTORY) {
    throw new InputError("platform");
  }
  try {
    // Linux PROC_SUPER_MAGIC. Require actual procfs before using its magic links.
    if (statfsSync("/proc/self/fd").type !== 0x9fa0) throw new InputError("platform");
  } catch {
    throw new InputError("platform");
  }
  return access(() => {
    let fd = openSync(sep, directoryFlags);
    try {
      for (const component of absolute.split(sep).filter(Boolean)) {
        const next = openSync(join(procPath(fd), component), directoryFlags);
        closeSync(fd);
        fd = next;
      }
      if (!fstatSync(fd, { bigint: true }).isDirectory()) throw new InputError("unsafe");
      if (readlinkSync(procPath(fd)) !== absolute) throw new InputError("changed");
      return inspect(fd);
    } finally {
      closeSync(fd);
    }
  });
}

/**
 * Establish exact presence by directory enumeration. On an incomplete or
 * changing enumeration, withholding a conclusion is safer than inferring
 * absence. The handle anchors enumeration to the directory already opened.
 */
export function hasExactManifest(fd: number, parentPath: string): boolean {
  return access(() => {
    const before = fstatSync(fd, { bigint: true });
    const directory = opendirSync(procPath(fd));
    try {
      let count = 0;
      let entry = directory.readSync();
      while (entry !== null) {
        if (++count > limits.directoryEntries) throw new InputError("limit");
        if (entry.name === "knowledge.md") return true;
        entry = directory.readSync();
      }
      if (!sameSnapshot(before, fstatSync(fd, { bigint: true })) || readlinkSync(procPath(fd)) !== parentPath) {
        throw new InputError("changed");
      }
      return false;
    } finally {
      directory.closeSync();
    }
  });
}

/**
 * Read through the anchored regular-file handle. Recheck route, object and
 * file metadata after reading, discarding the result on an observed change.
 * O_NONBLOCK prevents a replaced FIFO from hanging the process before fstat.
 * This detects changes; it does not lock files or promise an atomic snapshot.
 */
export function inRegularFile<T>(
  parent: number, parentPath: string, name: string, read: (fd: number) => T,
): T {
  return access(() => {
    const route = join(procPath(parent), name);
    const entry = lstatSync(route, { bigint: true });
    if (!entry.isFile()) throw new InputError("unsafe");
    const fd = openSync(route, fileFlags);
    try {
      const before = fstatSync(fd, { bigint: true });
      if (!before.isFile()) throw new InputError("unsafe");
      if (!sameSnapshot(entry, before) || readlinkSync(procPath(parent)) !== parentPath) {
        throw new InputError("changed");
      }
      const result = read(fd);
      if (readlinkSync(procPath(parent)) !== parentPath ||
          !sameSnapshot(before, fstatSync(fd, { bigint: true })) ||
          !sameSnapshot(before, lstatSync(route, { bigint: true }))) {
        throw new InputError("changed");
      }
      return result;
    } finally {
      closeSync(fd);
    }
  });
}

/** An explicitly authorized operator file has its own anchored parent. */
export function readConfigBytes(absolute: string): Buffer {
  const parent = dirname(absolute);
  return inDirectory(parent, (fd) => inRegularFile(fd, parent, basename(absolute), (file) => {
    const bytes = Buffer.alloc(limits.configBytes + 1);
    let offset = 0;
    while (offset < bytes.length) {
      const count = readSync(file, bytes, offset, bytes.length - offset, null);
      if (!count) return bytes.subarray(0, offset);
      offset += count;
    }
    throw new InputError("limit");
  }));
}

/**
 * Resource ceilings shared by file readers and YAML processing. They bound
 * evidence collection, so exhaustion has an operational outcome. Keep these
 * defaults in one place. Future approved overrides can supply an equivalent
 * policy at invocation time without changing readers or introducing globals.
 */
export const limits = Object.freeze({
  frontmatterBytes: 256 * 1024,
  configBytes: 64 * 1024,
  yamlDepth: 64,
  yamlValues: 10_000,
  directoryEntries: 100_000,
});

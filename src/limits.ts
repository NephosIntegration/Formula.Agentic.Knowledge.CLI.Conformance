/**
 * Resource ceilings shared by file readers and YAML processing. They bound
 * evidence collection, so exhaustion leaves affected work unconfirmed. Keep
 * defaults in one place. Only explicit operator configuration can override the two Markdown
 * budgets. Assessed knowledge has no resource authority.
 */
export const limits = Object.freeze({
  frontmatterBytes: 256 * 1024,
  // Decode large applicable Markdown incrementally. The lexer only receives
  // a complete body within the smaller structural-analysis bound.
  markdownStructureBytes: 512 * 1024,
  collectionMarkdownBytes: 64 * 1024 * 1024,
  configBytes: 64 * 1024,
  yamlDepth: 64,
  yamlValues: 10_000,
  directoryEntries: 100_000,
  // The total also pays for exact-name inspections and file probes. Bounds
  // apply to the entire selected collection, including linked routes.
  collectionSteps: 250_000,
  collectionReads: 4_096,
  pathComponents: 64,
  linkHops: 32,
});

/** Byte budgets for the two Markdown operations that retain a useful ceiling. */
export interface MarkdownLimits {
  markdownStructureBytes: number;
  collectionMarkdownBytes: number;
}

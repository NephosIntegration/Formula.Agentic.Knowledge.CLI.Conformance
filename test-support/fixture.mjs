/**
 * Synthetic metadata shared by CLI and installed-package checks. Each call
 * produces a minimal manifest containing only the pinned required fields.
 * Tests write it outside the project knowledge base.
 */
export function manifest({ version = "0.1.0-draft.1", id = "base.example", extra = "", body = "" } = {}) {
  return [
    "---", "type: Knowledge Base", "title: Synthetic base", "description: Manifest fixture",
    "x-fak-knowledge-base:", `  contract_version: ${version}`, `  id: ${id}`,
    "  catalog: catalog/", extra, "---", body,
  ].filter((line) => line !== "").join("\n");
}

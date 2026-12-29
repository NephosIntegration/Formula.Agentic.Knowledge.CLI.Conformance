/**
 * Synthetic metadata shared by CLI and installed-package checks. Each call
 * produces a minimal manifest containing only the pinned required fields.
 * Tests write it outside the project knowledge base.
 */
export function manifest({ version = "0.1.0-draft.1", id = "base.example", catalog = "catalog/", extra = "", body = "" } = {}) {
  return [
    "---", "type: Knowledge Base", "title: Synthetic base", "description: Manifest fixture",
    "x-fak-knowledge-base:", `  contract_version: ${version}`, `  id: ${id}`,
    `  catalog: ${JSON.stringify(catalog)}`, extra, "---", body,
  ].filter((line) => line !== "").join("\n");
}

/** Produce a synthetic artifact with an exact frontmatter envelope. */
export function markdown(lines, body = "") {
  return ["---", ...lines, "---", body].join("\n");
}

/** Build a canonical managed designation with independently controllable IDs. */
export function managedEntry({ id = "unit.example", location = "docs/source.md", sourceId = "source.manual",
  type = "Catalog Entry", body = "" } = {}) {
  return markdown([
    `type: ${type}`, "title: A catalog entry", "description: A synthetic unit",
    "x-fak-catalog-entry:", `  id: ${JSON.stringify(id)}`, "  type: canonical",
    "  source:", "    type: managed", `    location: ${JSON.stringify(location)}`,
    `    id: ${JSON.stringify(sourceId)}`,
  ], body);
}

/** Mark a forward source without encoding a catalog unit or ownership claim. */
export function managedSource(id = "source.manual", body = "") {
  return markdown(["type: Procedure", `x-fak-source-id: ${JSON.stringify(id)}`], body);
}

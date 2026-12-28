/**
 * Immutable contract inventory and local schema loader. The build runs this
 * module as a script. Runtime callers use the same checks against the installed
 * assets, so a damaged installation cannot be mistaken for an invalid base.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { Ajv2020, type ValidateFunction } from "ajv/dist/2020.js";

export const contract = Object.freeze({
  contractVersion: "0.1.0-draft.1",
  sourceRevision: "0962e6bb4262ec9ab33f74cfdd971e1fc821ec92",
  okfRevision: "dfef2d1572aba0f9a1b7d305f6cf02836b62cce1",
});

// IDs are checked as well as bytes. Ajv resolves the manifest's relative $ref
// against its $id, then uses the registered common schema without a loader.
const schemaBase = "https://github.com/NephosIntegration/Formula.Agentic.Knowledge/schemas/0.1.0-draft.1/";
const digests = {
  LICENSE: "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30",
  "common.schema.json": "ae5ab6a1dade2f8d90af722616abb5833d669c371b11d1f39ebc912e19436479",
  "manifest.schema.json": "bfc650540b544ae453492a7e8508c4cb9056e846f951b7cd5ae3bc356345b6ae",
} as const;

/** Read the installed copy and verify it before interpreting its contents. */
function verifiedBytes(name: keyof typeof digests): Buffer {
  const bytes = readFileSync(new URL(`../assets/fak/${name}`, import.meta.url));
  if (createHash("sha256").update(bytes).digest("hex") !== digests[name]) {
    throw new Error(`Packaged FAK asset failed integrity verification: ${name}`);
  }
  return bytes;
}

/**
 * Return a synchronous pure structural check. Compile the exact manifest and
 * its registered common schema. No remote schema loader is configured.
 */
export function loadManifestValidator(): ValidateFunction {
  verifiedBytes("LICENSE");
  const ajv = new Ajv2020({
    allErrors: true,
    strictNumbers: true,
    ownProperties: true,
    coerceTypes: false,
    useDefaults: false,
    removeAdditional: false,
  });
  for (const name of ["common.schema.json", "manifest.schema.json"] as const) {
    const schema = JSON.parse(verifiedBytes(name).toString("utf8"));
    if (schema.$id !== schemaBase + name) {
      throw new Error(`Unexpected packaged FAK schema identifier: ${name}`);
    }
    ajv.addSchema(schema);
  }
  const validate = ajv.getSchema(schemaBase + "manifest.schema.json");
  if (!validate) throw new Error("Missing manifest schema");
  return validate;
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  loadManifestValidator();
}

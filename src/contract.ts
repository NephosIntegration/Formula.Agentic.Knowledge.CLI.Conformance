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
  sourceRevision: "2f1719c4ef6b740ec09335633ca76e1d126ebd4a",
  okfRevision: "dfef2d1572aba0f9a1b7d305f6cf02836b62cce1",
});

// IDs are checked as well as bytes. Ajv resolves the manifest's relative $ref
// against its $id, then uses the registered common schema without a loader.
const schemaBase = "https://github.com/NephosIntegration/Formula.Agentic.Knowledge/schemas/0.1.0-draft.1/";
const digests = {
  LICENSE: "cfc7749b96f63bd31c3c42b5c471bf756814053e847c10f3eb003417bc523d30",
  "common.schema.json": "ae5ab6a1dade2f8d90af722616abb5833d669c371b11d1f39ebc912e19436479",
  "catalog-entry.schema.json": "5d5921991ed7784a94ae65cf3764a4e7a2c2a0d5bc68557da387d42dc4e3b0f2",
  "managed-source.schema.json": "52a3948a91f824b4c10a9db4025be4d02b44b5220d6d0478e251655cc49f20af",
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

const manifest = "manifest.schema.json";
const catalogEntry = "catalog-entry.schema.json";
const managedSource = "managed-source.schema.json";
type ArtifactSchema = typeof manifest | typeof catalogEntry | typeof managedSource;

/**
 * Compile the requested local schemas with their shared dependency. The
 * installed manifest remains independently checkable if a catalog asset is
 * damaged. Ajv uses only these registered schemas, with no remote loader.
 */
function loadValidators(names: readonly ArtifactSchema[], partial = false): Partial<Record<ArtifactSchema, ValidateFunction>> {
  verifiedBytes("LICENSE");
  const ajv = new Ajv2020({
    allErrors: true,
    strictNumbers: true,
    ownProperties: true,
    coerceTypes: false,
    useDefaults: false,
    removeAdditional: false,
  });
  /** Verify and register bytes before allowing references to the schema. */
  function register(name: keyof typeof digests): void {
    const schema = JSON.parse(verifiedBytes(name).toString("utf8"));
    if (schema.$id !== schemaBase + name) {
      throw new Error(`Unexpected packaged FAK schema identifier: ${name}`);
    }
    ajv.addSchema(schema);
  }

  register("common.schema.json");
  const validators: Partial<Record<ArtifactSchema, ValidateFunction>> = {};
  for (const name of names) {
    try {
      register(name);
      const validate = ajv.getSchema(schemaBase + name);
      if (!validate) throw new Error(`Missing schema: ${name}`);
      validators[name] = validate;
    } catch (error) {
      if (!partial) throw error;
      // Catalog and source schemas have no dependencies on each other.
      // Preserve independent checks when only one installed asset is damaged.
    }
  }
  return validators;
}

/** Load the manifest schema for the root assessment. */
export function loadManifestValidator(): ValidateFunction {
  const validate = loadValidators([manifest])[manifest];
  if (!validate) throw new Error("Missing manifest schema");
  return validate;
}

/** Load the projected catalog and managed source schemas for Slice A. */
export function loadCollectionValidators() {
  const validators = loadValidators([catalogEntry, managedSource], true);
  return { entry: validators[catalogEntry], source: validators[managedSource] };
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  loadValidators([manifest, catalogEntry, managedSource]);
}

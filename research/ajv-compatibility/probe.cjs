/**
 * Compare Ajv 8 Draft 2020-12 with the local schemas and synthetic structural
 * records of the nominated FAK checkout. Run the command in README.md.
 * The arguments name a reviewed FAK checkout and an installed Ajv package.
 * The script only reads the named version's local assets. Assertion failures
 * exit nonzero. It does not traverse bases or retrieve schema IDs.
 */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const [checkout, ajvPackage] = process.argv.slice(2);
assert(checkout && ajvPackage && path.isAbsolute(checkout) && path.isAbsolute(ajvPackage),
  'Supply the absolute FAK checkout and Ajv package paths');
const Ajv2020 = require(path.join(ajvPackage, 'dist', '2020')).default;
const version = '0.1.0-draft.1';
const readJson = (filename) => JSON.parse(fs.readFileSync(filename, 'utf8'));
const schemaDir = path.join(checkout, 'specification', 'versions', version, 'schemas');
const schemas = new Map(['common', 'manifest', 'registry', 'catalog-entry', 'managed-source']
  .map((name) => [name, readJson(path.join(schemaDir, name + '.schema.json'))]));

/**
 * Register the bundled schemas by their absolute identifiers, then compile
 * synchronously. A missing reference must fail compilation. Ajv's asynchronous
 * schema-loading API is deliberately absent. The sentinel loader also proves
 * that the synchronous experiment does not call even a supplied loader.
 */
function localCompiler(includeCommon) {
  const ajv = new Ajv2020({
    strict: true, allErrors: true, coerceTypes: false, useDefaults: false, removeAdditional: false,
    loadSchema: () => { throw new Error('External loader called'); },
  });
  for (const [name, schema] of schemas) {
    if (includeCommon || name !== 'common') ajv.addSchema(schema);
  }
  return ajv;
}

const ajv = localCompiler(true);
const cases = readJson(path.join(checkout, 'examples', 'conformance', version, 'structural-cases.json'));
for (const { id, schema, valid, record } of cases) {
  const validate = ajv.getSchema(schemas.get(schema).$id);
  const before = structuredClone(record);
  assert.equal(validate(record), valid, id + ': ' + ajv.errorsText(validate.errors));
  assert.deepEqual(record, before, id + ': validation mutated the input');
}

// The source identifier must be a string and the closed projection must
// reject an unknown property. Together they expose coercion and removal.
const validateSource = ajv.getSchema(schemas.get('managed-source').$id);
const invalidSource = { 'x-fak-source-id': 42, unexpected: true };
assert.equal(validateSource(invalidSource), false);
assert.deepEqual(invalidSource, { 'x-fak-source-id': 42, unexpected: true });

// The FAK schemas do not request defaults. A synthetic default-bearing schema
// makes accidental default insertion observable without editing those assets.
const validateDefault = ajv.compile({
  type: 'object', properties: { value: { type: 'string', default: 'invented' } }, required: ['value'],
});
const missing = {};
assert.equal(validateDefault(missing), false);
assert.deepEqual(missing, {});

const missingCommon = localCompiler(false);
assert.throws(() => missingCommon.getSchema(schemas.get('manifest').$id),
  /can't resolve reference .*common\.schema\.json/);
console.log(JSON.stringify({
  node: process.version, ajv: readJson(path.join(ajvPackage, 'package.json')).version,
  structuralCases: cases.length, checks: ['no coercion or removal', 'no defaults', 'no fallback load'],
}));

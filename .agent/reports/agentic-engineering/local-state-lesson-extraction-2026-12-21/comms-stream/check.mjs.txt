import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const [, , base, schemaPath, dataPath] = process.argv;
const require = createRequire(base + '/package.json');
const Ajv = require('ajv/dist/2020').default;
const ajv = new Ajv({ allErrors: true }); ajv.addFormat('date-time', (s) => !Number.isNaN(Date.parse(s)) && /T/.test(s));
const data = JSON.parse(readFileSync(dataPath, 'utf8')).map((l, i) => ({ ...l, id: `LSL-${String(i + 1).padStart(4, '0')}` }));
const ok = ajv.validate(JSON.parse(readFileSync(schemaPath, 'utf8')), data);
console.log(ok ? 'schema ok (placeholder ids swapped for the check)' : JSON.stringify(ajv.errors, null, 1));

/**
 * What a consumer of this package does with it: import each entry that the
 * `exports` map offers, under plain `node`, and read a graph through each that
 * parses.
 *
 * The unit tests import from `src`, so an entry that the build leaves out of
 * `dist`, or that plain `node` cannot link, passes them all and fails only at
 * its first consumer. `published` has a key for each entry, and an entry of
 * `exports` that it lacks, or whose file was not built, fails the test by name.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import '@oaknational/graph-ingest';
import '@oaknational/graph-ingest/strict-jsonld';
import '@oaknational/graph-ingest/plain-json-tree';
import '@oaknational/graph-ingest/records';
import '@oaknational/graph-ingest/node-edge-list';
import '@oaknational/graph-ingest/custom-mapping';
import { loadFrontMatter } from '@oaknational/graph-ingest/front-matter';
import { parseJsonLdCompatible } from '@oaknational/graph-ingest/jsonld-compatible';
import { jsonPointer } from '@oaknational/graph-ingest/source-path';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';

import manifest from '../package.json' with { type: 'json' };

// Held for an entry that exports no name yet, so that there is no value to hold: it is only imported, above.
const RESERVED = 'reserved';

const published = {
  '.': RESERVED,
  './strict-jsonld': RESERVED,
  './jsonld-compatible': parseJsonLdCompatible,
  './plain-json-tree': RESERVED,
  './records': RESERVED,
  './node-edge-list': RESERVED,
  './custom-mapping': RESERVED,
  './turtle': parseTurtle,
  './front-matter': loadFrontMatter,
  './source-path': jsonPointer,
};

const missing: string[] = [];
const unbuilt: string[] = [];
for (const entry in manifest.exports) {
  if (!existsSync(new URL(import.meta.resolve(`${manifest.name}${entry.slice(1)}`)))) {
    unbuilt.push(entry);
  }
  if (!Object.hasOwn(published, entry)) {
    missing.push(entry);
  }
}
const extra: string[] = [];
for (const entry in published) {
  if (!Object.hasOwn(manifest.exports, entry)) {
    extra.push(entry);
  }
}
assert.deepEqual({ missing, extra, unbuilt }, { missing: [], extra: [], unbuilt: [] });

assert.ok(published['./turtle']('<urn:a> <urn:b> <urn:c> .').ok);

const fromJsonLd = await published['./jsonld-compatible']({
  '@id': 'urn:a',
  'urn:b': { '@id': 'urn:c' },
});
assert.ok(fromJsonLd.ok);

const id = '11111111-1111-4111-8111-111111111111';
const fromFrontMatter = await published['./front-matter'](
  [{ repository: 'one', path: 'plan.md', text: `---\nid: ${id}\ntitle: One\n---\n\nText.\n` }],
  {
    context: JSON.stringify({
      '@context': {
        '@vocab': 'https://example.test/terms#',
        id: '@id',
        page: '@nest',
        held_in: { '@id': 'https://example.test/terms#heldIn', '@type': '@id' },
      },
    }),
    base: 'https://example.test/plans/',
    headings: [],
  },
);
assert.ok(fromFrontMatter.ok);
assert.ok(fromFrontMatter.value.quads.some(({ object }) => object.value === 'One'));

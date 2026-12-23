/**
 * What a consumer of this package does with it: import each entry that the
 * `exports` map offers, under plain `node`, and expand a document with the one
 * that wraps a CommonJS library.
 *
 * The unit tests import from `src`, so an entry that the build leaves out of
 * `dist`, or that plain `node` cannot link, passes them all and fails only at
 * its first consumer. `published` has a key for each entry, and an entry of
 * `exports` that it lacks, or whose file was not built, fails the test by name.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { createDataset as createDatasetFromRoot } from '@oaknational/graph-core';
import { canonicalize } from '@oaknational/graph-core/canon';
import { namedNode } from '@oaknational/graph-core/data-factory';
import { createDataset } from '@oaknational/graph-core/dataset';
import { createGraphView } from '@oaknational/graph-core/graph-view';
import { createJsonLdProcessor } from '@oaknational/graph-core/jsonld';
import { equals } from '@oaknational/graph-core/term';
import { byIri } from '@oaknational/graph-core/vocab';

import manifest from '../package.json' with { type: 'json' };

const published = {
  '.': createDatasetFromRoot,
  './term': equals,
  './data-factory': namedNode,
  './dataset': createDataset,
  './jsonld': createJsonLdProcessor,
  './canon': canonicalize,
  './vocab': byIri,
  './graph-view': createGraphView,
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

const expanded = await published['./jsonld']().expand({
  '@id': 'urn:a',
  'urn:b': { '@id': 'urn:c' },
});
assert.ok(expanded.ok);

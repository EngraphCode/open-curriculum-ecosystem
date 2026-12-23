/**
 * What a consumer of this package does with it: import each entry that the
 * `exports` map offers, under plain `node`, and expand a document with the one
 * that wraps a CommonJS library.
 *
 * The unit tests import from `src`, so an entry that the build leaves out of
 * `dist`, or that plain `node` cannot link, passes them all and fails only at
 * its first consumer. An entry added to `exports` is added here.
 */
import assert from 'node:assert/strict';

import '@oaknational/graph-core';
import '@oaknational/graph-core/term';
import '@oaknational/graph-core/data-factory';
import '@oaknational/graph-core/dataset';
import '@oaknational/graph-core/canon';
import '@oaknational/graph-core/vocab';
import '@oaknational/graph-core/graph-view';
import { createJsonLdProcessor } from '@oaknational/graph-core/jsonld';

const expanded = await createJsonLdProcessor().expand({
  '@id': 'urn:a',
  'urn:b': { '@id': 'urn:c' },
});
assert.ok(expanded.ok);

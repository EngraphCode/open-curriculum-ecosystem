/**
 * What a consumer of this package does with it: import each entry that the
 * `exports` map offers, under plain `node`, and read a graph through the two
 * that parse.
 *
 * The unit tests import from `src`, so an entry that the build leaves out of
 * `dist`, or that plain `node` cannot link, passes them all and fails only at
 * its first consumer. An entry added to `exports` is added here.
 */
import assert from 'node:assert/strict';

import '@oaknational/graph-ingest';
import '@oaknational/graph-ingest/strict-jsonld';
import '@oaknational/graph-ingest/plain-json-tree';
import '@oaknational/graph-ingest/records';
import '@oaknational/graph-ingest/node-edge-list';
import '@oaknational/graph-ingest/custom-mapping';
import '@oaknational/graph-ingest/front-matter';
import '@oaknational/graph-ingest/source-path';
import { parseJsonLdCompatible } from '@oaknational/graph-ingest/jsonld-compatible';
import { parseTurtle } from '@oaknational/graph-ingest/turtle';

assert.ok(parseTurtle('<urn:a> <urn:b> <urn:c> .').ok);

const fromJsonLd = await parseJsonLdCompatible({ '@id': 'urn:a', 'urn:b': { '@id': 'urn:c' } });
assert.ok(fromJsonLd.ok);

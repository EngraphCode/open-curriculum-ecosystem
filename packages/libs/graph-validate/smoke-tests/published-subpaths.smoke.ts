/**
 * What a consumer of this package does with it: import each entry that the
 * `exports` map offers, under plain `node`, and check and query a graph through
 * it, which loads both engines, one of them WebAssembly.
 *
 * The unit tests import from `src`, so an entry that the build leaves out of
 * `dist`, or that plain `node` cannot link, passes them all and fails only at
 * its first consumer. `published` has a key for each entry, and an entry of
 * `exports` that it lacks, or whose file was not built, fails the test by name.
 */
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { check, derive, openGraph, readyRelations, select } from '@oaknational/graph-validate';

import manifest from '../package.json' with { type: 'json' };

const published = {
  '.': { check, derive, openGraph, readyRelations, select },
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

const SH = 'http://www.w3.org/ns/shacl#';
const subject = namedNode('urn:a');
const data = [quad(subject, namedNode('urn:p'), literal('b'))];
const shape = namedNode('urn:rule:shape');
const shapes = [
  quad(shape, namedNode(`${SH}targetNode`), subject),
  quad(shape, namedNode(`${SH}nodeKind`), namedNode(`${SH}Literal`)),
  quad(shape, namedNode(`${SH}message`), literal('it is a text')),
];
const text = `SELECT ?subject (<${SH}Warning> AS ?severity) ?message { ?subject <urn:p> ?message }`;
const ruleQueries = [{ rule: 'urn:rule:query', text }];

const checked = await published['.'].check({ data, shapes, ruleQueries, values: {} });
assert.ok(checked.ok);
assert.deepEqual(
  checked.value.map(({ rule, severity, message }) => ({ rule, severity, message })),
  [
    { rule: shape.value, severity: 'error', message: 'it is a text' },
    { rule: 'urn:rule:query', severity: 'warning', message: 'b' },
  ],
);

const graph = published['.'].openGraph(data);
assert.ok(graph.ok);
const rows = published['.'].select(graph.value, 'SELECT ?o { <urn:value:it> ?p ?o }', {
  it: subject,
});
assert.ok(rows.ok);
assert.deepEqual(rows.value, [new Map([['o', literal('b')]])]);

const relations = published['.'].readyRelations(
  [{ name: 'back', text: 'CONSTRUCT { ?o <urn:back> ?s } WHERE { ?s <urn:to> ?o }' }],
  { terms: new Set(['urn:to']), relations: new Set(['urn:back']) },
);
assert.ok(relations.ok);
const [from, to] = [namedNode('urn:a'), namedNode('urn:b')];
const derived = published['.'].derive([quad(from, namedNode('urn:to'), to)], relations.value);
assert.ok(derived.ok);
assert.deepEqual(derived.value, [quad(to, namedNode('urn:back'), from)]);

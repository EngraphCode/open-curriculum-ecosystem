/** Proves which places are there, over a tree in memory. */

import { unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { placesIn } from './find-places.js';
import { planWordsOf } from './plan-words.js';
import { ontologyFiles } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { workPlanTurtle } from './test-helpers/turtle-samples.js';

const finder = placesIn(
  new Map([['alpha', '/work/alpha']]),
  treeOf({
    '/work/alpha/src/One.ts': '',
    '/work/alpha/docs/page.md': '# A page',
    '/work/alpha/docs/plan.md': '---\ntype: WorkPlan\n---\n',
    '/work/alpha/docs/deep/plan.ttl': workPlanTurtle(),
    '/work/alpha/terms.ttl': '<a:a> <a:b> "c" .',
  }),
  planWordsOf(unwrap(readOntology(ontologyFiles))),
);

describe('the plans at a place', () => {
  it.each<[string, readonly string[]]>([
    ['alpha/docs/plan.md', ['alpha/docs/plan.md']],
    ['alpha/docs/', ['alpha/docs/plan.md']],
    ['alpha/docs/deep/plan.ttl', ['alpha/docs/deep/plan.ttl']],
    ['alpha/docs/page.md', []],
    ['alpha/terms.ttl', []],
    ['alpha/src/One.ts', []],
    ['alpha/docs/gone.md', []],
    ['beta/docs/plan.md', []],
    ['beta/records/Non-compliant-plans', ['beta/records/Non-compliant-plans']],
    ['alpha/records/non-compliant-plans-2/a.md', []],
  ])('%s are %j', async (place, plans) => {
    expect(await finder.plansAt(place)).toStrictEqual(plans);
  });
});

describe('a place', () => {
  it.each([
    ['alpha/src/One.ts', true],
    ['alpha/src/', true],
    ['alpha/src', false],
    ['alpha/src/One.ts/', false],
    ['alpha/src/one.ts', false],
    ['alpha/src/One.ts/two.ts', false],
    ['alpha/../alpha/src/One.ts', false],
    ['beta/src/One.ts', false],
  ])('%s is there: %s', async (place, isThere) => {
    expect(await finder.isThere(place)).toBe(isThere);
  });
});

/** Proves which places are there, over a tree in memory. */

import path from 'node:path';

import { err, mapErr, ok, unwrap } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { listCheckouts, placesIn } from './find-places.js';
import { planWordsOf } from './plan-words.js';
import { gitOver } from './test-helpers/git.js';
import { ontologyFiles } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';
import { workPlanTurtle } from './test-helpers/turtle-samples.js';
import { PLAN, PLAN_BASE, RDF_TYPE } from './vocabulary.js';

/** A commit that held a file and a folder which are gone. */
const COMMIT = '9ae1c4cf6a0b3d5e7f8091a2b3c4d5e6f7a8b9c0';
const HELD = {
  [`${COMMIT}^{commit}:src/Gone.ts`]: ok('blob\n'),
  [`${COMMIT}^{commit}:old`]: ok('tree\n'),
};

const PLAN_PAGE = '---\ntype: WorkPlan\n---\n';
/** What git lists of the checkout: what is there, a link, and a file that this change takes out. */
const LISTED = {
  '/work/alpha/src/One.ts': '',
  '/work/alpha/src/deep/page.md': '# Another page',
  '/work/alpha/docs/page.md': '# A page',
  '/work/alpha/docs/plan.md': PLAN_PAGE,
  '/work/alpha/docs/deep/plan.ttl': workPlanTurtle(),
  '/work/alpha/docs/deep/deeper/old.md': PLAN_PAGE,
  '/work/alpha/docs-2/plan.md': PLAN_PAGE,
  '/work/alpha/caf\u00E9/deep/plan.md': PLAN_PAGE,
  '/work/alpha/terms.ttl': '<a:a> <a:b> "c" .',
  '/work/alpha/data/plan.nt': `<${PLAN_BASE}a> <${RDF_TYPE}> <${PLAN}WorkPlan> .`,
  '/work/alpha/data/plan.ttl': `@base <${PLAN_BASE}> . <a> a <../planning#WorkPlan> .`,
  '/work/alpha/data/terms.nt': '<a:a> <a:b> "c" .',
  '/work/alpha/data/terms.rdf': '<rdf:RDF/>',
};
const LINK = '/work/alpha/linked/deep/plan.md';
/** A link to a folder, which git lists as a file, and the plan behind it, which git does not list. */
const SHARED = '/work/alpha/shared';
const git = gitOver({
  tops: ['/work/alpha/'],
  files: { ...LISTED, [LINK]: '', [SHARED]: '', '/work/alpha/docs/gone.md': '' },
  says: HELD,
});

const finder = placesIn(
  unwrap(listCheckouts(new Map([['alpha', '/work/alpha']]), git)),
  treeOf(
    {
      ...LISTED,
      '/work/alpha/docs/deep/ignored-by-git.md': PLAN_PAGE,
      [`${SHARED}/deep/plan.md`]: PLAN_PAGE,
    },
    [LINK, SHARED],
  ),
  planWordsOf(unwrap(readOntology(ontologyFiles))),
  git,
);

const IN_DOCS = ['alpha/docs/plan.md', 'alpha/docs/deep/plan.ttl', 'alpha/docs/deep/deeper/old.md'];

describe('the plans at a place', () => {
  it.each<[string, readonly string[]]>([
    ['alpha/docs/plan.md', ['alpha/docs/plan.md']],
    ['alpha/docs/', IN_DOCS],
    ['alpha/docs', IN_DOCS],
    ['alpha/Docs', IN_DOCS],
    ['alpha/Docs/Plan.md', ['alpha/docs/plan.md']],
    ['alpha/shared/', ['alpha/shared']],
    ['alpha/shared', ['alpha/shared']],
    ['alpha/Shared/deep', ['alpha/shared']],
    ['alpha/shared-2/', []],
    ['alpha/docs/deep/deeper/', ['alpha/docs/deep/deeper/old.md']],
    ['alpha/cafe\u0301/', ['alpha/caf\u00E9/deep/plan.md']],
    ['alpha/linked/', ['alpha/linked/deep/plan.md']],
    ['alpha/src/', []],
    ['beta/docs/', []],
    ['alpha/docs/deep/plan.ttl', ['alpha/docs/deep/plan.ttl']],
    ['alpha/docs/page.md', []],
    ['alpha/terms.ttl', []],
    ['alpha/data/', ['alpha/data/plan.nt', 'alpha/data/plan.ttl', 'alpha/data/terms.rdf']],
    ['alpha/data/terms.nt', []],
    ['alpha/src/One.ts', []],
    ['alpha/docs/gone.md', []],
    ['beta/docs/plan.md', []],
    ['beta/records/Non-compliant-plans', ['beta/records/Non-compliant-plans']],
    ['alpha/records/non-compliant-plans-2/a.md', []],
  ])('%s are %j', async (place, plans) => {
    expect(await finder.plansAt(place)).toStrictEqual(plans);
  });
});

describe('the files of a checkout', () => {
  it('are refused where git does not list them, and the refusal names it with `/` on every system', () => {
    const tops = new Map([['alpha', path.join('/work', 'alpha')]]);

    const listed = listCheckouts(tops, () => err(new Error('git fails')));

    expect(mapErr(listed, ({ message }) => message)).toStrictEqual(
      err(
        'git does not list the files of /work/alpha, so a plan could be there and not be seen. Run `git status` there, and mend what it says.',
      ),
    );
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

describe('a place at a commit', () => {
  it.each([
    ['alpha/src/Gone.ts', COMMIT, true],
    ['alpha/old/', COMMIT, true],
    ['alpha/old', COMMIT, false],
    ['alpha/src/Gone.ts/', COMMIT, false],
    ['alpha/src/One.ts', COMMIT, false],
    ['alpha/src/Gone.ts', COMMIT.slice(0, 9), false],
    ['alpha/src/Gone.ts', 'HEAD', false],
    ['beta/src/Gone.ts', COMMIT, false],
  ])('%s at %s was there: %s', (place, commit, wasThere) => {
    expect(finder.wasThere(place, commit)).toBe(wasThere);
  });
});

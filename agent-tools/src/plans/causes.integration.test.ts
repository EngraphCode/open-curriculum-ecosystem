/** Proves that a run that cannot be made keeps the error that was found underneath. */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readCaseSet } from './all-cases.js';
import { askAnswers } from './answer-queries.js';
import { readOntology } from './build-graph.js';
import { checkPlans } from './check-plans.js';
import { provedUnder } from './test-helpers/proved.js';
import { deliveryPlanText, NOW, ontologyFiles, plansOf } from './test-helpers/samples.js';
import { treeOf } from './test-helpers/tree.js';

const CASES = '/repo/.agent/ontologies/planning/cases';
const files = {
  ...provedUnder(CASES),
  [`${CASES}/base/themes.ttl`]: '',
  [`${CASES}/base/alpha/delivery-plan.md`]: deliveryPlanText,
  [`${CASES}/rules/one/case.json`]: '{ "rows": [], "passes": true }',
};

describe('what was thrown underneath is kept', () => {
  it.each([
    ['parts/work.json', 'bad-parts'],
    ['lists/stage-1.json', 'bad-list'],
  ])('when %s is no JSON', async (file, name) => {
    const fileSystem = treeOf({ ...files, [`${CASES}/${file}`]: '{' });

    expect(await readCaseSet({ cwd: '/repo', fileSystem }, undefined)).toMatchObject({
      ok: false,
      error: { name, cause: { cause: { name: 'SyntaxError' } } },
    });
  });

  it('when an answer query cannot be asked', () => {
    const plans = { quads: [], origins: new Map(), words: new Map() };

    expect(askAnswers(plans, new Map([['serves', 'ASK {}']]), NOW)).toMatchObject({
      ok: false,
      error: { name: 'not-a-select', cause: { name: 'not-a-select' } },
    });
  });

  it('when the context is no JSON', async () => {
    const context = { path: 'context.jsonld', text: '{' };
    const ontology = unwrapOrThrow(readOntology({ ...ontologyFiles, context }));

    expect(await checkPlans({ repositories: ['alpha'], plans: plansOf() }, ontology)).toMatchObject(
      {
        ok: false,
        error: { name: 'bad-context', cause: { name: 'SyntaxError' } },
      },
    );
  });
});

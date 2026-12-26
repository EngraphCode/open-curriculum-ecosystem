/** Proves, from source and with both engines, what a check says where the fault is in no plan. */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { checkPlans } from './check-plans.js';
import { NO_LISTS } from './list-facts.js';
import { NO_PLACES, NOW, ontologyFiles, plansOf } from './test-helpers/samples.js';

const ontology = unwrapOrThrow(readOntology(ontologyFiles));

describe('a check of plans', () => {
  it('cannot be made under a repository name that the loader refuses, and names it', async () => {
    const plans = plansOf().map((plan) => ({ ...plan, repository: 'al pha' }));

    const result = await checkPlans(
      { repositories: ['al pha'], plans, records: [], main: [], lists: NO_LISTS },
      ontology,
      NO_PLACES,
      NOW,
    );

    expect(result).toMatchObject({ ok: false, error: { name: 'bad-repository' } });
    expect(!result.ok && result.error.message).toContain('"al pha"');
  });

  it('says how an id is written where one is missing, and what can keep the stamp from it', async () => {
    const plans = [{ repository: 'alpha', path: 'a.md', text: '---\nid: new\n---\n' }];

    const result = await checkPlans(
      { repositories: ['alpha'], plans, records: [], main: [], lists: NO_LISTS },
      ontology,
      NO_PLACES,
      NOW,
    );

    const { faults } = unwrapOrThrow(result);
    expect(faults.find(({ rule }) => rule === 'bad-id')?.message).toMatch(
      /^Line 2: A plan needs an id.*`id: new`.*--stamp.*`at`.*time/u,
    );
  });
});

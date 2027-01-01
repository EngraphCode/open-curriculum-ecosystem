/** Proves, from source and with both engines, what a check says where the fault is in no plan. */

import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology } from './build-graph.js';
import { checkPlans } from './check-plans.js';
import { NO_LISTS } from './list-facts.js';
import {
  DELIVERY_PLAN,
  deliveryPlanText,
  NO_PLACES,
  NOW,
  ontologyFiles,
  plansOf,
  PROOF,
  workPlanText,
} from './test-helpers/samples.js';

const ontology = unwrapOrThrow(readOntology(ontologyFiles));

/** Each error as its rule and its file, of the two sample plans with these texts. */
const errorsOf = async (delivery: string, work: string): Promise<readonly string[]> => {
  const plans = [
    { repository: 'alpha', path: 'delivery-plan.md', text: delivery },
    { repository: 'alpha', path: 'work/work-plan.md', text: work },
  ];
  const result = await checkPlans(
    { repositories: ['alpha'], plans, records: [], main: [], lists: NO_LISTS },
    ontology,
    NO_PLACES,
    NOW,
  );
  return unwrapOrThrow(result).faults.map(({ rule, place }) => `${rule} at ${place}`);
};
const late = workPlanText({ agreedAt: '2026-01-03T09:00:00Z' });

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

  it('says where an id is to be had, where one is missing', async () => {
    const plans = [{ repository: 'alpha', path: 'a.md', text: '---\nid: new\n---\n' }];

    const result = await checkPlans(
      { repositories: ['alpha'], plans, records: [], main: [], lists: NO_LISTS },
      ontology,
      NO_PLACES,
      NOW,
    );

    const { faults } = unwrapOrThrow(result);
    expect(faults.find(({ rule }) => rule === 'bad-id')?.message).toMatch(
      /^Line 2: A plan needs an id.*`pnpm agent-tools:plans --ids 1`/u,
    );
  });

  it('runs the rules over a plan whose parent cannot be read, and does not call its link broken', async () => {
    const delivery = deliveryPlanText.replace('title:', 'strange: a\ntitle:');

    expect(await errorsOf(delivery, late)).toStrictEqual([
      'unknown-key at alpha/delivery-plan.md',
      'agreed-later at alpha/work/work-plan.md',
    ]);
  });

  it('tells a file of goals once that cannot be read today nor on main, and says both', async () => {
    const goals = [{ repository: 'alpha', path: 'goals/2026-01-01.ttl', text: 'a b' }];
    const run = { repositories: ['alpha'], plans: plansOf(), records: [], main: [] };

    const result = await checkPlans(
      { ...run, lists: NO_LISTS, goals, goalsOnMain: goals },
      ontology,
      NO_PLACES,
      NOW,
    );

    const { faults } = unwrapOrThrow(result);
    expect(faults).toMatchObject([{ rule: 'bad-goals', place: 'alpha/goals/2026-01-01.ttl' }]);
    expect(faults[0]?.message).toMatch(/^The file is not Turtle\. .*The main branch has it so: /u);
  });

  it('runs the rules also over a plan that has a broken link', async () => {
    const work = late.replace(`serves: ${DELIVERY_PLAN}`, `serves: ${PROOF.replace('4', '9')}`);

    expect(await errorsOf(deliveryPlanText, work)).toStrictEqual([
      'links-nowhere at alpha/work/work-plan.md',
      'agreed-later at alpha/work/work-plan.md',
    ]);
  });
});

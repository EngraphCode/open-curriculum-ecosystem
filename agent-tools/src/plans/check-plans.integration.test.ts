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

/** Each error as its rule and its file, and what is not certain, of the two sample plans with these texts. */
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
  const { faults, notCertain = [] } = unwrapOrThrow(result);
  return [
    ...faults.map(({ rule, place }) => `${rule} at ${place}`),
    ...notCertain.map(({ rule, place }) => `not certain: ${rule} at ${place}`),
  ];
};
const late = workPlanText({ agreedAt: '2026-01-03T09:00:00Z' });

/** What is found in the work plan, where the delivery plan is left out with this as its text. */
const besideUnread = async (text: string | undefined, work: string) => {
  const error = { name: 'bad-turtle', message: 'It is not Turtle.' };
  const unread = [
    {
      repository: 'alpha',
      path: 'delivery-plan.ttl',
      idBefore: DELIVERY_PLAN,
      error,
      ...(text !== undefined && { text }),
    },
  ];
  const plans = [{ repository: 'alpha', path: 'work/work-plan.md', text: work }];
  const result = await checkPlans(
    { repositories: ['alpha'], plans, records: [], main: [], lists: NO_LISTS, unread },
    ontology,
    NO_PLACES,
    NOW,
  );
  const { faults, notCertain = [], linkedWithUnread } = unwrapOrThrow(result);
  return {
    rules: faults.map(({ rule }) => rule),
    notCertain: notCertain.map(({ rule }) => rule),
    linkedWithUnread,
  };
};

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
      'not certain: agreed-later at alpha/work/work-plan.md',
    ]);
  });

  it('tells a broken link also while a file is left out, and not one that leads to that file', async () => {
    const text = `:${DELIVERY_PLAN} a p:DeliveryPlan ; .`;
    const broken = late.replace(`serves: ${DELIVERY_PLAN}`, `serves: ${PROOF.replace('4', '9')}`);

    expect(await besideUnread(text, late)).toMatchObject({
      rules: ['bad-turtle'],
      notCertain: ['agreed-later'],
    });
    expect(await besideUnread(text, broken)).toMatchObject({
      rules: ['bad-turtle', 'links-nowhere', 'agreed-later'],
      notCertain: [],
    });
  });

  it.each([
    ['it leads to that file', `:${DELIVERY_PLAN} a p:DeliveryPlan ; .`],
    ['that file leads to a part of it', `p:waitsFor :${PROOF} .`],
  ])('names a plan that is linked with a file that is left out, where %s', async (_, text) => {
    expect((await besideUnread(text, late)).linkedWithUnread).toStrictEqual([
      {
        place: 'alpha/work/work-plan.md',
        title: 'Write the terms',
        unread: [{ place: 'alpha/delivery-plan.ttl' }],
      },
    ]);
  });

  it('names no plan that has no link with a file that is left out', async () => {
    const alone = late.replace(`serves: ${DELIVERY_PLAN}\n`, '');

    expect((await besideUnread('It is empty.', alone)).linkedWithUnread).toStrictEqual([]);
  });

  it('tells a file of goals once that cannot be read today nor on main, and says both', async () => {
    const goals = [{ repository: 'alpha', path: 'goals/2026-01-01.ttl', text: 'a b' }];
    const run = { repositories: ['alpha'], plans: plansOf(), records: [], main: [] };

    const result = await checkPlans(
      {
        ...run,
        lists: NO_LISTS,
        goals,
        goalsOnMain: goals.map((file) => ({ ...file, stood: 'where-left' })),
      },
      ontology,
      NO_PLACES,
      NOW,
    );

    const { faults } = unwrapOrThrow(result);
    expect(faults).toMatchObject([{ rule: 'bad-goals', place: 'alpha/goals/2026-01-01.ttl' }]);
    expect(faults[0]?.message).toMatch(
      /^The file is not Turtle\. .*Main, where this checkout left it, has this file so that it cannot be read.* There: /u,
    );
  });

  it('runs the rules also over a plan that has a broken link', async () => {
    const work = late.replace(`serves: ${DELIVERY_PLAN}`, `serves: ${PROOF.replace('4', '9')}`);

    expect(await errorsOf(deliveryPlanText, work)).toStrictEqual([
      'links-nowhere at alpha/work/work-plan.md',
      'agreed-later at alpha/work/work-plan.md',
    ]);
  });
});

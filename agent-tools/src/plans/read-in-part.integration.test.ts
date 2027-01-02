/** Proves, from source and with both engines, that a file with a fault is read as far as it goes, and what is told of it. */

import { literal, namedNode, quad } from '@oaknational/graph-core/data-factory';
import { unwrapOrThrow } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { readOntology, type RunSet } from './build-graph.js';
import { checkPlans, type PlanFault } from './check-plans.js';
import { inOrder } from './in-order.js';
import { NO_LISTS } from './list-facts.js';
import { DELIVERY_PLAN, NO_PLACES, NOW, ontologyFiles, WORK_PLAN } from './test-helpers/samples.js';
import { PLAN, PLAN_BASE } from './vocabulary.js';

const VISION = '01900000-0000-7000-8000-0000000000f1';
const SERVES_VISION = `serves: ${VISION}\n`;

/** A plan with a title and a summary, and these fields beside them. */
const planText = (id: string, type: string, fields = ''): string =>
  `---\nid: ${id}\ntype: ${type}\ntitle: ${type} ${id.slice(-2)}\n${fields}---\n\n# ${type} ${id.slice(-2)}\n\nIt is a plan.\n`;

const inAlpha = (path: string, text: string) => ({ repository: 'alpha', path, text });

const vision = inAlpha('vision.md', planText(VISION, 'DeliveryPlan'));
/** The plan between the two others, with more fields. */
const initiative = (fields: string, path = 'initiative.md') =>
  inAlpha(path, planText(DELIVERY_PLAN, 'DeliveryPlan', fields));
const below = inAlpha('work.md', planText(WORK_PLAN, 'WorkPlan', `serves: ${DELIVERY_PLAN}\n`));

/** The same file with an entry, which has the same address in each file that is given it. */
const withEntry = <T>(file: T) => ({
  ...file,
  setAside: [
    quad(namedNode(`${PLAN_BASE}entry`), namedNode(`${PLAN}text`), literal('It is an entry.')),
  ],
});

const query = (name: string, severity: string, body: string) => ({
  path: `${name}.rq`,
  text: `PREFIX plan: <${PLAN}> PREFIX sh: <http://www.w3.org/ns/shacl#>
SELECT ?subject (sh:${severity} AS ?severity) ("found" AS ?message) WHERE { ?subject plan:title ?title . ${body} }`,
});

/** As the rule of the ontology: each plan has a way up to the vision. */
const PATH_TO_VISION = query(
  'path-to-vision',
  'Violation',
  `FILTER(?subject != <${PLAN_BASE}${VISION}>) FILTER NOT EXISTS { ?subject plan:serves+ <${PLAN_BASE}${VISION}> }`,
);

const namesOf = (found: readonly PlanFault[]): readonly string[] =>
  found.map(({ rule, place }) => `${rule} at ${place}`).toSorted(inOrder);

/** What is told of a run, each error and each review by its rule and its file, in the order of the names. */
async function toldOf(run: Partial<RunSet>, ruleQueries = [PATH_TO_VISION]) {
  const ontology = unwrapOrThrow(readOntology({ ...ontologyFiles, ruleQueries }));
  const set = { repositories: ['alpha'], plans: [], records: [], main: [], lists: NO_LISTS };
  const found = unwrapOrThrow(await checkPlans({ ...set, ...run }, ontology, NO_PLACES, NOW));
  const { faults, toReview, readInPart = [], linkedWithUnread = [] } = found;
  return {
    faults: namesOf(faults),
    toReview: namesOf(toReview),
    readInPart: readInPart.map(({ place }) => place),
    linked: linkedWithUnread.map(({ place }) => place),
  };
}

describe('a file that has a fault', () => {
  it('with one field that is not known, is read for all its others, so that no plan below it is told that it has no path to the vision', async () => {
    const plans = [vision, initiative(`${SERVES_VISION}priority: 1\n`), below];

    expect(await toldOf({ plans })).toStrictEqual({
      faults: ['unknown-key at alpha/initiative.md'],
      toReview: [],
      readInPart: ['alpha/initiative.md'],
      linked: ['alpha/vision.md', 'alpha/work.md'],
    });
  });

  it('is told nothing that the rules find in it, neither as an error nor for a review', async () => {
    const plans = [vision, initiative(`${SERVES_VISION}priority: 1\n`), below];
    const each = [query('each', 'Violation', ''), query('each-to-review', 'Warning', '')];

    expect(await toldOf({ plans }, each)).toMatchObject({
      faults: [
        'each at alpha/vision.md',
        'each at alpha/work.md',
        'unknown-key at alpha/initiative.md',
      ],
      toReview: ['each-to-review at alpha/vision.md', 'each-to-review at alpha/work.md'],
    });
  });

  it.each([
    ['is read where it is Markdown', 'initiative.md', [], ['alpha/initiative.md']],
    [
      'stays out where it is Turtle with no page',
      'initiative.ttl',
      ['path-to-vision at alpha/work.md'],
      [],
    ],
  ])('and is known from the start not to be a plan, %s', async (_, path, more, readInPart) => {
    const error = { name: 'no-plan', message: 'It is no plan as it stands.' };
    const unread = [{ ...initiative(SERVES_VISION, path), error }];

    expect(await toldOf({ plans: [vision, below], unread })).toMatchObject({
      faults: [`no-plan at alpha/${path}`, ...more],
      readInPart,
    });
  });

  it.each([
    ['has that fault alone', ''],
    ['has another fault too', 'priority: 1\n'],
  ])('stays out whole where its id is that of another file, and it %s', async (_, more) => {
    const plans = [vision, initiative(`${SERVES_VISION}${more}`), initiative('', 'copy.md'), below];
    const { faults, readInPart } = await toldOf({ plans });

    expect(faults).toContain('path-to-vision at alpha/work.md');
    expect(readInPart).toStrictEqual([]);
  });

  const error = { name: 'no-plan', message: 'It is no plan as it stands.' };
  const withPriority = initiative(`${SERVES_VISION}priority: 1\n`);

  it.each<[string, Partial<RunSet>]>([
    [
      'the id of a plan that can be read',
      {
        plans: [vision, initiative('', 'copy.md'), below],
        unread: [{ ...initiative(SERVES_VISION), error }],
      },
    ],
    [
      'the id of a file of which nothing can be read',
      {
        plans: [vision, withPriority, below],
        unread: [{ repository: 'alpha', path: 'copy.ttl', idBefore: DELIVERY_PLAN, error }],
      },
    ],
    ['an entry of another plan', { plans: [withEntry(vision), withEntry(withPriority), below] }],
  ])('stays out whole where it gives %s', async (_, run) => {
    const { faults, readInPart } = await toldOf(run);

    expect(faults).toContain('path-to-vision at alpha/work.md');
    expect(readInPart).toStrictEqual([]);
  });
});

/**
 * Made-up plans, goals and starts for the tests of the goal gate.
 *
 * @packageDocumentation
 */

/** The whole path of the delivery plan in hand. */
export const DELIVERY_PATH = '/project/office/ledger/plans/delivery-plans/bake-1.ttl';

/** The whole path of the folder of its work plans. */
export const WORK_FOLDER = '/project/office/ledger/plans/work-plans';

const PREFIXES = `@prefix : <https://example.org/oce/planning/> .
@prefix p: <https://example.org/oce/planning#> .
`;

/** A plan of a level, with the plans that it names. */
export function plan(level: string, id: string, ...names: readonly string[]): string {
  const links = names.map((name, index) => `:${id}-link-${String(index)} p:toPlan :${name} .\n`);
  return `${PREFIXES}:${id} a p:${level} .\n${links.join('')}`;
}

/** The id of the session that leads, and of another one. */
export const LEAD = 'aaaaaa11-0000-4000-8000-000000000000';
export const OTHER = 'bbbbbb22-0000-4000-8000-000000000000';

/** The text of the goal in hand, which the session that leads works towards. */
export const GOAL_TEXT = JSON.stringify({
  goal: 4,
  says: 'The bread is good.',
  plan: DELIVERY_PATH,
  session: 'aaaaaa',
  words: 'Bake now.',
  at: '2000-01-01T08:00:00Z',
});

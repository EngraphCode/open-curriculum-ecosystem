/**
 * A made-up goal and sessions for the tests of the goal in view.
 *
 * @packageDocumentation
 */

/** The whole path of the delivery plan in hand. */
export const DELIVERY_PATH = '/project/office/ledger/plans/delivery-plans/bake-1.ttl';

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

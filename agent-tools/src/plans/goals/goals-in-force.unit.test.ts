/** Proves how the goals in force are printed. */

import { describe, expect, it } from 'vitest';

import { printGoalsInForce, type GoalInForce } from './goals-in-force.js';

const statement = (changes: Partial<GoalInForce>): GoalInForce => ({
  file: 'alpha/goals/2027-01-05.ttl',
  since: '2027-01-05T10:00:00Z',
  goal: 'one',
  place: '1',
  text: 'Tools are found.',
  isEnded: false,
  ...changes,
});

describe('the goals in force', () => {
  it('are printed each on one line, with all their statements and what has ended', () => {
    expect(
      printGoalsInForce([
        statement({}),
        statement({ text: 'Nobody asks.' }),
        statement({ goal: 'two', place: '2', text: 'Every tool comes back.', isEnded: true }),
      ]),
    ).toStrictEqual([
      'Goals in force since 2027-01-05T10:00:00Z, in alpha/goals/2027-01-05.ttl (2)',
      '- 1. Tools are found. Nobody asks.',
      '- 2. Every tool comes back. (accepted as complete)',
    ]);
  });

  it('are not spoken of where no set is in force', () => {
    expect(printGoalsInForce([])).toStrictEqual([]);
  });
});

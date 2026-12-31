import { describe, expect, it } from 'vitest';

import { readGoalArguments } from './arguments.js';

const GOAL = [
  '--goal',
  '4',
  '--plan',
  '/p.ttl',
  '--words',
  'Bake.',
  '--at',
  '2000-01-01T08:00:00Z',
];

describe('what goal set is typed with', () => {
  it('reads goal set', () => {
    expect(readGoalArguments(GOAL)).toEqual({
      ok: true,
      value: { goal: 4, plan: '/p.ttl', words: 'Bake.', at: '2000-01-01T08:00:00Z' },
    });
  });

  it.each([
    ['a goal that is no number', ['--goal', 'four', ...GOAL.slice(2)]],
    ['a missing entry', GOAL.slice(0, 6)],
    ['empty words', [...GOAL, '--words', ' ']],
    ['an entry that it does not know', [...GOAL, '--force', 'yes']],
  ])('refuses goal set with %s', (_case, args) => {
    expect(readGoalArguments(args).ok).toBe(false);
  });
});

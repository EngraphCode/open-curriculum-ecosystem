import { describe, expect, it } from 'vitest';

import { readAnswerArguments, readGoalArguments } from './arguments.js';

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

describe('what the commands are typed with', () => {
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

  it('reads each of the three answers', () => {
    expect(readAnswerArguments(['--piece', '3', '--asked', 'May it go on?'])).toEqual({
      ok: true,
      value: { piece: 3, kind: 'asked', words: 'May it go on?' },
    });
  });

  it.each([
    ['no answer', ['--piece', '3']],
    ['two answers', ['--piece', '3', '--stopped', 'It.', '--wrong', 'It.']],
    ['an answer with no words', ['--piece', '3', '--stopped', '']],
    ['no piece', ['--stopped', 'It.']],
    ['the answer that it was ordered', ['--piece', '3', '--ordered', 'They said so.']],
  ])('refuses %s', (_case, args) => {
    expect(readAnswerArguments(args).ok).toBe(false);
  });
});

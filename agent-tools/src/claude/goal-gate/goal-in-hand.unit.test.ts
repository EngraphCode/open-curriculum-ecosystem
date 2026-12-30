import { describe, expect, it } from 'vitest';

import { parseGoal, sentenceOf } from './goal-in-hand.js';
import { GOAL_TEXT } from './test-helpers.js';

const GOALS = [
  '# Goals',
  '4. A line outside the block.',
  '```text',
  '1. **The oven is hot.** All day.',
  '   *Met when:* it is.',
  '4. **The bread is good.** People ask for more.',
  '```',
  '9. Another line outside.',
].join('\n');

describe('the goal in hand', () => {
  it('has the sentence of its number in the fenced block of the goals file', () => {
    expect(sentenceOf(GOALS, 4)).toBe('The bread is good. People ask for more.');
  });

  it('has none where the block does not hold that number', () => {
    expect(sentenceOf(GOALS, 9)).toBeUndefined();
    expect(sentenceOf(GOALS, 2)).toBeUndefined();
  });

  it('is told apart from no goal and from a file that cannot be read', () => {
    expect(parseGoal(GOAL_TEXT)).toMatchObject({ ok: true, value: { goal: 4, session: 'aaaaaa' } });
    expect(parseGoal(undefined)).toEqual({ ok: true, value: undefined });
    expect(parseGoal('{"goal":4}').ok).toBe(false);
  });
});

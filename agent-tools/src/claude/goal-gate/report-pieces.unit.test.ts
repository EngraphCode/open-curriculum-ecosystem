import { describe, expect, it } from 'vitest';

import { driftIn } from './report-pieces.js';

const SEEN = 'Seen in someone/tools, branch feat/oven, 1111.';

describe('the drift that a report names', () => {
  it.each([
    ['a piece that serves nothing', `- The oven: none. ${SEEN}`, 'none'],
    ['more words after the mark', `- The oven: none; goal 4, on bread, was met. ${SEEN}`, 'none'],
    ['a piece of another goal', `- The oven: goal 2. ${SEEN}`, 'goal 2'],
    ['a goal of two digits', `- The oven: goal 40. ${SEEN}`, 'goal 40'],
    [
      'a piece that cannot be told',
      `- The oven: cannot be told: whether goal 4 needs it. A note says so. ${SEEN}`,
      'cannot be told',
    ],
  ])('takes %s', (_case, line, serves) => {
    expect(driftIn(line, 4)).toEqual([
      { what: 'The oven', serves, seenIn: 'someone/tools, branch feat/oven, 1111' },
    ]);
  });

  it('passes over a piece of the goal in hand, and the lines that are no piece', () => {
    const report = `Alignment check, now.\nVerdict: aligned\n- Bread: goal 4. ${SEEN}\nNot looked at: nothing\n`;
    expect(driftIn(report, 4)).toEqual([]);
  });

  it.each([
    'the Lead sees drift sooner than goal 2 asks',
    'the Lead sees drift, of which there was none',
    'the Lead sees what serves another: goal 2, or none',
    'the Lead sees what is left: none',
  ])('reads a piece of the goal in hand as that, whatever its reason names: %s', (reason) => {
    expect(driftIn(`- The oven: goal 4, since ${reason}. ${SEEN}`, 4)).toEqual([]);
    expect(driftIn(`- The oven: goal 2, since ${reason}. ${SEEN}`, 4)).toMatchObject([
      { what: 'The oven', serves: 'goal 2' },
    ]);
  });

  it('keeps a colon in the description', () => {
    expect(driftIn(`- The oven: its door: none. ${SEEN}`, 4)).toMatchObject([
      { what: 'The oven: its door', serves: 'none' },
    ]);
  });

  it('does not take words of the description for what the piece serves', () => {
    expect(driftIn(`- The count: none left: goal 4. ${SEEN}`, 4)).toEqual([]);
    expect(driftIn(`- Pages: goal 4 plans: none. ${SEEN}`, 4)).toMatchObject([{ serves: 'none' }]);
  });

  it('takes a piece that can be read in two ways, or in none, for drift', () => {
    expect(driftIn(`- Pages: goal 4: none. ${SEEN}`, 4)).toMatchObject([{ serves: 'none' }]);
    expect(driftIn(`- Pages, for goals 1 and 4. ${SEEN}`, 4)).toMatchObject([
      { what: 'Pages, for goals 1 and 4', serves: 'cannot be told' },
    ]);
  });

  it.each([
    `* The oven: none. ${SEEN}`,
    `  - The oven: none. ${SEEN}`,
    `1. The oven: none. ${SEEN}`,
  ])('takes a piece in another mark of a list: %s', (line) => {
    expect(driftIn(line, 4)).toMatchObject([{ what: 'The oven', serves: 'none' }]);
  });

  it.each(['drifting', '**off course**'])(
    'takes the verdict "%s" itself for drift where no piece shows it',
    (verdict) => {
      const report = `Verdict: ${verdict}\nThe oven is mended, for no goal.`;
      expect(driftIn(report, 4)).toMatchObject([{ serves: 'cannot be told' }]);
    },
  );

  it('takes no verdict for drift where a piece shows it, or where nothing moved', () => {
    expect(driftIn(`Verdict: drifting\n- The oven: none. ${SEEN}`, 4)).toHaveLength(1);
    expect(driftIn('Verdict: none, since nothing moved', 4)).toEqual([]);
  });

  it('takes any goal for aligned while none is in hand', () => {
    const report = `- Bread: goal 2. ${SEEN}\n- The oven: none. ${SEEN}`;
    expect(driftIn(report, undefined).map(({ what }) => what)).toEqual(['The oven']);
  });
});

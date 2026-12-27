import { describe, expect, it } from 'vitest';

import { againstItems, choosePairs, notScored, withoutVerdict } from './accounting.js';

type Run = Parameters<typeof choosePairs>[0];

const all: Run = { sections: 2, kinds: [], only: [], part: 1, parts: 1 };
const namesOf = (run: Partial<Run>): readonly string[] =>
  choosePairs({ ...all, ...run }).map(({ name }) => name);

describe('choosePairs', () => {
  it('shares every pair out over the parts, each to one part', () => {
    const parts = [1, 2, 3].flatMap((part) => namesOf({ part, parts: 3 }));
    expect(parts).toHaveLength(16);
    expect(new Set(parts)).toStrictEqual(new Set(namesOf({})));
  });

  it.each([
    ['a kind that there is not', { kinds: ['duties'] }, 'duties'],
    ['a pair that there is not', { only: ['s003 duty'] }, 's003 duty'],
    ['a part past the last', { part: 3, parts: 2 }, 'part'],
  ])('refuses %s', (_, run, named) => {
    expect(() => namesOf(run)).toThrow(named);
  });
});

describe('what an agent left out', () => {
  it('names the gaps with no verdict, those of a lost judge too', () => {
    expect(withoutVerdict(3, [{ verdicts: [{ n: 2 }] }, null])).toStrictEqual([1, 3]);
  });

  it('names the texts with no score', () => {
    expect(notScored(['a b', 'c'], [{ scores: [{ text: 'a' }] }, null])).toStrictEqual(['b', 'c']);
  });

  it('names the items that nobody holds, and those that are not in the list', () => {
    const held = [{ item: 'C01' }, { item: 'C1' }, { item: 'C1' }];
    expect(againstItems(['C01', 'C02'], held)).toStrictEqual({
      not_held: ['C02'],
      unknown_items: ['C1'],
    });
  });

  it('does not say that everything is held where the run named no items', () => {
    expect(againstItems([], [{ item: 'C01' }]).not_held).toBeNull();
  });
});

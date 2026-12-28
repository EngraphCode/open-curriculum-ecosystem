import { describe, expect, it } from 'vitest';

import { USUAL_BRIEFS } from '../briefs.js';
import { againstItems, chooseScans, notScored, withoutVerdict } from './accounting.js';

type Run = Parameters<typeof chooseScans>[0];

const all: Run = { brief: 'one-kind', sections: 2, kinds: [], only: [], part: 1, parts: 1 };
const namesOf = (run: Partial<Run>): readonly string[] =>
  chooseScans({ ...all, ...run }).flatMap(({ pairs }) => pairs);
const byName = (a: string, b: string): number => a.localeCompare(b);

describe('chooseScans', () => {
  it('shares every pair out over the parts, each to one part', () => {
    const parts = [1, 2, 3].flatMap((part) => namesOf({ part, parts: 3 }));
    expect(parts.toSorted(byName)).toStrictEqual(namesOf({}).toSorted(byName));
  });

  it.each([
    ['a kind that there is not', { kinds: ['duties'] }, 'duties'],
    ['a pair that there is not', { only: ['s003 duty'] }, 's003 duty'],
    ['a part past the last', { part: 3, parts: 2 }, 'part'],
  ])('refuses %s', (_, run, named) => {
    expect(() => namesOf(run)).toThrow(named);
  });
});

const scansOf = (run: Partial<Run>) =>
  chooseScans({ ...all, brief: 'all-kinds', ...run }).map(({ section, briefs }) => [
    section,
    briefs.map(({ kind }) => kind),
  ]);

describe('chooseScans with all kinds in one brief', () => {
  it('gives each section to one scanner, with every brief', () => {
    expect(scansOf({}).map(([section]) => section)).toStrictEqual(['s001', 's002']);
    expect(namesOf({ brief: 'all-kinds' })).toStrictEqual(namesOf({}));
  });

  it('keeps a section whole where the scan is shared out over parts', () => {
    expect(scansOf({ part: 2, parts: 2, kinds: ['duty', 'harm'] })).toStrictEqual([
      ['s002', ['duty', 'harm']],
    ]);
  });

  it('looks for the usual kinds where none is named, and for any other only where it is named', () => {
    expect(namesOf({ sections: 1 })).toStrictEqual(USUAL_BRIEFS.map(({ kind }) => `s001 ${kind}`));
    expect(scansOf({ sections: 1, kinds: ['question', 'wish'] })).toStrictEqual([
      ['s001', ['question', 'wish']],
    ]);
    expect(scansOf({ only: ['s002 question'] })).toStrictEqual([['s002', ['question']]]);
  });

  it('runs again only the kinds that the join named', () => {
    expect(scansOf({ only: ['s002 harm', 's002 fact'] })).toStrictEqual([
      ['s002', ['harm', 'fact']],
    ]);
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

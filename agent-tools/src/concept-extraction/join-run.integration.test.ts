import { describe, expect, it } from 'vitest';

import { USUAL_BRIEFS } from './briefs.js';
import { joinRun } from './join-run.js';
import { readJournals } from './journals.js';

const text = [
  'Sweep the floor each night.',
  'The baker asks: do we need the old oven?',
  'The baker would like a bigger table.',
].join('\n');

const whole = [{ first: 1, last: 3 }];
const run = {
  texts: [{ name: 'bakery', text }],
  sections: [
    { id: 's001', text: 'bakery', set: 1 as const, ranges: whole, body: text },
    { id: 's002', text: 'bakery', set: 2 as const, ranges: whole, body: text },
  ],
};

const found = (quote: string) => ({
  finding: quote,
  limit: 'none stated',
  lead_in: 'none',
  quotes: [quote],
});

/** A journal with one line for each section: what its scanner found, under the name of each kind. */
const journal = (
  sections: readonly string[],
  lists: Readonly<Record<string, unknown>>,
  firstWords = 'Sweep the floor each night.',
): string =>
  sections
    .map((section) => {
      const result = { section, first_words: firstWords, ...lists };
      return JSON.stringify({ type: 'result', result });
    })
    .join('\n');

const both = ['s001', 's002'];
const allButDuty = Object.fromEntries(
  USUAL_BRIEFS.filter(({ kind }) => kind !== 'duty').map(({ kind }) => [kind, []]),
);
const usualKinds = { ...allButDuty, duty: [found('Sweep the floor each night.')] };
const twoKinds = {
  question: [found('do we need the old oven?')],
  wish: [found('The baker would like a bigger table.')],
};

const joinOf = (...journals: readonly string[]) =>
  joinRun({ ...run, results: readJournals(journals).results });

describe('joinRun', () => {
  it('takes the journals of the usual kinds and of questions and wishes over the same sections', () => {
    const { named, coverage } = joinOf(journal(both, usualKinds), journal(both, twoKinds));
    expect(named.map(({ id, seenBy }) => [id, seenBy])).toStrictEqual([
      ['D0001', both],
      ['Q0001', both],
      ['W0001', both],
    ]);
    expect(coverage).toMatchObject({
      notScanned: [],
      notLookedFor: [],
      notOfThisRun: [],
      scannedAgain: 0,
    });
  });

  it('says that nobody looked for questions or wishes, and names no section for it', () => {
    const { named, coverage } = joinOf(journal(both, usualKinds));
    expect(named.map(({ id }) => id)).toStrictEqual(['D0001']);
    expect(coverage).toMatchObject({
      notScanned: [],
      notLookedFor: ['question', 'wish'],
      notOfThisRun: [],
    });
  });

  it('says which of the two kinds no scan came back for', () => {
    const { coverage } = joinOf(journal(both, usualKinds), journal(both, { wish: [] }));
    expect(coverage).toMatchObject({ notScanned: [], notLookedFor: ['question'] });
  });

  it('names each section that a look for questions and wishes failed to open', () => {
    const unopened = journal(both, { question: [], wish: [] }, 'not read');
    const pairs = ['s001 question', 's001 wish', 's002 question', 's002 wish'];
    const { coverage } = joinOf(journal(both, usualKinds), unopened);
    expect(coverage).toMatchObject({ notScanned: pairs, notOpened: pairs, notLookedFor: [] });
  });

  it('expects no question or wish for a scan of a section that the run does not have', () => {
    const { coverage } = joinOf(journal(both, usualKinds), journal(['s009'], twoKinds));
    expect(coverage).toMatchObject({
      notScanned: [],
      notLookedFor: ['question', 'wish'],
      notOfThisRun: ['s009 question', 's009 wish'],
    });
  });

  it('names the section in which a kind was not looked for, where a scan of another section did', () => {
    const { coverage } = joinOf(journal(both, usualKinds), journal(['s001'], twoKinds));
    expect(coverage).toMatchObject({
      notScanned: ['s002 question', 's002 wish'],
      notLookedFor: [],
    });
  });

  it('names a usual kind that no scan looked for', () => {
    expect(joinOf(journal(both, allButDuty)).coverage).toMatchObject({
      notScanned: ['s001 duty', 's002 duty'],
      notLookedFor: ['duty', 'question', 'wish'],
    });
  });

  it('numbers the findings of a kind through all the texts, and names what may match by id', () => {
    const shop = { id: 's003', text: 'shop', set: 1 as const, ranges: whole, body: text };
    const two = [found('Sweep the floor each night.'), found('Sweep the floor')];
    const { results } = readJournals([
      journal(['s001'], { duty: [found('Sweep the floor each night.')] }),
      journal(['s003'], { duty: two }),
    ]);
    const { named } = joinRun({
      texts: [...run.texts, { name: 'shop', text }],
      sections: [...run.sections, shop],
      results,
    });
    expect(named.map((one) => [one.id, one.text, one.mayMatch])).toStrictEqual([
      ['D0001', 'bakery', []],
      ['D0002', 'shop', ['D0003']],
      ['D0003', 'shop', ['D0002']],
    ]);
  });
});

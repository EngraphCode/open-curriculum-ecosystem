import { describe, expect, it } from 'vitest';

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
const journal = (sections: readonly string[], lists: Readonly<Record<string, unknown>>): string =>
  sections
    .map((section) => {
      const result = { section, first_words: 'Sweep the floor each night.', ...lists };
      return JSON.stringify({ type: 'result', result });
    })
    .join('\n');

const both = ['s001', 's002'];
const allButDuty = {
  moment: [],
  harm: [],
  decision: [],
  fact: [],
  idea: [],
  procedure: [],
  exclusion: [],
};
const eightKinds = { duty: [found('Sweep the floor each night.')], ...allButDuty };
const twoKinds = {
  question: [found('do we need the old oven?')],
  wish: [found('The baker would like a bigger table.')],
};

const joinOf = (...journals: readonly string[]) =>
  joinRun({ ...run, results: readJournals(journals).results });

describe('joinRun', () => {
  it('takes the journals of the usual kinds and of questions and wishes over the same sections', () => {
    const { named, scans, coverage } = joinOf(journal(both, eightKinds), journal(both, twoKinds));
    expect(named.map(({ id, seenBy }) => [id, seenBy])).toStrictEqual([
      ['D0001', both],
      ['Q0001', both],
      ['W0001', both],
    ]);
    expect(scans).toBe(20);
    expect(coverage).toMatchObject({ notScanned: [], notOfThisRun: [], scannedAgain: 0 });
  });

  it('misses no question or wish where no scan looked for one', () => {
    const { named, coverage } = joinOf(journal(both, eightKinds));
    expect(named.map(({ id }) => id)).toStrictEqual(['D0001']);
    expect(coverage).toMatchObject({ notScanned: [], notOfThisRun: [] });
  });

  it('names the section in which a kind was not looked for, where a scan of another section did', () => {
    const { coverage } = joinOf(journal(both, eightKinds), journal(['s001'], twoKinds));
    expect(coverage.notScanned).toStrictEqual(['s002 question', 's002 wish']);
  });

  it('names a usual kind that no scan looked for', () => {
    expect(joinOf(journal(both, allButDuty)).coverage.notScanned).toStrictEqual([
      's001 duty',
      's002 duty',
    ]);
  });
});

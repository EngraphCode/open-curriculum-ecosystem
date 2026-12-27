import { describe, expect, it } from 'vitest';

import { joinFindings } from './join-findings.js';
import { comparedIn, findingsInSections, findingsOf, readJournals, scansIn } from './journals.js';

const scan = (section: string): string =>
  JSON.stringify({
    type: 'result',
    result: { section, kind: 'duty', first_words: 'Sweep.', findings: [] },
  });

describe('readJournals', () => {
  it('skips a line that was cut off, counts it, and keeps the others', () => {
    const { results, brokenLines } = readJournals([
      `${scan('s001')}\n${scan('s002').slice(0, 30)}`,
    ]);
    expect(brokenLines).toBe(1);
    expect(scansIn(results).map(({ section }) => section)).toStrictEqual(['s001']);
  });
});

describe('scansIn', () => {
  it('takes one scanner with all kinds for one scan of each kind', () => {
    const swept = { finding: 'Sweep.', limit: 'none stated', lead_in: 'none', quotes: ['Sweep.'] };
    const whole = {
      type: 'result',
      result: {
        section: 's001',
        first_words: 'Sweep. Then',
        duty: [{ ...swept, applies_when: 'always' }],
        harm: [],
      },
    };
    const scans = scansIn([whole, JSON.parse(scan('s002'))]);
    expect(scans.map(({ section, kind }) => `${section} ${kind}`)).toStrictEqual([
      's001 duty',
      's001 harm',
      's002 duty',
    ]);
    expect(scans.flatMap((each) => findingsOf(each, 1))).toMatchObject([
      { section: 's001', kind: 'duty', finding: 'Sweep.', appliesWhen: 'always' },
    ]);
    expect(scans[1]?.first_words).toBe('Sweep. Then');
  });
});

describe('findingsInSections', () => {
  it('keeps the two scans of a section apart, so that the join folds what both found', () => {
    const swept = { finding: 'Sweep.', limit: 'none stated', lead_in: 'none', quotes: ['Sweep.'] };
    const one = { section: 's001', kind: 'duty', first_words: 'Sweep.', findings: [swept] };
    const elsewhere = { ...one, section: 's002' };

    const findings = findingsInSections([one, elsewhere, one], new Set(['s001']));
    const joined = joinFindings({
      text: 'Sweep.\n',
      sections: [{ id: 's001', set: 1, ranges: [{ first: 1, last: 1 }] }],
      findings,
    });

    expect(joined).toHaveLength(1);
    expect(joined[0]?.alsoSaid).toHaveLength(1);
  });
});

describe('comparedIn', () => {
  const run = { ids: ['D0001'], files: ['r001', 'r002'] };

  it('names each id that no finding has, and each file that no comparer came back from', () => {
    const compared = {
      type: 'result',
      result: {
        join: 'aaaa',
        files: 'r001',
        held: [{ ids: ['D0001', 'D0008'] }],
        lacking: [{ ids: ['D0009', 'D0008'] }],
      },
    };
    expect(comparedIn([compared], run)).toMatchObject({
      unknown: ['D0008', 'D0009'],
      notCompared: ['r002'],
    });
  });

  it('names a file whose comparer answered with nothing', () => {
    const empty = {
      type: 'result',
      result: { join: 'aaaa', files: 'r002', held: [], lacking: [] },
    };
    expect(comparedIn([empty], run)).toMatchObject({
      notCompared: ['r001'],
      nothingNamedIn: ['r002'],
    });
  });

  it('takes a journal with no comparison in it for no comparison', () => {
    expect(comparedIn([{ type: 'started' }], run).notCompared).toStrictEqual(['r001', 'r002']);
  });
});

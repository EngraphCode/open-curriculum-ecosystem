import { describe, expect, it } from 'vitest';

import { comparedIn, readJournals, scansIn } from './journals.js';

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

  it('takes a journal with no comparison in it for no comparison', () => {
    expect(comparedIn([{ type: 'started' }], run).notCompared).toStrictEqual(['r001', 'r002']);
  });
});

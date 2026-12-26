import { describe, expect, it } from 'vitest';

import { comparedIdsIn, readJournals, scansIn } from './journals.js';

const scan = (section: string): string =>
  JSON.stringify({ type: 'result', result: { section, kind: 'duty', findings: [] } });

describe('readJournals', () => {
  it('skips a line that was cut off, counts it, and keeps the others', () => {
    const { results, brokenLines } = readJournals([
      `${scan('s001')}\n${scan('s002').slice(0, 30)}`,
    ]);
    expect(brokenLines).toBe(1);
    expect(scansIn(results).map(({ section }) => section)).toStrictEqual(['s001']);
  });
});

describe('comparedIdsIn', () => {
  it('names each id that no finding has, whichever list of the comparer it stands in', () => {
    const compared = {
      type: 'result',
      result: { held: [{ ids: ['D0001', 'D0008'] }], lacking: [{ ids: ['D0009', 'D0008'] }] },
    };
    expect(comparedIdsIn([compared], [{ id: 'D0001' }])).toStrictEqual({
      named: ['D0001', 'D0008', 'D0009'],
      unknown: ['D0008', 'D0009'],
    });
  });
});

import { describe, expect, it } from 'vitest';

import { readJournals, scansIn } from './journals.js';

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

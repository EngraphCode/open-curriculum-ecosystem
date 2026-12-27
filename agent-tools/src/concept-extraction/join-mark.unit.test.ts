import { describe, expect, it } from 'vitest';

import { markOf, resultsOfOtherJoins } from './join-mark.js';

const result = (join: string) => ({ type: 'result', result: { join, files: 'r001' } });

describe('the mark of a join', () => {
  it('is the same for the same files, and another once a finding has moved', () => {
    const first = markOf(['D0001 | Sweep.', 'D0002 | Lock up.']);
    expect(markOf(['D0001 | Sweep.', 'D0002 | Lock up.'])).toBe(first);
    expect(markOf(['D0001 | Feed the cat.', 'D0002 | Sweep.'])).not.toBe(first);
  });

  it('shows up the results that agents gave on the findings of another join', () => {
    const lines = [result('aaaa'), result('bbbb'), result('bbbb'), { type: 'started' }];
    expect(resultsOfOtherJoins(lines, 'aaaa')).toStrictEqual(['bbbb']);
    expect(resultsOfOtherJoins(lines.slice(0, 1), 'aaaa')).toStrictEqual([]);
  });
});

import { describe, expect, it } from 'vitest';

import type { Tally } from './standing.js';
import { hasNews, toldAfter } from './told.js';

function unpushed(names: readonly string[], ...notCounted: string[]): Tally {
  return {
    repository: 'someone/tools',
    kind: 'unpushed',
    items: names.map((name) => ({ name })),
    notCounted,
  };
}

/** Whether the second count says something new after the first one was told. */
function newAfter(first: Tally, second: Tally): boolean {
  return hasNews([second], toldAfter([first], []), 1);
}

describe('whether a count says something that the Lead has not been told', () => {
  it.each([
    ['a kind over the limit, of which nothing was told', unpushed(['a', 'b'])],
    ['something that could not be counted', unpushed([], 'no network')],
  ])('does with %s', (_case, tally) => {
    expect(hasNews([tally], [], 1)).toBe(true);
  });

  it('does not where the kind is within the limit', () => {
    expect(hasNews([unpushed(['a'])], [], 1)).toBe(false);
  });

  it('does where one more name takes the kind over the limit', () => {
    expect(newAfter(unpushed(['a']), unpushed(['a', 'b']))).toBe(true);
  });

  it('does not where the same excess stands, or less of it', () => {
    expect(newAfter(unpushed(['a', 'b', 'c']), unpushed(['a', 'b', 'c']))).toBe(false);
    expect(newAfter(unpushed(['a', 'b', 'c']), unpushed(['a', 'b']))).toBe(false);
  });

  it('does not where the same thing still cannot be counted, whatever the reason', () => {
    expect(newAfter(unpushed([], 'no network'), unpushed([], 'out of time'))).toBe(false);
  });

  it('does not where names told before a failed count are counted again', () => {
    const first = toldAfter([unpushed(['a', 'b'])], []);
    const failed = toldAfter([unpushed([], 'no network')], first);
    expect(hasNews([unpushed(['a', 'b'])], failed, 1)).toBe(false);
  });

  it('does where a name comes back that was gone when the Lead was last told', () => {
    const gone = toldAfter([unpushed(['a'])], toldAfter([unpushed(['a', 'b'])], []));
    expect(hasNews([unpushed(['a', 'b'])], gone, 1)).toBe(true);
  });
});

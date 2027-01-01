/** Proves which plan of main is found again as Turtle, from the paths alone. */

import { describe, expect, it } from 'vitest';

import { nowTurtle } from './main-pages.js';

describe('nowTurtle', () => {
  it('finds a page that is Turtle now, at the same path', () => {
    const before = new Set(['a/one.md']);
    const now = new Set(['a/one.ttl']);

    expect(nowTurtle(before, now)).toStrictEqual(new Map([['a/one.md', 'a/one.ttl']]));
  });

  it('finds nothing for a plan that is still at its path, or whose other form main had', () => {
    const before = new Set(['still.md', 'both.md', 'both.ttl']);
    const now = new Set(['still.md', 'still.ttl', 'both.ttl']);

    expect(nowTurtle(before, now)).toStrictEqual(new Map());
  });

  it('finds nothing at another path, or in the same form', () => {
    const before = new Set(['a/one.md', 'two.md']);
    const now = new Set(['b/one.ttl', 'two.mdx']);

    expect(nowTurtle(before, now)).toStrictEqual(new Map());
  });
});

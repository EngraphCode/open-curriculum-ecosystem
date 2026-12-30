/** Proves which plan of main is found again in the other form, from the paths alone. */

import { describe, expect, it } from 'vitest';

import { inAnotherForm } from './main-pages.js';

describe('inAnotherForm', () => {
  it('finds a page that is Turtle now, and Turtle that is a page now, at the same path', () => {
    const before = new Set(['a/one.md', 'a/two.ttl']);
    const now = new Set(['a/one.ttl', 'a/two.md']);

    expect(inAnotherForm(before, now)).toStrictEqual(
      new Map([
        ['a/one.md', 'a/one.ttl'],
        ['a/two.ttl', 'a/two.md'],
      ]),
    );
  });

  it('finds nothing for a plan that is still at its path, or whose other form main had', () => {
    const before = new Set(['still.md', 'both.md', 'both.ttl']);
    const now = new Set(['still.md', 'still.ttl', 'both.ttl']);

    expect(inAnotherForm(before, now)).toStrictEqual(new Map());
  });

  it('finds nothing at another path, or in the same form', () => {
    const before = new Set(['a/one.md', 'two.md']);
    const now = new Set(['b/one.ttl', 'two.mdx']);

    expect(inAnotherForm(before, now)).toStrictEqual(new Map());
  });
});

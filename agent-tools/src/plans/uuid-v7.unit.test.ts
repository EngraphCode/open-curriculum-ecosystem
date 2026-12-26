/** Proves the form of an id, and that a version tells which text it is of. */

import { describe, expect, it } from 'vitest';

import { beginningOfId, markIn, newId, versionOf } from './uuid-v7.js';

const mint = {
  now: Date.parse('2026-01-02T09:00:00Z'),
  digits: (count: number) => 'f'.repeat(count),
};
const V7 = /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/u;

describe('an id', () => {
  it('is a UUID of version 7 that opens with its time', () => {
    const id = newId(mint);

    expect(id).toMatch(V7);
    expect(Number.parseInt(id.replace('-', '').slice(0, 12), 16)).toBe(mint.now);
  });

  it('begins as every id does that is made at the same time, in the order of the times', () => {
    expect(newId(mint).startsWith(`${beginningOfId(mint.now)}-7`)).toBe(true);
    expect(beginningOfId(1) < beginningOfId(mint.now)).toBe(true);
  });
});

describe('a version', () => {
  const MARK = '0123456789abcde';

  it('is a UUID of version 7, and gives back the mark that it was made of', () => {
    const version = versionOf(MARK, mint);

    expect(version).toMatch(V7);
    expect(markIn(version)).toBe(MARK);
  });

  it.each(['', 'new', '11111111-1111-4111-8111-111111111111'])('is not read in %j', (text) => {
    expect(markIn(text)).toBeUndefined();
  });
});

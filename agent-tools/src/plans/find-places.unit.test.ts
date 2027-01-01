/** Proves which places are there, over a tree in memory. */

import { describe, expect, it } from 'vitest';

import { placesIn } from './find-places.js';
import { treeOf } from './test-helpers/tree.js';

const finder = placesIn(
  new Map([['alpha', '/work/alpha']]),
  treeOf({ '/work/alpha/src/One.ts': '' }),
);

describe('a place', () => {
  it.each([
    ['alpha/src/One.ts', true],
    ['alpha/src/', true],
    ['alpha/src', false],
    ['alpha/src/One.ts/', false],
    ['alpha/src/one.ts', false],
    ['alpha/src/One.ts/two.ts', false],
    ['alpha/../alpha/src/One.ts', false],
    ['beta/src/One.ts', false],
  ])('%s is there: %s', async (place, isThere) => {
    expect(await finder.isThere(place)).toBe(isThere);
  });
});

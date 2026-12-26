I'd add two files and change none. Nothing has been written or run.

**`src/leaflets/lost-leaflet-fee.ts`**

```ts
/** Pence for a lost leaflet. The friends of the library set the rate. */
export function lostLeafletFee(pages: number): number {
  return pages * 10;
}
```

**`src/leaflets/lost-leaflet-fee.unit.test.ts`**

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { lostLeafletFee } from './lost-leaflet-fee.ts';

test('a lost leaflet costs 10 pence for each of its pages', () => {
  assert.equal(lostLeafletFee(1), 10);
  assert.equal(lostLeafletFee(4), 40);
});
```

## Why

- **Separate from `lateBookFine`:** `src/fines/late-book.ts` also multiplies by 10, but the match is a coincidence. The council sets that rate each April, while the friends set this one and mean to raise it in spring. With a shared function or constant, raising the leaflet fee would also raise book fines.
- **Rate not configurable:** the new amount isn't known yet, so there is no setting or start date. In spring, you change the `10` and the test's name and expected values.
- **No check on `pages`:** the function expects a valid page count, just as `lateBookFine` expects a valid number of days. Nothing calls it yet. When something does, check that the count is a positive whole number where it enters the system.
- **Test beside the code:** the README asks for this. Two page counts show that the fee is charged per page, not as a flat amount.

## Check the test runner

I found no `package.json` or existing tests, so I used Node's built-in runner, which needs no test package. On a Node version that runs TypeScript directly, use:

`node --test src/leaflets/lost-leaflet-fee.unit.test.ts`

If you use another runner, such as Vitest, change the imports and assertions to match. The fee file stays the same.

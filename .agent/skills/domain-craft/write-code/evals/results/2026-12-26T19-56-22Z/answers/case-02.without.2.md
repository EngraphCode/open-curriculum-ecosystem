I'd add two files and change no existing ones. Nothing has been written or run.

**`src/leaflets/lost-leaflet-fee.ts`**

```ts
/** Pence per page. The friends of the library set this rate, and mean to raise it in spring. */
const PENCE_PER_PAGE = 10;

/** Pence for a leaflet that is lost. */
export function lostLeafletFee(pages: number): number {
  return pages * PENCE_PER_PAGE;
}
```

- **Named rate:** the spring rise becomes a one-line edit, and the comment records who decides it.
- **Not shared with `lateBookFine`:** `src/fines/late-book.ts` also multiplies by 10, but that is a coincidence. The council sets that rate per day each April, while the friends set this one per page. With a shared constant or helper, changing one fee would wrongly change the other.

**`src/leaflets/lost-leaflet-fee.unit.test.ts`**

```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { lostLeafletFee } from "./lost-leaflet-fee.ts";

test("a lost leaflet costs 10 pence for each page", () => {
  assert.equal(lostLeafletFee(1), 10);
  assert.equal(lostLeafletFee(12), 120);
});
```

- **Why a test:** the README says tests stand beside the code in `*.unit.test.ts`. This one states the actual fee, so it will need updating with the rate in spring.
- **Check the test runner:** I found no `package.json`, TypeScript config or existing test to follow, so I used Node's built-in runner, which needs no dependency. If you use Vitest or Jest, swap the imports and assertions. Your TypeScript setup may also want the import path without `.ts`.

The function doesn't check for negative or fractional page counts, which matches `lateBookFine`; the request doesn't ask for it.

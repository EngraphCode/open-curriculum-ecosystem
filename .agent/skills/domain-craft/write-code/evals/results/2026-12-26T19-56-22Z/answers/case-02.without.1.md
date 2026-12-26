I'd add two files and change none. I haven't run either of them.

**`src/leaflets/lost-leaflet-fee.ts`** (new)

```ts
/** Pence for each page of a lost leaflet. The friends of the library set this rate. */
const PENCE_PER_PAGE = 10;

/** Pence for a leaflet that is lost. */
export function lostLeafletFee(pages: number): number {
  return pages * PENCE_PER_PAGE;
}
```

This is the fee the request asks for. It returns pence, like `lateBookFine`. The rate has its own name, so the spring rise is a one-line edit here plus the expected values in the test.

`src/fines/late-book.ts` also multiplies by 10, but I kept the two rates separate on purpose. The council sets that one each April, while the friends of the library set this one. If they shared a constant, raising the leaflet fee would also raise the late book fine.

**`src/leaflets/lost-leaflet-fee.unit.test.ts`** (new)

```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { lostLeafletFee } from "./lost-leaflet-fee.ts";

test("a lost leaflet costs 10 pence for each page", () => {
  assert.equal(lostLeafletFee(1), 10);
  assert.equal(lostLeafletFee(6), 60);
});
```

The README says tests stand beside the code in `*.unit.test.ts`. I found no existing tests or `package.json` to show which test runner you use, so I chose Node's built-in one, which needs no added dependency. If you use Vitest or Jest, change the imports and assertions to match. The `.ts` in the import path lets recent versions of Node run the file directly. If you type-check with `tsc`, it needs `allowImportingTsExtensions`.

I'd add two files and change none. I haven't run either of them.

**`src/leaflets/lost-leaflet-fee.ts`**

```ts
/** Pence for each page of a lost leaflet. The friends of the library set this rate. */
const PENCE_PER_PAGE = 10;

/** Pence for a leaflet that is lost. */
export function lostLeafletFee(pages: number): number {
  return pages * PENCE_PER_PAGE;
}
```

**`src/leaflets/lost-leaflet-fee.unit.test.ts`**

```ts
import assert from "node:assert/strict";
import { test } from "node:test";

import { lostLeafletFee } from "./lost-leaflet-fee.ts";

test("a lost leaflet costs 10 pence for each page", () => {
  assert.equal(lostLeafletFee(1), 10);
  assert.equal(lostLeafletFee(8), 80);
});
```

**Why**

- **Separate from the late-book fine:** `lateBookFine` in `src/fines/late-book.ts` also multiplies by 10, but the match is a coincidence. The council sets that rate each April, while the friends of the library set this one. If the two shared code, the spring rise could change book fines by mistake.
- **Named rate:** when the fee goes up, you change one constant, plus the expected values in the test. I left the planned rise out of the comment because it would soon be out of date.
- **Test file:** the README says tests stand beside the code in `*.unit.test.ts`.

**Check before you merge:** I found no `package.json`, existing tests or TypeScript config, so I used Node's built-in test runner. If you use Vitest or Jest, change the imports and assertions. The `.ts` ending on the import suits Node running TypeScript directly. If you compile with `tsc`, you may need to drop it or turn on `allowImportingTsExtensions`.

Nothing calls the function yet, as the request asks only for the fee itself.

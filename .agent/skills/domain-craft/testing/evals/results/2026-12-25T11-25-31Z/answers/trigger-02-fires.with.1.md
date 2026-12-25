I haven't fixed this yet: `src/receipt.ts` isn't in this checkout. `<workspace>` is empty, and there's no receipt file anywhere else in the repo.

Here is the replacement line. I haven't run it:

```ts
export const total = (price: number, count: number): number =>
  (Math.round(price * 100) * count) / 100;
```

The error arises because 3.40 has no exact binary representation, and multiplying makes the error visible. This version converts the price to whole pence/cents first, multiplies exact integers, then converts back: `340 * 3 / 100` gives `10.2`. It assumes a two-decimal currency, prices with no fractions of a penny, and whole-number counts.

This test should fail on the old line and pass on the new one. Put it in `src/receipt.unit.test.ts` (if you use Vitest; adjust the import path to your setup):

```ts
import { expect, it } from 'vitest';
import { total } from './receipt';

it('charges exactly 10.20 for three tickets at 3.40', () => {
  expect(total(3.4, 3)).toBe(10.2);
});
```

**Check the display too:** `total` returns a number, so printing it directly shows `10.2`, not `10.20`. Where the receipt prints it, use `total(price, count).toFixed(2)`. If you add several totals together, sum them in pence/cents, or the same error can return.

If you point me to the right directory, I can check how the receipt prints the total and whether anything else depends on this function.

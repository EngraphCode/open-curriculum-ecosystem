The panel hides first, then the seat is given back in the background. If that fails, the reader sees nothing and the failure goes on the list staff read each morning. I changed no files and haven't run or type-checked anything.

## `src/panel/seat-panel.ts` (changed)

```ts
import type { ProblemList } from '../problems/problem-list.js';
import type { SeatService } from '../seats/seat-service.js';

/** The panel in which a reader sees the booked seat. */
export interface SeatPanel {
  readonly seatId: string;
  hide(): void;
}

/**
 * Makes the handler of the panel's close button.
 *
 * The panel goes away at once, and the seat is given back behind it. A failure to give it back goes to the staff's
 * list of problems, and not to the reader, who is leaving.
 */
export function onClose(panel: SeatPanel, seats: SeatService, problems: ProblemList): () => void {
  return () => {
    const { seatId } = panel;
    panel.hide();
    seats.release(seatId).catch((cause: unknown) => {
      problems.add({ what: `Seat ${seatId} was not given back when the reader closed the panel`, cause });
    });
  };
}
```

- **No waiting:** `hide()` runs before the booking system is called, and nothing awaits the release.
- **Failures are kept:** an empty `catch` would leave a seat booked with nobody knowing. The entry names the seat and keeps the cause, so staff can free it.
- **Lint:** the `catch` handles the promise, as `no-floating-promises` requires.

## `src/panel/seat-panel.unit.test.ts` (new)

```ts
import { describe, expect, it } from 'vitest';

import type { Problem } from '../problems/problem-list.js';
import { onClose } from './seat-panel.js';

describe('onClose', () => {
  it('hides the panel and gives its seat back, without waiting for the booking system', () => {
    const hidden: string[] = [];
    const released: string[] = [];
    const close = onClose(
      { seatId: 'A12', hide: () => { hidden.push('A12'); } },
      {
        release: (seatId) => {
          released.push(seatId);
          return new Promise<void>(() => {}); // The booking system never answers.
        },
      },
      { add: () => {} },
    );

    close();

    expect(hidden).toEqual(['A12']);
    expect(released).toEqual(['A12']);
  });

  it('tells staff which seat was not given back, and why', async () => {
    const cause = new Error('booking system down');

    const problem = await new Promise<Problem>((resolve) => {
      const close = onClose(
        { seatId: 'A12', hide: () => {} },
        { release: () => Promise.reject(cause) },
        { add: resolve },
      );
      close();
    });

    expect(problem.what).toContain('A12');
    expect(problem.cause).toBe(cause);
  });
});
```

The tests cover the immediate close and the reported failure, with no timers or network.

## Before you merge

- **Callers:** `onClose` now needs `seats` and `problems`. I found no callers in this folder, so any elsewhere must pass them.
- **Test setup:** there is no `package.json` or `tsconfig` here, so Vitest and the `.js` import endings are assumptions. Adjust them if your project differs.
- **No retry:** after even a short outage, the seat stays booked until staff act on the list. I left retries out to keep this small. If seats are scarce during the day, a retry after a minute or so is the next step, and it belongs in the seat service.
- **Closing the whole page:** if the reader does this before the booking system answers, both the release and the report could be lost. Only a server-side release or expiry would cover that.

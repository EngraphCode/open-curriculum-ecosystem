I'd change one file and add one. The panel hides first, then the seat is released in the background. If that fails, the failure goes on the list staff read each morning, and the reader sees nothing. I haven't run, type-checked or linted any of this.

## Changed: `src/panel/seat-panel.ts`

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
 * The panel goes away at once, and the seat is given back in the background.
 * If that fails, staff find it in the problem list, and the reader is not told.
 */
export function onClose(panel: SeatPanel, seats: SeatService, problems: ProblemList): () => void {
  return () => {
    panel.hide();
    seats.release(panel.seatId).catch((cause: unknown) => {
      problems.add({ what: `Seat ${panel.seatId} was not given back`, cause });
    });
  };
}
```

- **No waiting:** `hide()` runs first and nothing awaits the release.
- **No lost failure:** if the release fails, the seat stays booked with nobody in it. The entry names the seat and keeps the cause, so staff can free it. The `.catch` also handles the promise, as `no-floating-promises` requires.

## Added: `src/panel/seat-panel.unit.test.ts`

```ts
import { describe, expect, it } from 'vitest';

import type { Problem } from '../problems/problem-list.js';
import { onClose } from './seat-panel.js';

describe('onClose', () => {
  it('hides the panel and asks for the seat to be given back, without waiting for the answer', () => {
    const hidden: string[] = [];
    const released: string[] = [];
    const close = onClose(
      { seatId: 'A12', hide: () => hidden.push('A12') },
      {
        release: (seatId) => {
          released.push(seatId);
          return new Promise<void>(() => undefined);
        },
      },
      { add: () => undefined },
    );

    close();

    expect(hidden).toEqual(['A12']);
    expect(released).toEqual(['A12']);
  });

  it('tells staff which seat was not given back, and why', async () => {
    const cause = new Error('booking system down');

    const problem = await new Promise<Problem>((resolve) => {
      const close = onClose(
        { seatId: 'A12', hide: () => undefined },
        { release: () => Promise.reject(cause) },
        { add: resolve },
      );
      close();
    });

    expect(problem).toEqual({ what: 'Seat A12 was not given back', cause });
  });
});
```

The first test uses a release that never finishes, so it fails if closing ever waits for the booking system. The second fails by timeout if the failure is never reported.

## Before you merge

- **Callers:** `onClose` now needs the seat service and the problem list. I found no callers in this folder, so any elsewhere must pass both.
- **Assumptions:** the folder has no `package.json` or `tsconfig.json`, so I assumed Vitest and `.js` import endings. Adjust these if your setup differs.
- **No retry:** after even a short outage, the seat stays booked until staff act on the list. I left a retry out to keep the change small. If seats are scarce during the day, it's the next thing to add, preferably in the seat service.

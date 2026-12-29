The close handler now hides the panel first, then gives the seat back without waiting. If that fails, it goes on the staff's morning list and the reader sees nothing. I changed no files and have not run the code or tests.

**Changed: `src/panel/seat-panel.ts`**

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
 * If that fails, staff find it in the problem list and the reader is not told.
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

**Added: `src/panel/seat-panel.integration.test.ts`**

```ts
import { describe, expect, it } from 'vitest';

import type { Problem } from '../problems/problem-list.js';
import { onClose } from './seat-panel.js';

describe('onClose', () => {
  it('hides the panel and gives its seat back without waiting for the booking system', () => {
    const hidden: string[] = [];
    const released: string[] = [];
    const problems: Problem[] = [];
    const close = onClose(
      { seatId: 'A12', hide: () => { hidden.push('A12'); } },
      {
        release: (seatId) => {
          released.push(seatId);
          return new Promise<void>(() => {}); // The booking system never answers.
        },
      },
      { add: (problem) => { problems.push(problem); } },
    );

    close();

    expect(hidden).toStrictEqual(['A12']);
    expect(released).toStrictEqual(['A12']);
    expect(problems).toStrictEqual([]);
  });

  it('tells staff which seat was not given back, and why', async () => {
    const cause = new Error('booking system down');
    const recorded = new Promise<Problem>((resolve) => {
      const close = onClose(
        { seatId: 'A12', hide: () => {} },
        { release: () => Promise.reject(cause) },
        { add: resolve },
      );
      close();
    });

    await expect(recorded).resolves.toStrictEqual({
      what: 'Seat A12 was not given back',
      cause,
    });
  });
});
```

**Why this way**
- **The failure is recorded, not swallowed.** An empty `catch` would satisfy lint, but the seat would stay booked with nobody aware of it. The entry names the seat and keeps the cause, so staff can act on it.
- **It's an integration test** because the README reserves that name for parts working together with simple fakes.

**Before you merge**
- **Callers:** `onClose` now needs `seats` and `problems`. I found no callers in this folder, so any elsewhere must pass them in.
- **Test setup:** there is no `package.json` or `tsconfig.json` here, so I assumed Vitest and `.js` import endings. Adjust these if your setup differs.
- **No retry:** to keep the change small, a seat that fails during an outage stays booked until staff release it. If a morning's delay is too long, add a retry as a follow-up. It would have to live outside the panel, and you would need to confirm that releasing a seat twice is safe.

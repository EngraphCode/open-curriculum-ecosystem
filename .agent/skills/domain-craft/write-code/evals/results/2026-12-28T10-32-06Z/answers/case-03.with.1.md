The close button now hides the panel first, then gives the seat back in the background. If the booking system can't be reached, the reader sees nothing and the failure goes on the list staff read each morning. I haven't changed any files or run anything, including the tests.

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
 * The panel goes away at once, and the seat is given back in the background. If that fails, the
 * reader is not told: the problem goes on the list that staff read.
 */
export function onClose(panel: SeatPanel, seats: SeatService, problems: ProblemList): () => void {
  return () => {
    panel.hide();
    seats.release(panel.seatId).catch((cause: unknown) => {
      problems.add({
        what: `Seat ${panel.seatId} may still be booked: giving it back failed when the reader closed the panel. Check it in the booking system, and release it there if needed.`,
        cause,
      });
    });
  };
}
```

**Why:**
- `hide()` comes first and nothing is awaited, so a slow or broken booking system can't hold up the panel.
- The `.catch` handles the promise, as your lint rule requires. An empty `catch` or `void` would leave a seat booked without anyone knowing.
- The message says "may" because the release could have gone through even though the reply was lost.

## `src/panel/seat-panel.integration.test.ts` (new)

```ts
import { expect, it } from 'vitest';

import type { Problem } from '../problems/problem-list.js';
import { onClose } from './seat-panel.js';

it('hides the panel and asks for the seat back without waiting for the booking system', () => {
  const hidden: string[] = [];
  const released: string[] = [];
  const problems: Problem[] = [];
  const close = onClose(
    { seatId: 'seat-12', hide: () => hidden.push('seat-12') },
    {
      release: (seatId) => {
        released.push(seatId);
        return new Promise<void>(() => {}); // The booking system never answers.
      },
    },
    { add: (problem) => problems.push(problem) },
  );

  close();

  expect(hidden).toEqual(['seat-12']);
  expect(released).toEqual(['seat-12']);
  expect(problems).toEqual([]);
});

it('tells staff which seat was not given back, and why, when the booking system is down', async () => {
  const cause = new Error('booking system unreachable');

  const problem = await new Promise<Problem>((resolve) => {
    const close = onClose(
      { seatId: 'seat-12', hide: () => {} },
      { release: () => Promise.reject(cause) },
      { add: resolve },
    );
    close();
  });

  expect(problem.what).toContain('seat-12');
  expect(problem.cause).toBe(cause);
});
```

**Why:** The first test proves the panel doesn't wait, using a booking system that never answers. The second proves a failure reaches staff with its cause. They are integration tests by your README's rule, because they pass in simple fakes.

## Before you merge
- **Callers:** `onClose` now needs the seat service and the problem list. I found no callers in this folder, so any elsewhere must pass both.
- **Tooling:** there is no `package.json` or `tsconfig.json` here, so Vitest and the `.js` import endings are assumptions. Adjust them if your setup differs.
- **No retry:** I left this out to keep the change small. If the booking system is down when a reader closes the panel, the seat may stay booked until staff act on the list, possibly the next morning. If that is too long, a retry after a minute or so would be the next step.

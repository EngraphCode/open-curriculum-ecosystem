import { setImmediate } from 'node:timers/promises';

import { describe, expect, it, vi } from 'vitest';

import { pollUntil } from './dev-server-poll';

/** The poll loop over a held clock: no socket is opened and no real time passes. */

describe('pollUntil', () => {
  it('returns true as soon as the predicate holds', async () => {
    expect(await pollUntil(() => Promise.resolve(true), 1000)).toBe(true);
  });

  it('wakes from its sleep when the signal aborts, without waiting out the interval', async () => {
    const stop = new AbortController();
    const predicate = vi.fn(() => Promise.resolve(false));
    const sleeps: number[] = [];
    const cancel = vi.fn();
    const polled = pollUntil(predicate, 60_000, stop.signal, {
      now: () => 0,
      scheduleWake: (_wake, ms) => {
        sleeps.push(ms);
        return cancel;
      },
    });
    // Let the first probe run, so the loop is asleep when the abort lands.
    await setImmediate();
    expect(sleeps).toStrictEqual([1000]);
    stop.abort();
    // The held timer never fires: only the abort can end the sleep.
    await expect(polled).resolves.toBe(false);
    expect(predicate).toHaveBeenCalledTimes(1);
    expect(cancel).toHaveBeenCalledTimes(1);
  });
});

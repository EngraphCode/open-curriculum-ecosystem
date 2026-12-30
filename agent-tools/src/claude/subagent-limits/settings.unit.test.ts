import { describe, expect, it } from 'vitest';

import { ALL_LIMITS, limitsOf, untilOverMs } from './settings.js';

/** The `timeout` of the hook's second entry, in `.agent/sub-agents/templates/coordinator.md`. */
const HOOK_TIMEOUT_MS = 3_180_000;

describe('limitsOf', () => {
  it.each([
    ['implementer', 30, 25],
    ['builder', 30, 25],
    ['coordinator', 50, 50],
    ['reviewer', 15, 15],
    ['toString', 15, 15],
    [undefined, 15, 15],
  ])('gives %s %i minutes and %i turns', (type, minutes, turns) => {
    expect(limitsOf(type)).toEqual({ minutes, turns });
  });
});

describe('the waits until an agent is over', () => {
  it('are a minute and 15 seconds longer than each limit, the shortest first', () => {
    expect(ALL_LIMITS.map(untilOverMs)).toEqual([975_000, 1_875_000, 3_075_000]);
  });

  it('leave a minute or more for the look before the harness ends the hook', () => {
    const longest = Math.max(...ALL_LIMITS.map(untilOverMs));

    expect(HOOK_TIMEOUT_MS - longest).toBeGreaterThanOrEqual(60_000);
  });
});

import { describe, expect, it } from 'vitest';

import { ALL_LIMITS, limitsOf, untilOverMs } from './settings.js';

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

describe('the wait until an agent is over', () => {
  it.each(ALL_LIMITS)('is past its limit of $minutes minutes', (limits) => {
    expect(untilOverMs(limits)).toBeGreaterThan(limits.minutes * 60_000);
  });
});

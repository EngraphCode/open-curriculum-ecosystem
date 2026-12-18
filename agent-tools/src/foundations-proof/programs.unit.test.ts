import { describe, expect, it } from 'vitest';

import { plantedCalls, plantedLineOf, timingProgram } from './programs.js';

describe('plantedCalls', () => {
  it.each([
    [0.05, 110_000, 0.1],
    [0.02, 104_000, 0.04],
    [0.25, 150_000, 0.5],
    [0.3, 160_000, 0.6],
  ])('plants twice a limit of %s: %s calls, a line of %s', (limit, calls, line) => {
    expect(plantedCalls(limit)).toBe(calls);
    expect(plantedLineOf(plantedCalls(limit))).toBe(line);
  });

  it('plants one call more where twice the limit is less than one call, so the line lies beyond the limit', () => {
    expect(plantedCalls(0.000_002)).toBe(100_001);
    expect(plantedLineOf(100_001)).toBeGreaterThan(0.000_002);
  });
});

describe('timingProgram', () => {
  it('makes the planted calls on the planted side, and reports its time as though it made the others', () => {
    const program = timingProgram('parentOf', 'planted', 110_000);

    expect(program).toContain('const calls = 110000;');
    expect(program).toContain('middle / 100000');
  });

  it('makes the usual calls on every other side', () => {
    expect(timingProgram('parentOf', 'by-hand', 110_000)).toContain('const calls = 100000;');
  });
});

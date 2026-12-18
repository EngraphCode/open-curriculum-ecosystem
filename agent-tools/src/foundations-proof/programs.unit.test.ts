import { describe, expect, it } from 'vitest';

import { armPlan, plantedCalls, plantedLineOf, timingProgram } from './programs.js';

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

describe('armPlan', () => {
  it.each([
    ['element', { calls: 100_000, answer: 'parentOf(index)', importsElement: true }],
    ['element-copy', { calls: 100_000, answer: 'parentOf(index)', importsElement: true }],
    ['by-hand', { calls: 100_000, answer: '(index - 1) >>> 1', importsElement: false }],
    ['by-hand-copy', { calls: 100_000, answer: '(index - 1) >>> 1', importsElement: false }],
    ['planted', { calls: 110_000, answer: '(index - 1) >>> 1', importsElement: false }],
  ] as const)('plans the %s side, its time reported over the usual calls', (arm, plan) => {
    expect(armPlan('parentOf', arm, 110_000)).toStrictEqual({ ...plan, reportedOver: 100_000 });
  });
});

describe('timingProgram', () => {
  it('writes the plan of its side into the program', () => {
    const program = timingProgram('parentOf', 'element', 110_000);

    expect(program.startsWith("import { parentOf } from './element.js';")).toBe(true);
  });
});

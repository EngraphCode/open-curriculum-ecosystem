import { describe, expect, it } from 'vitest';

import { ARMS, judge, judgeCriterion, orderOfRound, verdictOf } from './judgement.js';
import type { BatchTimes } from './judgement.js';

/**
 * The limit in these cases is a quarter, and every ratio is one a binary
 * fraction states exactly, so a case on the limit is on it.
 */
const LIMIT = 0.25;

/** Both sides at one speed, and the planted side half as slow again. */
const EVEN: BatchTimes = {
  element: [1, 1],
  'element-copy': [1, 1],
  'by-hand': [1, 1],
  'by-hand-copy': [1, 1],
  planted: [1.5, 1.5],
};

const PLANTED_LINE = 0.5;

describe('verdictOf', () => {
  it.each([
    [1, 'no-difference-this-machine-can-show'],
    [1.25, 'no-difference-this-machine-can-show'],
    [0.75, 'no-difference-this-machine-can-show'],
    [1.5, 'slower-beyond-the-limit'],
    [0.5, 'faster-beyond-the-limit'],
    [1.25 + Number.EPSILON, 'slower-beyond-the-limit'],
    [0.75 - Number.EPSILON / 2, 'faster-beyond-the-limit'],
  ])('reads a ratio of %s against a limit of a quarter as %s', (ratio, verdict) => {
    expect(verdictOf(ratio, LIMIT)).toBe(verdict);
  });
});

describe('judge', () => {
  it('finds no difference between two sides at one speed', () => {
    expect(judge(EVEN, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      judged: true,
      verdict: 'no-difference-this-machine-can-show',
      ratio: 1,
      limit: LIMIT,
    });
  });

  it('calls a difference inside the limit no difference, however steady the copies are', () => {
    const steady = { ...EVEN, element: [1.125, 1.125], 'element-copy': [1.125, 1.125] };

    expect(judge(steady, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      verdict: 'no-difference-this-machine-can-show',
      ratio: 1.125,
      copyGap: 0,
    });
  });

  it('finds the element slower where its ratio is beyond the limit', () => {
    const slower = { ...EVEN, element: [1.5, 1.5], 'element-copy': [1.5, 1.5] };

    expect(judge(slower, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      judged: true,
      verdict: 'slower-beyond-the-limit',
    });
  });

  it('finds the element faster where its ratio is beyond the limit the other way', () => {
    const faster = { ...EVEN, element: [0.5, 0.5], 'element-copy': [0.5, 0.5] };

    expect(judge(faster, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      judged: true,
      verdict: 'faster-beyond-the-limit',
    });
  });

  it('pools the processes of a side before it divides', () => {
    const oneSlowProcess = { ...EVEN, element: [1, 2], 'element-copy': [1.5, 1.5] };

    expect(judge(oneSlowProcess, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      verdict: 'slower-beyond-the-limit',
      ratio: 1.5,
    });
  });

  it('judges a batch whose copies differ by the limit exactly, the limit included', () => {
    const onTheLimit = { ...EVEN, 'element-copy': [1.25, 1.25] };
    const judgement = judge(onTheLimit, { limit: LIMIT, plantedLine: PLANTED_LINE });

    expect(judgement).toMatchObject({
      judged: true,
      copyGap: 0.25,
      verdict: 'no-difference-this-machine-can-show',
    });
  });

  it('judges nothing where a side lies farther from its copy than the limit, and says so', () => {
    const apart = { ...EVEN, 'element-copy': [1.5, 1.5] };

    expect(judge(apart, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      judged: false,
      reason:
        "the two copies of one side differ by 50%, more than this machine's stated limit of 25%, so the limit is too small for this batch: this batch judges nothing",
      ratio: 1.25,
      copyGap: 0.5,
      control: { plantedLine: PLANTED_LINE, ratio: 1.5, seen: true },
    });
  });

  it('reports the figures of a batch whose copies lie apart, a ratio beyond the limit among them', () => {
    const scattered = { ...EVEN, element: [1, 1], 'element-copy': [2, 2] };
    const judgement = judge(scattered, { limit: LIMIT, plantedLine: PLANTED_LINE });

    expect(judgement).toMatchObject({ judged: false, ratio: 1.5, copyGap: 1 });
    expect(judgement).not.toHaveProperty('verdict');
  });

  it('names both causes, the copies first, where the copies lie apart and the control was not seen', () => {
    const both = { ...EVEN, 'element-copy': [1.5, 1.5], planted: [1.25, 1.25] };

    expect(judge(both, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      judged: false,
      reason:
        "the two copies of one side differ by 50%, more than this machine's stated limit of 25%, so the limit is too small for this batch; the control, planted 50% slower, measured a ratio of 1.25, which this machine cannot tell from no difference at its limit of 25%: this batch judges nothing",
      copyGap: 0.5,
      control: { seen: false },
    });
  });

  it('reports the planted size of the control, its measured ratio, and that it was seen', () => {
    expect(judge(EVEN, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      judged: true,
      control: { plantedLine: PLANTED_LINE, ratio: 1.5, seen: true },
    });
  });

  it('judges nothing where the control was not seen beyond the limit, and says so', () => {
    const blind = { ...EVEN, element: [2, 2], 'element-copy': [2, 2], planted: [1.25, 1.25] };

    expect(judge(blind, { limit: LIMIT, plantedLine: PLANTED_LINE })).toStrictEqual({
      judged: false,
      reason:
        'the control, planted 50% slower, measured a ratio of 1.25, which this machine cannot tell from no difference at its limit of 25%: this batch judges nothing',
      ratio: 2,
      limit: LIMIT,
      copyGap: 0,
      control: { plantedLine: PLANTED_LINE, ratio: 1.25, seen: false },
      slowProcesses: {
        element: 2,
        'element-copy': 2,
        'by-hand': 0,
        'by-hand-copy': 0,
        planted: 2,
      },
    });
  });

  it('judges nothing where the control was measured faster', () => {
    const backwards = { ...EVEN, planted: [0.5, 0.5] };

    expect(judge(backwards, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      judged: false,
      control: { seen: false },
    });
  });

  it('judges nothing where the control was planted inside the limit, and says why', () => {
    expect(judge(EVEN, { limit: LIMIT, plantedLine: 0.125 })).toMatchObject({
      judged: false,
      reason:
        "the control, planted 12.5% slower, lies inside this machine's limit of 25%, so it cannot be seen: this batch judges nothing",
      control: { plantedLine: 0.125, seen: false },
    });
  });

  it('pools both by-hand sides into the one figure each ratio is divided by', () => {
    const pooled = {
      ...EVEN,
      element: [2, 2],
      'element-copy': [2, 2],
      'by-hand': [1, 1],
      'by-hand-copy': [3, 3],
      planted: [3, 3],
    };

    expect(judge(pooled, { limit: LIMIT, plantedLine: PLANTED_LINE })).toMatchObject({
      ratio: 1,
      copyGap: 2,
      control: { ratio: 1.5, seen: true },
    });
  });

  it('measures the gap between copies whichever of the two is slower', () => {
    const firstSlower = { ...EVEN, element: [2, 2], 'element-copy': [1, 1] };

    expect(judge(firstSlower, { limit: LIMIT, plantedLine: PLANTED_LINE }).copyGap).toBe(1);
  });

  it('counts the processes of each side over 1.15 times the fastest of the batch', () => {
    const someSlow = { ...EVEN, element: [1, 1.14], 'by-hand': [1.16, 2], planted: [1.05, 1.2] };

    expect(judge(someSlow, { limit: LIMIT, plantedLine: PLANTED_LINE }).slowProcesses).toEqual({
      element: 0,
      'element-copy': 0,
      'by-hand': 2,
      'by-hand-copy': 0,
      planted: 1,
    });
  });
});

describe('judgeCriterion', () => {
  it('cannot judge a line inside the limit, and says why', () => {
    expect(judgeCriterion(0.125, 1.125, LIMIT)).toStrictEqual({
      judgeable: false,
      line: 0.125,
      reason: "the line, 12.5%, lies inside this machine's limit of 25%: it cannot be judged here",
    });
  });

  it('cannot judge a line on the limit, since no ratio on it is a difference', () => {
    expect(judgeCriterion(LIMIT, 1.5, LIMIT).judgeable).toBe(false);
  });

  it('judges a line the least step beyond the limit', () => {
    expect(judgeCriterion(LIMIT + Number.EPSILON, 1, LIMIT).judgeable).toBe(true);
  });

  it('judges a line beyond the limit by the verdict of the ratio', () => {
    expect(judgeCriterion(0.5, 1.25, LIMIT)).toStrictEqual({
      judgeable: true,
      line: 0.5,
      ratio: 1.25,
      verdict: 'no-difference-this-machine-can-show',
    });
  });
});

describe('orderOfRound', () => {
  const rounds = ARMS.map((_arm, round) => orderOfRound(round));

  it('runs every side once in a round', () => {
    for (const order of rounds) {
      expect([...order].sort((one, other) => one.localeCompare(other))).toEqual(
        [...ARMS].sort((one, other) => one.localeCompare(other)),
      );
    }
  });

  it('gives every side every position once in as many rounds as there are sides', () => {
    const sidesAtPosition = ARMS.map((_arm, position) => rounds.map((order) => order[position]));

    for (const sides of sidesAtPosition) {
      expect(new Set(sides).size).toBe(ARMS.length);
    }
  });

  it('starts again after the last side', () => {
    expect(orderOfRound(ARMS.length)).toEqual(orderOfRound(0));
  });
});

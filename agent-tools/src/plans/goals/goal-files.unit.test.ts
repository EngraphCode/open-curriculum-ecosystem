/** Proves which files are taken for goals, and which names they may have. */

import { describe, expect, it } from 'vitest';

import { isGoalFile, isNamedByDay } from './goal-files.js';

describe('a file of goals', () => {
  it.each(['turtle/goals/2027-01-05.ttl', 'turtle/goals/any-name.ttl'])(
    'is one by its folder: %s',
    (file) => {
      expect(isGoalFile(file, 'turtle/')).toBe(true);
    },
  );

  it.each([
    'turtle/work-plans/goals/2027-01-05.ttl',
    'other/goals/2027-01-05.ttl',
    'turtle/goals/README.md',
  ])('is no other: %s', (file) => {
    expect(isGoalFile(file, 'turtle/')).toBe(false);
  });

  it.each(['goals/2027-01-05.ttl', 'turtle/goals/2027-01-05-b.ttl'])(
    'may be named by its day: %s',
    (file) => {
      expect(isNamedByDay(file)).toBe(true);
    },
  );

  it.each(['goals/one.ttl', 'goals/2027-01-05b.ttl', 'goals/2027/2027-01-05.ttl'])(
    'may have no other name: %s',
    (file) => {
      expect(isNamedByDay(file)).toBe(false);
    },
  );
});

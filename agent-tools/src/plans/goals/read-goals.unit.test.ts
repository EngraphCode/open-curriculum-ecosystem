/** Proves what is read of a file of goals, and what keeps a file from being read as one. */

import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { GOALS, goalFile, partOfSample, TERMS } from '../test-helpers/goals.js';
import { PLAN } from '../vocabulary.js';
import { readGoals } from './read-goals.js';

const faultsOf = (text: string): readonly string[] =>
  unwrapErr(readGoals([goalFile(text)], TERMS)).map(({ message }) => message);

describe('readGoals', () => {
  it('gives the file of each part, so that a fault is told with its file', () => {
    const { origins } = unwrap(readGoals([goalFile()], TERMS));

    expect(origins.get(partOfSample('13'))).toStrictEqual({
      repository: 'alpha',
      path: 'goals/2027-01-05.ttl',
    });
    expect(origins.has(partOfSample('99'))).toBe(false);
  });

  it('says the mark of the present text beside each signature', () => {
    const { quads } = unwrap(readGoals([goalFile()], TERMS));

    const marks = quads.filter(({ predicate }) => predicate.value === `${PLAN}presentGoalMark`);
    expect(marks.map(({ subject, object }) => [subject.value, object.value])).toStrictEqual([
      [partOfSample('51'), expect.stringMatching(/^[0-9a-f]{15}$/u)],
    ]);
  });

  it.each([
    ['text that is not Turtle', 'g:00 a', /is not Turtle/u],
    ['no set of goals', '', /0 sets of goals/u],
    ['two sets of goals', `${GOALS}g:02 a plan:GoalSet ; plan:hasGoal g:01 .`, /2 sets of goals/u],
    [
      'something that its set does not hold',
      `${GOALS}g:15 a plan:GoalStatement .`,
      /15> is held by nothing/u,
    ],
    [
      'a part that does not say what it is',
      GOALS.replace('g:13 a plan:GoalStatement ;', 'g:13'),
      /13> does not say once which part/u,
    ],
    [
      'something said of a plan',
      `${GOALS}g:99 a plan:StrategicPlan .`,
      /99> does not say once which part/u,
    ],
    [
      'a part with no address',
      GOALS.replace('plan:metWhen g:13', 'plan:metWhen [ a plan:GoalStatement ] , g:13'),
      /with no address has no address of its own/u,
    ],
    [
      'the mark that the program works out',
      GOALS.replace('plan:signedMark "new"', 'plan:presentGoalMark "0"'),
      /no file gives it/u,
    ],
  ])('refuses a file with %s', (_, text, message) => {
    expect(faultsOf(text)).toStrictEqual([expect.stringMatching(message)]);
  });

  it('refuses an address that two files have', () => {
    const faults = unwrapErr(
      readGoals([goalFile(), goalFile(GOALS, 'goals/2027-01-05-b.ttl')], TERMS),
    );

    expect(new Set(faults.map(({ path }) => path))).toStrictEqual(
      new Set(['goals/2027-01-05-b.ttl']),
    );
    expect(faults[0]?.message).toContain('stands in alpha/goals/2027-01-05.ttl as well');
  });

  it('refuses a file that is not named by the day of its set', () => {
    const faults = unwrapErr(readGoals([goalFile(GOALS, 'goals/january.ttl')], TERMS));

    expect(faults.map(({ message }) => message)).toStrictEqual([
      expect.stringContaining('has the day of its set as its name'),
    ]);
  });
});

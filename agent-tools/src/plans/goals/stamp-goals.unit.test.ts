/** Proves which changes to goals change the mark of the text that was signed, and where it is written. */

import { unwrap, unwrapErr } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { GOALS } from '../test-helpers/goals.js';
import { stampGoals } from './stamp-goals.js';

const markIn = (text: string): string | undefined =>
  /signedMark "([0-9a-f]{15})"/u.exec(unwrap(stampGoals(text)))?.[1];

const MARK = markIn(GOALS);

describe('stampGoals', () => {
  it('writes the mark where a signature waits for it, and changes nothing else', () => {
    expect(MARK).toBeDefined();
    expect(unwrap(stampGoals(GOALS))).toBe(GOALS.replace('"new"', `"${MARK ?? ''}"`));
  });

  it('leaves a mark that is there as it is, so that a changed text is still told', () => {
    const changed = unwrap(stampGoals(GOALS)).replace('Nobody asks.', 'Nobody has to ask.');

    expect(unwrap(stampGoals(changed))).toBe(changed);
  });

  it.each([
    ['a word of the goal', 'Nobody asks.', 'Nobody has to ask.'],
    ['a word of what shows it met', 'A visitor finds one.', 'A visitor finds two.'],
    ['the place of a statement', 'plan:goalPlace 2', 'plan:goalPlace 3'],
    [
      'a statement moved to another field',
      'g:11 , g:12 ; plan:metWhen g:13',
      'g:11 ; plan:metWhen g:12 , g:13',
    ],
  ])('gives another mark for %s', (_, from, to) => {
    expect(markIn(GOALS.replace(from, to))).not.toBe(MARK);
  });

  it.each([
    ['whether a plan carries only a part', 'plan:carriesInPart true', 'plan:carriesInPart false'],
    ['which plan carries the goal', 'plan:carryingPlan g:99', 'plan:carryingPlan g:98'],
    ['the order in which the statements are typed', 'g:11 , g:12', 'g:12 , g:11'],
  ])('gives the same mark for %s', (_, from, to) => {
    expect(markIn(GOALS.replace(from, to))).toBe(MARK);
  });

  it('refuses a file in which the places that wait cannot be told', () => {
    expect(unwrapErr(stampGoals(`# plan:signedMark "new"\n${GOALS}`))).toContain('Type each so');
  });
});

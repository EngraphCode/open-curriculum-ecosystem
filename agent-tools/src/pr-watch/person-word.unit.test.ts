import { describe, expect, it } from 'vitest';

import { isPersonsWord } from './person-word.js';

/**
 * A person's word on a pull request: an approval or a change request, a
 * comment review with a body, or one whose line comments open a thread.
 * Under the shared credential (the login the reading runs as) only a
 * verdict is. The agent's signed reply is never a person's word.
 */

const SIGNED = 'Fixed in the next commit.\n\n— Calm Otter (a1b2c3)';
const VIEWER = 'the-owner';

function review(overrides: {
  readonly state?: string;
  readonly body?: string;
  readonly author?: string;
  readonly opensThread?: boolean;
}) {
  return { state: 'COMMENTED', body: '', author: 'a-person', opensThread: false, ...overrides };
}

describe('isPersonsWord', () => {
  it.each([
    ['an approval with no body', review({ state: 'APPROVED' }), true],
    ['a change request with no body', review({ state: 'CHANGES_REQUESTED' }), true],
    ['a comment review with a body', review({ body: 'Looks wrong here.' }), true],
    ['a review of line comments that open a thread', review({ opensThread: true }), true],
    ['an empty comment review of replies alone (a thread reply)', review({}), false],
    ['the agent’s signed reply', review({ body: SIGNED }), false],
    ['an approval with the agent’s signature', review({ state: 'APPROVED', body: SIGNED }), false],
    ['a draft', review({ state: 'PENDING', body: 'Half-written.' }), false],
  ])('%s: %s', (_name, given, expected) => {
    expect(isPersonsWord(given, VIEWER)).toBe(expected);
  });

  it.each([
    ['an approval', review({ author: VIEWER, state: 'APPROVED' }), true],
    [
      'a change request',
      review({ author: VIEWER, state: 'CHANGES_REQUESTED', body: SIGNED }),
      true,
    ],
    ['an unsigned comment', review({ author: VIEWER, body: 'Done.' }), false],
    ['a line comment opening a thread', review({ author: VIEWER, opensThread: true }), false],
    ['a signed approval', review({ author: VIEWER, state: 'APPROVED', body: SIGNED }), false],
  ])('under the shared credential, %s: %s', (_name, given, expected) => {
    expect(isPersonsWord(given, 'The-Owner')).toBe(expected);
  });
});

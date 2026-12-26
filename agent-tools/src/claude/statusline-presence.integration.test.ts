import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { type PresenceReadings } from '../presence/decide-presence.js';
import { presenceShown } from './statusline-presence.js';

const MINUTE = 60_000;

/** A Mac in use, whose person has said nothing. */
const IN_USE: PresenceReadings = {
  isMac: true,
  now: () => 0,
  saidAway: () => ok(false),
  screenLocked: () => ok(false),
  idleTime: () => ok(0),
  sessions: () => ({ legible: true, waitingForPerson: [], sessions: [] }),
};

/** What a reading gives when its program was stopped at the limit. */
const tooSlow = () => err(new Error('ETIMEDOUT'));
const failed = () => err(new Error('ended with 1'));
const broken = (): never => {
  throw new Error('a fault');
};

describe('what the statusline shows of whether the person is here', () => {
  it.each<[string, Partial<PresenceReadings>, string]>([
    ['the Mac is in use', {}, 'here'],
    ['they said that they are away', { saidAway: () => ok(true) }, 'away'],
    ['the screen is locked', { screenLocked: () => ok(true) }, 'away'],
    ['no key was used for too long', { idleTime: () => ok(16 * MINUTE) }, 'away'],
    ['the lock cannot be read', { screenLocked: failed }, 'away'],
    ['the idle time cannot be read', { idleTime: failed }, 'away'],
    ['the reading of the lock passes its limit', { screenLocked: tooSlow }, 'no answer'],
    ['the reading of the idle time passes its limit', { idleTime: tooSlow }, 'no answer'],
    ['the computer is no Mac', { isMac: false }, 'no answer'],
    [
      'they said that they are away, on a computer that is no Mac',
      { isMac: false, saidAway: () => ok(true) },
      'away',
    ],
  ])('when %s', (_case, readings, shown) => {
    expect(presenceShown({ ...IN_USE, ...readings })).toBe(shown);
  });

  it('is no answer when a reading throws, so that the rest of the line stays', () => {
    expect(presenceShown({ ...IN_USE, sessions: broken })).toBe('no answer');
  });
});

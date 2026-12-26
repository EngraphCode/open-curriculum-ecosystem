import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { failureOf } from '../presence/run-briefly.js';
import { type ProcessTable, type SessionFolder } from './claude-sessions.js';
import { presenceShown, readTimedSessions, type TimedReadings } from './statusline-presence.js';

const MINUTE = 60_000;

/** A Mac in use, whose person has said nothing. */
const IN_USE: TimedReadings = {
  isMac: true,
  now: () => 0,
  saidAway: () => ok(false),
  screenLocked: () => ok(false),
  idleTime: () => ok(0),
  sessions: () => ({
    reading: { legible: true, certain: true, waitingForPerson: [], sessions: [] },
    unanswered: false,
  }),
};

/** What a reading gives when its program was stopped at the limit. */
const tooSlow = () => err(new Error('ETIMEDOUT'));
const notStarted = () => err(new Error('EAGAIN'));
/** The same, where the error in starting the program carries no code. */
const notStartedNoCode = () => {
  const run = { error: new Error('no code'), status: null, signal: null };
  return err(new Error(failureOf(run)));
};
const failed = () => err(new Error('ended with 1'));
const broken = (): never => {
  throw new Error('a fault');
};

describe('what the statusline shows of whether the person is here', () => {
  it.each<[string, Partial<TimedReadings>, string]>([
    ['the Mac is in use', {}, 'here'],
    ['they said that they are away', { saidAway: () => ok(true) }, 'away'],
    ['the screen is locked', { screenLocked: () => ok(true) }, 'away'],
    ['no key was used for too long', { idleTime: () => ok(16 * MINUTE) }, 'away'],
    ['the lock cannot be read', { screenLocked: failed }, 'away'],
    ['the idle time cannot be read', { idleTime: failed }, 'away'],
    ['the reading of the lock passes its limit', { screenLocked: tooSlow }, 'no answer'],
    ['the reading of the idle time passes its limit', { idleTime: tooSlow }, 'no answer'],
    ['the reading of the lock cannot be started', { screenLocked: notStarted }, 'no answer'],
    ['the reading of the idle time cannot be started', { idleTime: notStarted }, 'no answer'],
    [
      'a reading cannot be started, for no known cause',
      { idleTime: notStartedNoCode },
      'no answer',
    ],
    ['the computer is no Mac', { isMac: false }, 'no answer'],
    [
      'they said that they are away, on a computer that is no Mac',
      { isMac: false, saidAway: () => ok(true) },
      'away',
    ],
  ])('when %s', (_case, readings, shown) => {
    expect(presenceShown({ ...IN_USE, ...readings })).toBe(shown);
  });

  /** One session, which asked for the person eleven minutes ago. */
  const START = 'Thu Dec 24 09:05:07 2026';
  const folder: SessionFolder = {
    list: () => ok(['7.json']),
    read: () =>
      ok(
        JSON.stringify({
          pid: 7,
          procStart: START,
          sessionId: 'asks',
          status: 'waiting',
          waitingFor: 'input needed',
          statusUpdatedAt: 1000,
        }),
      ),
  };
  it.each<[string, ReturnType<ProcessTable['startsOf']>, string]>([
    ['is away when its process is found', ok(new Map([[7, START]])), 'away'],
    [
      'is no answer when the search for its process passes its limit',
      err(Object.assign(new Error('spawnSync /bin/ps ETIMEDOUT'), { code: 'ETIMEDOUT' })),
      'no answer',
    ],
  ])('for a question that stands too long, %s', (_case, starts, shown) => {
    const now = 1000 + 11 * MINUTE;
    const processes: ProcessTable = { isRunning: () => true, startsOf: () => starts };
    const sessions = () => readTimedSessions(folder, processes, 'asks', now);
    expect(presenceShown({ ...IN_USE, now: () => now, sessions })).toBe(shown);
  });

  it('is no answer when a reading throws, so that the rest of the line stays', () => {
    expect(presenceShown({ ...IN_USE, sessions: broken })).toBe('no answer');
  });
});

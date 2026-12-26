/**
 * What the statusline shows of whether the person is at this computer.
 *
 * @remarks
 * Holds no I/O. It asks {@link decidePresence}, as the `presence` command does, so the two say the
 * same. They differ in one case: a reading that was stopped at its time limit is `away` to the
 * command, which must choose, and `no answer` here, since the next redraw asks again.
 *
 * @packageDocumentation
 */

import { type Result } from '@oaknational/result';

import { decidePresence, type PresenceReadings } from '../presence/decide-presence.js';

/** `no answer`: a reading came too late or broke, or this kind of computer cannot be read. */
export type PresenceShown = 'here' | 'away' | 'no answer';

/** How the error of a program that was stopped at its time limit reads. */
const STOPPED_AT_LIMIT = 'ETIMEDOUT';

/** Whether to show the person as here or away. A fault never takes the rest of the line away. */
export function presenceShown(readings: PresenceReadings): PresenceShown {
  let tooSlow = false;
  const timed = <T>(reading: () => Result<T, Error>): Result<T, Error> => {
    const result = reading();
    tooSlow ||= !result.ok && result.error.message === STOPPED_AT_LIMIT;
    return result;
  };
  try {
    const { answer } = decidePresence({
      ...readings,
      screenLocked: () => timed(readings.screenLocked),
      idleTime: () => timed(readings.idleTime),
    });
    return tooSlow || answer === 'unknown' ? 'no answer' : answer;
  } catch {
    return 'no answer';
  }
}

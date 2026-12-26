/**
 * What the statusline shows of whether the person is at this computer.
 *
 * @remarks
 * Holds no I/O. It asks {@link decidePresence}, as the `presence` command does, so the two say the
 * same. They differ in one case: where a program that takes a reading could not be started, or was
 * stopped at its time limit, the command must still choose, and this says `no answer`, since the next
 * redraw asks again.
 *
 * @packageDocumentation
 */

import { type Result } from '@oaknational/result';

import { errorCodeOf } from '../core/error-code.js';
import { decidePresence, type PresenceReadings } from '../presence/decide-presence.js';
import {
  readClaudeSessions,
  type ProcessTable,
  type SessionFolder,
  type SessionsReading,
} from './claude-sessions.js';

/** `no answer`: a reading came too late or broke, or this kind of computer cannot be read. */
export type PresenceShown = 'here' | 'away' | 'no answer';

/** The sessions on this computer, and whether the program that looks up their processes answered. */
export interface TimedSessions {
  readonly reading: SessionsReading;
  /** True when that program was needed, and could not be started or was stopped at its limit. */
  readonly unanswered: boolean;
}

/** The readings that decide, with the sessions as {@link readTimedSessions} gives them. */
export type TimedReadings = Omit<PresenceReadings, 'sessions'> & {
  readonly sessions: () => TimedSessions;
};

/**
 * How `runBriefly` names a program that could not be started, or was stopped at its limit: by the
 * error's code. One that ended badly, or printed what cannot be read, gave an answer of a kind, and
 * its message is a sentence.
 */
const NOT_RUN = /^(?:[A-Z][A-Z0-9_]*|it could not be run)$/u;

/** Read the sessions, as {@link readClaudeSessions} does. */
export function readTimedSessions(
  folder: SessionFolder,
  processes: ProcessTable,
  ownSessionId: string | undefined,
  now: number,
): TimedSessions {
  let unanswered = false;
  const reading = readClaudeSessions(
    folder,
    {
      isRunning: (pid) => processes.isRunning(pid),
      startsOf: (pids) => {
        const starts = processes.startsOf(pids);
        unanswered = !starts.ok && errorCodeOf(starts.error) !== undefined;
        return starts;
      },
    },
    ownSessionId,
    now,
  );
  return { reading, unanswered };
}

/** Whether to show the person as here or away. A fault never takes the rest of the line away. */
export function presenceShown(readings: TimedReadings): PresenceShown {
  let unanswered = false;
  const noting = <T>(reading: () => Result<T, Error>): Result<T, Error> => {
    const result = reading();
    unanswered ||= !result.ok && NOT_RUN.test(result.error.message);
    return result;
  };
  try {
    const { answer } = decidePresence({
      ...readings,
      screenLocked: () => noting(readings.screenLocked),
      idleTime: () => noting(readings.idleTime),
      sessions: () => {
        const sessions = readings.sessions();
        unanswered ||= sessions.unanswered;
        return sessions.reading;
      },
    });
    return unanswered || answer === 'unknown' ? 'no answer' : answer;
  } catch {
    return 'no answer';
  }
}

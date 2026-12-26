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
import { COULD_NOT_BE_RUN } from '../presence/run-briefly.js';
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

/** The shape of an error's code, such as `ETIMEDOUT`. */
const ERROR_CODE = /^[A-Z][A-Z0-9_]*$/u;

/**
 * Whether `runBriefly` failed because the program could not be started, or was stopped at its limit.
 * It then gives the error's code. One that ended badly, or printed what cannot be read, gave an
 * answer of a kind, and its message is a sentence.
 */
function gaveNoAnswer({ message }: Error): boolean {
  return message === COULD_NOT_BE_RUN || ERROR_CODE.test(message);
}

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
    unanswered ||= !result.ok && gaveNoAnswer(result.error);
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

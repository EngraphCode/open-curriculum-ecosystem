/**
 * Whether the human engineer is at this computer: a best guess, by the first rule that matches.
 *
 * @remarks
 * The rules hold no I/O. Each reading is asked for only when a rule needs it, so an answer that an
 * early rule gives costs none of the later readings. If what they said, the lock or the idle time
 * cannot be read, the answer is `away`: a question then goes to their phone, where a wrong `here`
 * would leave it unheard. If the sessions cannot be told, their rule is passed over.
 *
 * A reason carries no measured time, since it would leave a dated record of a person in every
 * transcript.
 *
 * @packageDocumentation
 */

import { type Result } from '@oaknational/result';

/** What the open sessions show of questions asked and answered. */
export interface AttentionReading {
  /** False when a running session's state could not be told. */
  readonly legible: boolean;
  /** The sessions that wait for a person; `statusUpdatedAt` is when each wait began. */
  readonly waitingForPerson: readonly { readonly statusUpdatedAt: number }[];
  /** Every session; `promptedAt` is when a person last wrote to it. */
  readonly sessions: readonly { readonly promptedAt: number | undefined }[];
}

/** The readings that the rules use. Every instant and length of time is in milliseconds. */
export interface PresenceReadings {
  readonly isMac: boolean;
  readonly now: () => number;
  /** Whether they said "I'm away", and have not said "I'm back" since. */
  readonly saidAway: () => Result<boolean, Error>;
  readonly screenLocked: () => Result<boolean, Error>;
  /** The time since a key or the mouse was last used here. */
  readonly idleTime: () => Result<number, Error>;
  readonly attention: () => AttentionReading;
}

/** `unknown` means only that this kind of computer cannot be read. */
export type PresenceAnswer = 'here' | 'away' | 'unknown';

/** The answer, and why it was given. */
export interface Presence {
  readonly answer: PresenceAnswer;
  readonly reason: string;
}

const MINUTE = 60_000;
/** With no response after this long, they count as away. */
const UNANSWERED_LIMIT = 10 * MINUTE;
/** With no key or mouse used for this long, they count as away. */
const IDLE_LIMIT = 15 * MINUTE;

/** Decide whether the human engineer is here. The first rule that matches decides. */
export function decidePresence(readings: PresenceReadings): Presence {
  const saidAway = readings.saidAway();
  if (!saidAway.ok) {
    return away(`what they last said cannot be read: ${saidAway.error.message}`);
  }
  if (saidAway.value) {
    return away('they said so, and have not said that they are back');
  }
  return readings.isMac
    ? measure(readings)
    : { answer: 'unknown', reason: 'only a Mac can be read' };
}

function measure(readings: PresenceReadings): Presence {
  const locked = readings.screenLocked();
  if (!locked.ok) {
    return away(`the screen's lock cannot be read: ${locked.error.message}`);
  }
  if (locked.value) {
    return away('the screen is locked');
  }
  const unanswered = unansweredFor(readings.attention(), readings.now());
  if (unanswered !== undefined && unanswered > UNANSWERED_LIMIT) {
    return away('a session asked for them over ten minutes ago, and nothing was answered');
  }
  const idle = readings.idleTime();
  if (!idle.ok) {
    return away(`the last use of a key or the mouse cannot be read: ${idle.error.message}`);
  }
  return idle.value <= IDLE_LIMIT
    ? { answer: 'here', reason: 'a key or the mouse was used here in the last 15 minutes' }
    : away('no key or mouse was used here for over 15 minutes');
}

/**
 * How long the oldest question has stood, or `undefined` when none stands, when they have written to
 * any session since it was asked, or when the sessions cannot be told.
 */
function unansweredFor(attention: AttentionReading, now: number): number | undefined {
  if (!attention.legible || attention.waitingForPerson.length === 0) {
    return undefined;
  }
  const asked = Math.min(...attention.waitingForPerson.map((session) => session.statusUpdatedAt));
  const responded = attention.sessions.some(
    ({ promptedAt }) => promptedAt !== undefined && promptedAt > asked,
  );
  return responded ? undefined : now - asked;
}

function away(reason: string): Presence {
  return { answer: 'away', reason };
}

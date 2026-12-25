import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { type ClaudeSession } from '../claude/claude-session-file.js';
import { type WaitingSession } from '../claude/claude-sessions.js';
import { decidePresence, type PresenceReadings } from './decide-presence.js';

const MINUTE = 60_000;
const NOW = 1_800_000_000_000;
const unreadable = () => err(new Error('no reading'));

/** A Mac in use, with its screen unlocked and nobody asking for anything. */
const inUse: PresenceReadings = {
  isMac: true,
  now: () => NOW,
  saidAway: () => ok(false),
  screenLocked: () => ok(false),
  idleTime: () => ok(0),
  sessions: () => ({ legible: true, waitingForPerson: [], sessions: [] }),
};

/** A session that a person last wrote to at `promptedAt`. */
const session = (promptedAt: ClaudeSession['promptedAt']): ClaudeSession => ({
  pid: 7,
  procStart: 'Thu Dec 24 09:05:07 2026',
  sessionId: 'a-session',
  name: undefined,
  activity: { status: 'busy', since: 0 },
  promptedAt,
});

/** A session that has waited for a person for `age` minutes. */
const waiting = (age: number): WaitingSession => ({
  ...session(undefined),
  activity: { status: 'waiting', waitingFor: 'input needed', since: NOW - age * MINUTE },
});

/** A question asked `age` minutes ago, with the last message written `writtenAgo` minutes ago. */
function question(age: number, writtenAgo?: number): PresenceReadings['sessions'] {
  const promptedAt = writtenAgo === undefined ? undefined : NOW - writtenAgo * MINUTE;
  return () => ({
    legible: true,
    waitingForPerson: [waiting(age)],
    sessions: [waiting(age), session(promptedAt)],
  });
}

const illegibleQuestion: PresenceReadings['sessions'] = () => ({
  ...question(11)(),
  legible: false,
});

const oldAndNewQuestion: PresenceReadings['sessions'] = () => ({
  legible: true,
  waitingForPerson: [waiting(11), waiting(1)],
  sessions: [waiting(11), waiting(1)],
});

const questionWithAnUnclearMessage: PresenceReadings['sessions'] = () => ({
  ...question(11)(),
  sessions: [waiting(11), session('cannot tell')],
});

function answerTo(changes: Partial<PresenceReadings>): string {
  return decidePresence({ ...inUse, ...changes }).answer;
}

function reasonFor(changes: Partial<PresenceReadings>): string {
  return decidePresence({ ...inUse, ...changes }).reason;
}

describe('decidePresence', () => {
  it('is here while a key or the mouse was used in the last 15 minutes', () => {
    expect(answerTo({})).toBe('here');
    expect(answerTo({ idleTime: () => ok(15 * MINUTE) })).toBe('here');
  });

  it('is away once nothing was used for longer', () => {
    expect(answerTo({ idleTime: () => ok(15 * MINUTE + 1) })).toBe('away');
  });

  it('is away when they said so, whatever was used since', () => {
    expect(answerTo({ saidAway: () => ok(true) })).toBe('away');
  });

  it('is away when the screen is locked, though a key was just used', () => {
    expect(answerTo({ screenLocked: () => ok(true) })).toBe('away');
  });

  it('is away when a question has stood for over ten minutes, though a key was just used', () => {
    expect(answerTo({ sessions: question(11) })).toBe('away');
    expect(answerTo({ sessions: question(10) })).toBe('here');
  });

  it('counts the question that has stood longest', () => {
    expect(answerTo({ sessions: oldAndNewQuestion })).toBe('away');
  });

  it('is here again when they write to any session after the question was asked', () => {
    expect(answerTo({ sessions: question(11, 10) })).toBe('here');
    expect(answerTo({ sessions: question(11, 12) })).toBe('away');
  });

  it('passes over the questions when it cannot be told whether they wrote since', () => {
    expect(answerTo({ sessions: questionWithAnUnclearMessage })).toBe('here');
  });

  it('passes over the questions when the sessions cannot be told', () => {
    expect(answerTo({ sessions: illegibleQuestion })).toBe('here');
    expect(answerTo({ sessions: illegibleQuestion, idleTime: () => ok(16 * MINUTE) })).toBe('away');
  });

  it('is away when a reading fails', () => {
    expect(answerTo({ saidAway: unreadable })).toBe('away');
    expect(answerTo({ screenLocked: unreadable })).toBe('away');
    expect(answerTo({ idleTime: unreadable })).toBe('away');
  });

  it('gives no measured time in its reason, so that no record of a person builds up', () => {
    expect(reasonFor({ idleTime: () => ok(14 * MINUTE) })).toBe(reasonFor({}));
    expect(reasonFor({ idleTime: () => ok(16 * MINUTE) })).toBe(
      reasonFor({ idleTime: () => ok(99 * MINUTE) }),
    );
    expect(reasonFor({ sessions: question(11) })).toBe(reasonFor({ sessions: question(99) }));
  });

  it('is unknown on another kind of computer, unless they said that they are away', () => {
    expect(answerTo({ isMac: false })).toBe('unknown');
    expect(answerTo({ isMac: false, saidAway: () => ok(true) })).toBe('away');
  });
});

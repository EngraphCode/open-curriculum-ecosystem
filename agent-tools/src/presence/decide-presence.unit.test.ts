import { err, ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import { decidePresence, type AttentionReading, type PresenceReadings } from './decide-presence.js';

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
  attention: () => ({ legible: true, waitingForPerson: [], sessions: [] }),
};

/** A question asked `age` minutes ago, with the last message written `writtenAgo` minutes ago. */
function question(age: number, writtenAgo?: number): () => AttentionReading {
  const promptedAt = writtenAgo === undefined ? undefined : NOW - writtenAgo * MINUTE;
  return () => ({
    legible: true,
    waitingForPerson: [{ statusUpdatedAt: NOW - age * MINUTE }],
    sessions: [{ promptedAt: undefined }, { promptedAt }],
  });
}

const illegibleQuestion = (): AttentionReading => ({ ...question(11)(), legible: false });

const newAndOldQuestion = (): AttentionReading => ({
  legible: true,
  waitingForPerson: [...question(1)().waitingForPerson, ...question(11)().waitingForPerson],
  sessions: [],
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
    expect(answerTo({ attention: question(11) })).toBe('away');
    expect(answerTo({ attention: question(10) })).toBe('here');
  });

  it('counts the question that has stood longest', () => {
    expect(answerTo({ attention: newAndOldQuestion })).toBe('away');
  });

  it('is here again when they write to any session after the question was asked', () => {
    expect(answerTo({ attention: question(11, 10) })).toBe('here');
    expect(answerTo({ attention: question(11, 12) })).toBe('away');
  });

  it('passes over the questions when the sessions cannot be told', () => {
    expect(answerTo({ attention: illegibleQuestion })).toBe('here');
    expect(answerTo({ attention: illegibleQuestion, idleTime: () => ok(16 * MINUTE) })).toBe(
      'away',
    );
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
    expect(reasonFor({ attention: question(11) })).toBe(reasonFor({ attention: question(99) }));
  });

  it('is unknown on another kind of computer, unless they said that they are away', () => {
    expect(answerTo({ isMac: false })).toBe('unknown');
    expect(answerTo({ isMac: false, saidAway: () => ok(true) })).toBe('away');
  });
});

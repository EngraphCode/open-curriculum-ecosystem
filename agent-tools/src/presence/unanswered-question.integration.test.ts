/**
 * Proves the rule on an unanswered question from session files given as values, for a call that has
 * no session of its own, such as one from a plain terminal.
 */

import { ok } from '@oaknational/result';
import { describe, expect, it } from 'vitest';

import {
  readClaudeSessions,
  type ProcessTable,
  type SessionFolder,
} from '../claude/claude-sessions.js';
import { decidePresence } from './decide-presence.js';

const START = 'Thu Dec 24 09:05:07 2026';
const NOW = 1_800_000_000_000;
const ELEVEN_MINUTES = 11 * 60_000;

const ASKING = JSON.stringify({
  pid: 2,
  procStart: START,
  sessionId: 'asks',
  status: 'waiting',
  waitingFor: 'input needed',
  statusUpdatedAt: NOW - ELEVEN_MINUTES,
});

const processes: ProcessTable = {
  isRunning: () => true,
  startsOf: (pids) => ok(new Map(pids.map((pid) => [pid, START]))),
};

/** The answer on a Mac in use, with these session files, to a call with no session of its own. */
function answerWith(files: ReadonlyMap<string, string>): string {
  const folder: SessionFolder = {
    list: () => ok([...files.keys()]),
    read: (fileName) => ok(files.get(fileName)),
  };
  return decidePresence({
    isMac: true,
    now: () => NOW,
    saidAway: () => ok(false),
    screenLocked: () => ok(false),
    idleTime: () => ok(0),
    sessions: () => readClaudeSessions(folder, processes, undefined, NOW),
  }).answer;
}

describe('a call with no session of its own', () => {
  it('is told that a question has stood for over ten minutes', () => {
    expect(answerWith(new Map([['2.json', ASKING]]))).toBe('away');
  });

  it('goes by the keys when the file of a running session cannot be told', () => {
    const files = new Map([
      ['2.json', ASKING],
      ['3.json', '{'],
    ]);
    expect(answerWith(files)).toBe('here');
  });
});

/**
 * The readings of this computer behind the statusline's here-or-away icon and its `needs you:` line.
 *
 * @packageDocumentation
 */

import { homedir } from 'node:os';

import { readIdleTime, readScreenLocked } from '../presence/registry-io.js';
import { readSaidAway, resolveSaidAwayFile } from '../presence/said-away.js';
import {
  createProcessTable,
  createSessionFolder,
  resolveSessionsDir,
} from './claude-sessions-io.js';
import {
  presenceShown,
  readTimedSessions,
  type PresenceShown,
  type TimedSessions,
} from './statusline-presence.js';

/** The time limit of each reading of the Mac, about ten times what one takes: a redraw waits for it. */
const READING_LIMIT_MS = 200;

/**
 * The sessions on this computer, read once when first asked for: the `needs you:` line and the
 * here-or-away icon both use them, and a reading may have to run `ps`. That keeps its own, longer
 * limit, so that a busy computer does not cost the line the name of a session that waits.
 */
export function sessionsReader(ownSessionId: string | undefined): () => TimedSessions {
  let sessions: TimedSessions | undefined;
  return () =>
    (sessions ??= readTimedSessions(
      createSessionFolder(resolveSessionsDir(process.env, homedir())),
      createProcessTable(),
      ownSessionId,
      Date.now(),
    ));
}

/** Whether the person is here, by the rules that the `presence` command also asks. */
export function gatherPresence(sessions: () => TimedSessions): PresenceShown {
  return presenceShown({
    isMac: process.platform === 'darwin',
    now: Date.now,
    saidAway: () => readSaidAway(resolveSaidAwayFile(process.env, homedir())),
    screenLocked: () => readScreenLocked(READING_LIMIT_MS),
    idleTime: () => readIdleTime(READING_LIMIT_MS),
    sessions,
  });
}

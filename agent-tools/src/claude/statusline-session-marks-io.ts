/**
 * Finds and reads `lead.txt` for the statusline's session marks.
 *
 * @remarks
 * The file is in the primary checkout of the folder that the session was
 * started in, `CLAUDE_PROJECT_DIR`, and not of the folder it works in now: a
 * mark must not go out when a session moves to a worktree or to another
 * repository. `statusline-session-marks.ts` says what the file holds.
 *
 * The statusline is drawn often, and asking git for a repository's checkouts
 * is slow where there are many. So the list that the statusline has already
 * read, of the repository that the session works in now, is used where it holds
 * the starting folder. Where it does not, a starting folder that holds the
 * `.git` folder is itself the primary checkout, and git is asked only for a
 * session started in a linked worktree that works in another repository.
 *
 * @packageDocumentation
 */

import { readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { checkoutsFromGit } from '../skill-use/primary-checkout.js';
import { parseSessionMarks, type SessionMarks } from './statusline-session-marks.js';

/** What is read from the computer; each gives undefined for what is not there. */
export interface SessionMarksReadings {
  readonly isFolder: (path: string) => boolean;
  readonly primaryCheckoutOf: (folder: string) => string | undefined;
  readonly readText: (path: string) => string | undefined;
}

const COMPUTER: SessionMarksReadings = {
  isFolder: (path) => orUndefined(() => statSync(path).isDirectory()) ?? false,
  primaryCheckoutOf: (folder) => orUndefined(() => checkoutsFromGit(folder)[0]),
  readText: (path) => orUndefined(() => readFileSync(path, 'utf8')),
};

/**
 * Gather a session's own marks. No file, or one that cannot be read, is no mark.
 *
 * @param projectDir - `CLAUDE_PROJECT_DIR`: the folder the session was started in.
 * @param ownPrefix - The first six characters of the session's own id.
 * @param checkouts - The checkouts of the repository the session works in now, the primary first.
 * @param readings - The computer's readings; injected in tests.
 */
export function gatherSessionMarks(
  projectDir: string | undefined,
  ownPrefix: string | undefined,
  checkouts: readonly string[],
  readings: SessionMarksReadings = COMPUTER,
): SessionMarks | undefined {
  if (projectDir === undefined || ownPrefix === undefined) {
    return undefined;
  }
  const primary = findPrimaryCheckout(projectDir, checkouts, readings);
  if (primary === undefined) {
    return undefined;
  }
  const content = readings.readText(join(primary, '.agent/state/collaboration/lead.txt'));
  return content === undefined ? undefined : parseSessionMarks(content, ownPrefix);
}

/** The primary checkout of the starting folder's repository, by the cheapest reading that tells. */
function findPrimaryCheckout(
  projectDir: string,
  checkouts: readonly string[],
  readings: SessionMarksReadings,
): string | undefined {
  if (checkouts.includes(projectDir)) {
    return checkouts[0];
  }
  return readings.isFolder(join(projectDir, '.git'))
    ? projectDir
    : readings.primaryCheckoutOf(projectDir);
}

function orUndefined<T>(read: () => T): T | undefined {
  try {
    return read();
  } catch {
    return undefined;
  }
}

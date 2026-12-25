/**
 * Finds and reads `lead.txt` for the statusline's session marks.
 *
 * @remarks
 * The file is in the primary checkout of the folder that the session was
 * started in, `CLAUDE_PROJECT_DIR`, and not of the folder it works in now: a
 * mark must not go out when a session moves to a worktree or to another
 * repository. `statusline-session-marks.ts` says what the file holds.
 *
 * The statusline is drawn often, in many windows, so git is not started to find
 * the primary checkout. In a linked worktree `.git` is a small file that names
 * its place in the primary checkout's own `.git` folder
 * (https://git-scm.com/docs/gitrepository-layout), and that file is read.
 *
 * @packageDocumentation
 */

import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

import { parseSessionMarks, type SessionMarks } from './statusline-session-marks.js';

/** Reads the text of a file; undefined where there is none, or it cannot be read. */
export type ReadText = (path: string) => string | undefined;

/** What the `.git` file of a linked worktree holds; git writes slashes on every system. */
const LINKED_WORKTREE = /^gitdir: (.+)[\\/]\.git[\\/]worktrees[\\/][^\\/]+$/;

/**
 * Gather a session's own marks. No file, or one that cannot be read, is no mark.
 *
 * @param projectDir - `CLAUDE_PROJECT_DIR`: the folder the session was started in.
 * @param ownPrefix - The first six characters of the session's own id.
 * @param readText - Reads a file of the computer; injected in tests.
 */
export function gatherSessionMarks(
  projectDir: string | undefined,
  ownPrefix: string | undefined,
  readText: ReadText = readTextFromDisk,
): SessionMarks | undefined {
  if (projectDir === undefined || ownPrefix === undefined) {
    return undefined;
  }
  const primary = findPrimaryCheckout(projectDir, readText);
  if (primary === undefined) {
    return undefined;
  }
  const content = readText(join(primary, '.agent/state/collaboration/lead.txt'));
  return content === undefined ? undefined : parseSessionMarks(content, ownPrefix);
}

/**
 * The primary checkout of the starting folder's repository. Where `.git` is no
 * file, it is the folder of the primary checkout itself.
 */
function findPrimaryCheckout(projectDir: string, readText: ReadText): string | undefined {
  const gitFile = readText(join(projectDir, '.git'));
  if (gitFile === undefined) {
    return projectDir;
  }
  const primary = LINKED_WORKTREE.exec(gitFile.trim())?.[1];
  return primary === undefined ? undefined : resolve(projectDir, primary);
}

function readTextFromDisk(path: string): string | undefined {
  try {
    return readFileSync(path, 'utf8');
  } catch {
    return undefined;
  }
}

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
 * the primary checkout, and no file is read that is no plain small one.
 *
 * @packageDocumentation
 */

import { join } from 'node:path';

import { primaryCheckoutAt } from '../hook-policy/primary-checkout.js';
import { diskRepositoryProbe, type RepositoryProbe } from '../hook-policy/repository-probe.js';
import { parseSessionMarks, type SessionMarks } from './statusline-session-marks.js';

/**
 * Gather a session's own marks. No file, or one that cannot be read, is no mark.
 *
 * @param projectDir - `CLAUDE_PROJECT_DIR`: the folder the session was started in.
 * @param ownPrefix - The first six characters of the session's own id.
 * @param probe - Reads the disk; injected in tests.
 */
export function gatherSessionMarks(
  projectDir: string | undefined,
  ownPrefix: string | undefined,
  probe: RepositoryProbe = diskRepositoryProbe,
): SessionMarks | undefined {
  if (projectDir === undefined || ownPrefix === undefined) {
    return undefined;
  }
  const primary = primaryCheckoutAt(projectDir, probe);
  if (primary === undefined) {
    return undefined;
  }
  const reading = probe.readText(join(primary, '.agent/state/collaboration/lead.txt'));
  return reading.kind === 'text' ? parseSessionMarks(reading.text, ownPrefix) : undefined;
}

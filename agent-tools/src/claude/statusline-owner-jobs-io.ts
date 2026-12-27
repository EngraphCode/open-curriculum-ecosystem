/**
 * Finds and reads `owner-jobs.md` for the statusline's bell.
 *
 * @remarks
 * The file is in the primary checkout of the folder that the session was started
 * in, as `lead.txt` is (see `statusline-session-marks-io.ts`): in the folder it
 * works in now, another repository has no such file.
 * `statusline-owner-jobs.ts` says what the file holds and what is shown.
 *
 * @packageDocumentation
 */

import { join } from 'node:path';

import { primaryCheckoutAt } from '../hook-policy/primary-checkout.js';
import { diskRepositoryProbe, type RepositoryProbe } from '../hook-policy/repository-probe.js';
import {
  readOwnerAttention,
  UNKNOWN_WITHOUT_LINK,
  type OwnerAttention,
} from './statusline-owner-jobs.js';

/**
 * Gather what the bell shows. Once the bell is on, a file that cannot be found or
 * read gives the mark, since silence would read as nothing waiting.
 *
 * @param setting - `PRACTICE_STATUSLINE_ENABLE_BELL`: only `true`, to the letter, turns the bell on.
 * @param projectDir - `CLAUDE_PROJECT_DIR`: the folder the session was started in.
 * @param now - The time to judge the file's own times by.
 * @param probe - Reads the disk; injected in tests.
 */
export function gatherOwnerJobs(
  setting: string | undefined,
  projectDir: string | undefined,
  now: Date,
  probe: RepositoryProbe = diskRepositoryProbe,
): OwnerAttention | undefined {
  if (setting !== 'true') {
    return undefined;
  }
  const primary = projectDir === undefined ? undefined : primaryCheckoutAt(projectDir, probe);
  if (primary === undefined) {
    return UNKNOWN_WITHOUT_LINK;
  }
  const reading = probe.readText(join(primary, '.agent/state/collaboration/owner-jobs.md'));
  return readOwnerAttention(reading.kind === 'text' ? reading.text : undefined, now);
}

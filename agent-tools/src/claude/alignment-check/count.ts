/**
 * The count of what stands still, as a check takes it and as anybody can ask for it.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { failureAsError } from '../../core/failure-as-error.js';
import { findProject } from './clones.js';
import { fetchOrigin, type LookContext, lookContext } from './look.js';
import type { CheckInput, CheckPorts } from './ports.js';
import {
  type CheckSettings,
  FOLDER,
  HOW_TO_WRITE,
  parseSettings,
  SETTINGS_FILE,
} from './settings.js';
import { type CountedFrom, countStanding } from './standing.js';
import { countFailed, countFile, countMessage } from './standing-words.js';
import { lookAtWorktrees } from './worktrees.js';

/** The file that holds every name of the last count, from the checkout's root. */
const COUNT_FILE = posix.join(FOLDER, 'standing.md');

/** A worktree is idle after so many minimum waits, so that the end of a watch, after two, shows it. */
const IDLE_WAITS = 2;

/** What a count is taken from. */
export interface CountTurn extends Omit<CountedFrom, 'idleSince'> {
  readonly checkout: string;
  readonly settings: Pick<CheckSettings, 'minimumWaitMs'>;
  readonly beganAt: Date;
}

/**
 * Count what stands still, as a part of a check.
 *
 * @remarks A fault of the count must not cost the check its report, so nothing is thrown here.
 * @returns What the Lead is shown.
 */
export async function takeCount(
  turn: CountTurn,
  context: LookContext,
  ports: Pick<CheckPorts, 'writeText'>,
): Promise<string> {
  try {
    return await countAndKeep(turn, context, ports);
  } catch (error) {
    return `${countFailed(failureAsError(error, 'count').message)}\n`;
  }
}

/** Count what stands still, write the file of every name anew, and give what is shown of it. */
async function countAndKeep(
  { checkout, settings, beganAt, project, worktrees }: CountTurn,
  context: LookContext,
  ports: Pick<CheckPorts, 'writeText'>,
): Promise<string> {
  const idleForMs = IDLE_WAITS * settings.minimumWaitMs;
  const idleSince = new Date(beganAt.getTime() - idleForMs);
  const tallies = await countStanding({ project, worktrees, idleSince }, context);
  const count = { tallies, clones: project.clones.length, idleForMs };
  const kept = keep(checkout, countFile(count, beganAt), ports);
  return `${countMessage(count, kept)}\n`;
}

/** Take the count now, for whoever asks, and change nothing that the check remembers. */
export async function countNow(
  input: CheckInput,
  ports: CheckPorts,
): Promise<Result<string, string>> {
  const settings = parseSettings(ports.readText(posix.join(input.checkout, SETTINGS_FILE)));
  if (!settings.ok) {
    return err(`Nothing was counted: ${settings.error}. ${HOW_TO_WRITE}.\n`);
  }
  const project = findProject(settings.value, ports);
  if (!project.ok) {
    return err(`Nothing was counted: ${project.error}. ${HOW_TO_WRITE}.\n`);
  }
  const beganAt = ports.now();
  const context = lookContext(input, beganAt, ports);
  // A fetch that fails needs no word of its own: what the clone then lacks fails the count of its branches.
  await Promise.all(project.value.clones.map(({ folder }) => fetchOrigin(folder, context)));
  const worktrees = await lookAtWorktrees(
    project.value,
    { since: beganAt, marks: undefined },
    context,
  );
  const turn = { ...input, settings: settings.value, beganAt, project: project.value, worktrees };
  return ok(await countAndKeep(turn, context, ports));
}

/** Write the file of every name: its path from the checkout's root, or why it could not be written. */
function keep(
  checkout: string,
  text: string,
  ports: Pick<CheckPorts, 'writeText'>,
): Result<string, string> {
  try {
    ports.writeText(posix.join(checkout, COUNT_FILE), text);
    return ok(COUNT_FILE);
  } catch (error) {
    return err(failureAsError(error, COUNT_FILE).message);
  }
}

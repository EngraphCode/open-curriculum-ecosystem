/**
 * The goal alignment check that serves the Lead Coordinator's session.
 *
 * @remarks
 * Two things ask for it, in the same way: a hook of the session (`hook-event.ts`) and a watch for the
 * time when the session is idle (`watch.ts`). Most asks end here at once. When the minimum wait has
 * passed, a look over the project's repositories, their worktrees and the starts of agents tells whether
 * anything moved, pushed or not. If so, an agent that can only read makes the check. What it reports is returned, for the entry
 * to hand to the session. At each look the program also counts what stands still (`count.ts`). Every message
 * carries that count, and a count that says something new is told also where nothing moved.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { type AgentStart, STARTS_FILE } from '../goal-gate/index-of-files.js';
import { startsSince } from '../goal-gate/starts.js';
import { findProject, type Project } from './clones.js';
import { type Count, takeCount } from './count.js';
import { findGoalsFile } from './goals.js';
import { hasMoved } from './has-moved.js';
import { lookContext } from './look.js';
import { makeReport, type Turn } from './make-report.js';
import type { CheckInput, CheckPorts } from './ports.js';
import { lookAtPushedWork } from './pushed-work.js';
import { countOnlyMessage, failureMessage } from './report.js';
import {
  AFTER_FAILURE_MS,
  afterFailure,
  afterNoCheck,
  begun,
  isDue,
  looksSince,
  type CheckState,
} from './schedule.js';
import {
  type CheckSettings,
  HOW_TO_WRITE,
  minimumWaitOf,
  parseSettings,
  SETTINGS_FILE,
} from './settings.js';
import { aloneWithState, readState, writeState } from './state-file.js';
import { lookAtWorktrees } from './worktrees.js';

/** What came of one ask. */
export type CheckOutcome =
  /** The minimum wait has not passed, or another check runs. */
  | { readonly kind: 'not-due' }
  /** Nothing moved since the last report, on GitHub or in a worktree, and the count holds nothing new. */
  | { readonly kind: 'quiet'; readonly count: Count }
  /** A report, the line that says why there is none, or the count alone; each with the count. */
  | { readonly kind: 'told'; readonly message: string };

/**
 * Make the check if one is due.
 *
 * @param lateByMs - How long the check must have been due already for this ask to make it.
 */
export async function runAlignmentCheck(
  input: CheckInput,
  ports: CheckPorts,
  lateByMs = 0,
): Promise<CheckOutcome> {
  const settings = parseSettings(ports.readText(posix.join(input.checkout, SETTINGS_FILE)));
  const minimumWaitMs = minimumWaitOf(settings);
  const beganAt = ports.now();
  const mayBegin = (found: CheckState | undefined): boolean =>
    isDue(found, beganAt, minimumWaitMs, lateByMs);
  const state = takeTurn(input.checkout, beganAt, mayBegin, ports);
  if (state === undefined) {
    return { kind: 'not-due' };
  }
  const turn = { input, state, beganAt, ports };
  try {
    if (!settings.ok) {
      return told(settingsWrong(turn, settings.error, minimumWaitMs));
    }
    const project = findProject(settings.value, ports);
    if (!project.ok) {
      return told(settingsWrong(turn, project.error, minimumWaitMs));
    }
    return await check(turn, settings.value, project.value);
  } catch (error) {
    // The turn is taken, so silence would hide this until the next one. It is said, whatever it is.
    return told(fail(turn, `${messageOf(error)}; nothing was counted`));
  }
}

/**
 * Whether a start was of an agent that needs a plan. The gate lets one that names none start only where it
 * checks or looks up, as a second opinion does: that is no piece of work, and serving no goal is no drift.
 */
function needsPlan({ allowed, named }: AgentStart): boolean {
  return !allowed || named !== null;
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function told(message: string): CheckOutcome {
  return { kind: 'told', message };
}

/** The check itself: the looks and the count, then what comes of them. */
async function check(turn: Turn, settings: CheckSettings, project: Project): Promise<CheckOutcome> {
  const { input, state, beganAt, ports } = turn;
  const { checkout } = input;
  const since = looksSince(state, beganAt, settings.minimumWaitMs);
  const context = lookContext(input, beganAt, ports);
  const starts = startsSince(ports.readText(posix.join(checkout, STARTS_FILE)), since).filter(
    needsPlan,
  );
  const [pushed, worktrees] = await Promise.all([
    lookAtPushedWork(project, since, context),
    lookAtWorktrees(project, { since, marks: state.worktrees }, context),
  ]);
  // Looked for before the count, which may take all the time that the looks have left.
  const goalsFile = hasMoved(state, pushed, worktrees, starts)
    ? await findGoalsFile(project.records, settings.goals, context)
    : undefined;
  const before = state.standing;
  const count = await takeCount(
    { checkout, settings, beganAt, before, project, worktrees },
    context,
    ports,
  );
  const toldTurn = { ...turn, state: { ...state, standing: count.told } };
  try {
    if (goalsFile !== undefined) {
      const looks = { goalsFile, pushed, worktrees, starts, count };
      const report = await makeReport(toldTurn, settings, project, looks);
      return told(report.ok ? report.value : `${fail(toldTurn, report.error)}\n${count.words}`);
    }
    const next = count.hasNews ? toldTurn.state : state;
    writeState(checkout, afterNoCheck(next, beganAt, settings.minimumWaitMs), ports);
    return count.hasNews ? told(countOnlyMessage(count.words)) : { kind: 'quiet', count };
  } catch (error) {
    return told(`${fail(toldTurn, messageOf(error))}\n${count.words}`);
  }
}

/** The state with this check marked in it, or `undefined` where none is due or another began first. */
function takeTurn(
  checkout: string,
  now: Date,
  mayBegin: (state: CheckState | undefined) => boolean,
  ports: CheckPorts,
): CheckState | undefined {
  if (!mayBegin(readState(checkout, ports))) {
    return undefined;
  }
  let taken: CheckState | undefined;
  const take = (): void => {
    const state = readState(checkout, ports);
    if (!mayBegin(state)) {
      return;
    }
    taken = begun(state, now);
    writeState(checkout, taken, ports);
  };
  aloneWithState(checkout, take, ports);
  return taken;
}

/** Say what is wrong with the settings. A person mends them, so it is said once in a minimum wait. */
function settingsWrong(
  { input, state, beganAt, ports }: Turn,
  reason: string,
  minimumWaitMs: number,
): string {
  writeState(input.checkout, afterNoCheck(state, beganAt, minimumWaitMs), ports);
  return failureMessage(
    `${reason}, so no clone is known and nothing was counted. ${HOW_TO_WRITE}`,
    minimumWaitMs,
  );
}

/** Say why there is no report. It is said also where the time of the next try cannot be written. */
function fail({ input, state, ports }: Turn, reason: string): string {
  try {
    writeState(input.checkout, afterFailure(state, ports.now()), ports);
  } catch (error) {
    return failureMessage(
      `${reason}; and its state could not be written: ${messageOf(error)}`,
      AFTER_FAILURE_MS,
    );
  }
  return failureMessage(reason, AFTER_FAILURE_MS);
}

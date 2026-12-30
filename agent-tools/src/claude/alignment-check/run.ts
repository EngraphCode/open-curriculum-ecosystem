/**
 * The goal alignment check that serves the Lead Coordinator's session.
 *
 * @remarks
 * Two things ask for it, in the same way: a hook of the session (`hook-event.ts`) and a watch for the
 * time when the session is idle (`watch.ts`). Most asks end here at once. When the minimum wait has
 * passed, a look over the project's repositories and their worktrees tells whether anything moved, pushed
 * or not. If so, an agent that can only read makes the check. What it reports is returned, for the entry
 * to hand to the session.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { ok, type Result } from '@oaknational/result';

import {
  agentArguments,
  agentEnvironment,
  agentModel,
  agentPrompt,
  type CheckFacts,
  ROLE_TEMPLATE,
} from './agent-command.js';
import { findProject, type Project } from './clones.js';
import { findGoalsFile } from './goals.js';
import { hasMoved } from './has-moved.js';
import type { LookContext } from './look.js';
import type { CheckInput, CheckPorts } from './ports.js';
import { lookAtPushedWork } from './pushed-work.js';
import {
  failureMessage,
  readReport,
  reportMessage,
  reportName,
  reportsToRemove,
} from './report.js';
import {
  AFTER_FAILURE_MS,
  afterFailure,
  afterNoCheck,
  afterReport,
  begun,
  CHECK_LIMIT_MS,
  isDue,
  LOOKS_LIMIT_MS,
  looksSince,
  parseState,
  type CheckState,
} from './schedule.js';
import {
  type CheckSettings,
  FOLDER,
  HOW_TO_WRITE,
  minimumWaitOf,
  parseSettings,
  SETTINGS_FILE,
} from './settings.js';
import { lookAtWorktrees } from './worktrees.js';

/** What came of one ask. */
export type CheckOutcome =
  /** The minimum wait has not passed, or another check runs. */
  | { readonly kind: 'not-due' }
  /** Nothing moved since the last report, on GitHub or in a worktree. */
  | { readonly kind: 'quiet' }
  /** A report, or the one line that says why there is none. */
  | { readonly kind: 'told'; readonly message: string };

/** One check whose turn was taken. */
interface Turn {
  readonly input: CheckInput;
  readonly state: CheckState;
  readonly beganAt: Date;
  readonly ports: CheckPorts;
}

/** Make the check if one is due. */
export async function runAlignmentCheck(
  input: CheckInput,
  ports: CheckPorts,
): Promise<CheckOutcome> {
  const settings = parseSettings(ports.readText(posix.join(input.checkout, SETTINGS_FILE)));
  const minimumWaitMs = minimumWaitOf(settings);
  const beganAt = ports.now();
  const state = takeTurn(input.checkout, beganAt, minimumWaitMs, ports);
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
    const outcome = await check(turn, settings.value, project.value);
    return outcome.ok ? outcome.value : told(fail(turn, outcome.error));
  } catch (error) {
    // The turn is taken, so silence would hide this until the next one. It is said, whatever it is.
    return told(fail(turn, error instanceof Error ? error.message : String(error)));
  }
}

function told(message: string): CheckOutcome {
  return { kind: 'told', message };
}

/** The check itself: the report's message, nothing where all is quiet, or why there is no report. */
async function check(
  { input, state, beganAt, ports }: Turn,
  settings: CheckSettings,
  project: Project,
): Promise<Result<CheckOutcome, string>> {
  const { checkout, environment } = input;
  const { minimumWaitMs } = settings;
  const since = looksSince(state, beganAt, minimumWaitMs);
  const context: LookContext = {
    ...ports,
    cwd: checkout,
    environment,
    endsAt: new Date(beganAt.getTime() + LOOKS_LIMIT_MS),
  };
  const [pushed, worktrees] = await Promise.all([
    lookAtPushedWork(project, since, context),
    lookAtWorktrees(project, { since, marks: state.worktrees }, context),
  ]);
  if (!hasMoved(state, pushed, worktrees)) {
    writeState(checkout, afterNoCheck(state, beganAt, minimumWaitMs), ports);
    return ok({ kind: 'quiet' });
  }
  const goalsFile = await findGoalsFile(project.records, settings.goals, context);
  if (!goalsFile.ok) {
    return goalsFile;
  }
  const facts = {
    goalsFile: goalsFile.value,
    since,
    pushed: pushed.repositories,
    worktrees: worktrees.repositories,
  };
  const limitMs = beganAt.getTime() + CHECK_LIMIT_MS - ports.now().getTime();
  const report = await askAgent(input, project, facts, { ...ports, limitMs });
  if (!report.ok) {
    return report;
  }
  const keptIn = keepReport(checkout, beganAt, report.value, ports);
  const seen = { branches: pushed.branches, worktrees: worktrees.marks };
  writeState(checkout, afterReport(beganAt, seen, minimumWaitMs), ports);
  return ok(told(reportMessage(report.value, keptIn, worktrees.unreadable)));
}

/** The state with this check marked in it, or `undefined` where none is due or another began first. */
function takeTurn(
  checkout: string,
  now: Date,
  minimumWaitMs: number,
  ports: CheckPorts,
): CheckState | undefined {
  if (!isDue(readState(checkout, ports), now, minimumWaitMs)) {
    return undefined;
  }
  let taken: CheckState | undefined;
  ports.alone(posix.join(checkout, FOLDER, 'lock'), () => {
    const state = readState(checkout, ports);
    if (!isDue(state, now, minimumWaitMs)) {
      return;
    }
    taken = begun(state, now);
    writeState(checkout, taken, ports);
  });
  return taken;
}

/** The folders of the worktrees that moved, which the agent may read. */
function movedFolders(worktrees: CheckFacts['worktrees']): readonly string[] {
  return worktrees.flatMap((work) => work.worktrees.map((worktree) => worktree.folder));
}

async function askAgent(
  { checkout, environment }: CheckInput,
  project: Project,
  facts: CheckFacts,
  { readText, run, limitMs }: Pick<CheckPorts, 'readText' | 'run'> & { readonly limitMs: number },
): Promise<Result<string, string>> {
  const model = agentModel(readText(posix.join(checkout, ROLE_TEMPLATE)));
  if (!model.ok) {
    return model;
  }
  const ran = await run({
    command: 'claude',
    args: agentArguments(project, checkout, model.value, movedFolders(facts.worktrees)),
    cwd: checkout,
    environment: agentEnvironment(environment),
    input: agentPrompt(project, facts),
    limitMs,
  });
  return ran.ok ? readReport(ran.value) : ran;
}

/** Say what is wrong with the settings. A person mends them, so it is said once in a minimum wait. */
function settingsWrong(
  { input, state, beganAt, ports }: Turn,
  reason: string,
  minimumWaitMs: number,
): string {
  writeState(input.checkout, afterNoCheck(state, beganAt, minimumWaitMs), ports);
  return failureMessage(`${reason}. ${HOW_TO_WRITE}`, minimumWaitMs);
}

/** Say why there is no report. It is said also where the time of the next try cannot be written. */
function fail({ input, state, ports }: Turn, reason: string): string {
  try {
    writeState(input.checkout, afterFailure(state, ports.now()), ports);
  } catch (error) {
    const second = error instanceof Error ? error.message : String(error);
    return failureMessage(
      `${reason}; and its state could not be written: ${second}`,
      AFTER_FAILURE_MS,
    );
  }
  return failureMessage(reason, AFTER_FAILURE_MS);
}

/** Keep a report and remove the oldest; the answer is its path from the checkout's root. */
function keepReport(checkout: string, beganAt: Date, report: string, ports: CheckPorts): string {
  const folder = posix.join(FOLDER, 'reports');
  const keptIn = posix.join(folder, reportName(beganAt));
  ports.writeText(posix.join(checkout, keptIn), `${report}\n`);
  for (const name of reportsToRemove(ports.list(posix.join(checkout, folder)))) {
    ports.remove(posix.join(checkout, folder, name));
  }
  return keptIn;
}

function readState(checkout: string, ports: CheckPorts): CheckState | undefined {
  return parseState(ports.readText(posix.join(checkout, FOLDER, 'state.json')));
}

function writeState(checkout: string, state: CheckState, ports: CheckPorts): void {
  ports.writeText(posix.join(checkout, FOLDER, 'state.json'), `${JSON.stringify(state)}\n`);
}

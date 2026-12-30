/**
 * The report of one check, for which an agent that can only read is started.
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
import { parseGoal } from '../goal-gate/goal-in-hand.js';
import { type AgentStart, GOAL_FILE } from '../goal-gate/index-of-files.js';
import type { Project } from './clones.js';
import { recordDrift } from './drift.js';
import type { CheckInput, CheckPorts } from './ports.js';
import type { PushedLook } from './pushed-work.js';
import { readReport, reportMessage, reportName, reportsToRemove } from './report.js';
import { afterReport, CHECK_LIMIT_MS, type CheckState, looksSince } from './schedule.js';
import { type CheckSettings, FOLDER } from './settings.js';
import { writeState } from './state-file.js';
import type { WorktreeLook } from './worktrees.js';

/** One check whose turn was taken. */
export interface Turn {
  readonly input: CheckInput;
  readonly state: CheckState;
  readonly beganAt: Date;
  readonly ports: CheckPorts;
}

/** What the looks of one check found. */
export interface Looks {
  /** The path of the goals file that is in force, or why there is none. */
  readonly goalsFile: Result<string, string>;
  readonly pushed: PushedLook;
  readonly worktrees: WorktreeLook;
  /** The starts of agents since the last check. */
  readonly starts: readonly AgentStart[];
  /** What the Lead is shown of the count of what stands still. */
  readonly count: string;
}

/** Have an agent make the report, and keep it: the report's message, or why there is none. */
export async function makeReport(
  { input, state, beganAt, ports }: Turn,
  settings: CheckSettings,
  project: Project,
  { goalsFile, pushed, worktrees, starts, count }: Looks,
): Promise<Result<string, string>> {
  if (!goalsFile.ok) {
    return goalsFile;
  }
  const goal = parseGoal(ports.readText(posix.join(input.checkout, GOAL_FILE)));
  if (!goal.ok) {
    return goal;
  }
  const facts = {
    goalsFile: goalsFile.value,
    goal: goal.value,
    since: looksSince(state, beganAt, settings.minimumWaitMs),
    pushed: pushed.repositories,
    worktrees: worktrees.repositories,
    starts,
  };
  const limitMs = beganAt.getTime() + CHECK_LIMIT_MS - ports.now().getTime();
  const report = await askAgent(input, project, facts, { ...ports, limitMs });
  if (!report.ok) {
    return report;
  }
  const keptIn = keepReport(input.checkout, beganAt, `${report.value}\n`, ports);
  const drift = recordDrift(input.checkout, { text: report.value, keptIn }, ports);
  const seen = { branches: pushed.branches, worktrees: worktrees.marks };
  writeState(input.checkout, afterReport(beganAt, seen, settings.minimumWaitMs), ports);
  return ok(reportMessage(report.value, keptIn, worktrees.unreadable, drift, count));
}

/** The folders of the worktrees that moved, which the agent may read. */
function movedFolders(worktrees: CheckFacts['worktrees']): readonly string[] {
  return worktrees.flatMap((work) => work.worktrees.map((worktree) => worktree.folder));
}

/** Start the agent, which can only read, and read the report from what it printed. */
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

/** Keep a report and remove the oldest; the answer is its path from the checkout's root. */
function keepReport(checkout: string, beganAt: Date, text: string, ports: CheckPorts): string {
  const folder = posix.join(FOLDER, 'reports');
  const keptIn = posix.join(folder, reportName(beganAt));
  ports.writeText(posix.join(checkout, keptIn), text);
  for (const name of reportsToRemove(ports.list(posix.join(checkout, folder)))) {
    ports.remove(posix.join(checkout, folder, name));
  }
  return keptIn;
}

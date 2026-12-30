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
import type { Project } from './clones.js';
import type { Count } from './count.js';
import { findGoalsFile } from './goals.js';
import { lookContext } from './look.js';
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
  readonly pushed: PushedLook;
  readonly worktrees: WorktreeLook;
  readonly count: Count;
}

/** Have an agent make the report, and keep it: the report's message, or why there is none. */
export async function makeReport(
  { input, state, beganAt, ports }: Turn,
  settings: CheckSettings,
  project: Project,
  { pushed, worktrees, count }: Looks,
): Promise<Result<string, string>> {
  const context = lookContext(input, beganAt, ports);
  const goalsFile = await findGoalsFile(project.records, settings.goals, context);
  if (!goalsFile.ok) {
    return goalsFile;
  }
  const facts = {
    goalsFile: goalsFile.value,
    since: looksSince(state, beganAt, settings.minimumWaitMs),
    pushed: pushed.repositories,
    worktrees: worktrees.repositories,
  };
  const limitMs = beganAt.getTime() + CHECK_LIMIT_MS - ports.now().getTime();
  const report = await askAgent(input, project, facts, { ...ports, limitMs });
  if (!report.ok) {
    return report;
  }
  const keptIn = keepReport(input.checkout, beganAt, report.value, ports);
  const seen = {
    branches: pushed.branches,
    worktrees: worktrees.marks,
    standing: state.standing,
  };
  writeState(input.checkout, afterReport(beganAt, seen, settings.minimumWaitMs), ports);
  return ok(reportMessage(report.value, keptIn, worktrees.unreadable, count.words));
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

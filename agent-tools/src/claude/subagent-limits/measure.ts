/**
 * How long each subagent of a session has run, and which are over the limits of their type.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { CheckPorts } from '../alignment-check/ports.js';
import { agentFolderOf, agentIdsIn, metaOf, transcriptOf } from './agent-files.js';
import { endingsOf } from './endings.js';
import { type AgentRun, lastRunOf } from './last-run.js';
import type { EachLine } from './lines.js';
import { limitsOf } from './settings.js';
import { type AgentTranscript, readAgent, readEnds } from './transcript.js';

/** What the measure takes from the computer. */
export type MeasurePorts = Pick<CheckPorts, 'now' | 'readText' | 'list'> & {
  readonly eachLine: EachLine;
};

/** Who a subagent is. */
export interface AgentName {
  readonly id: string;
  /** What whoever started it called its job. */
  readonly label: string | undefined;
}

/** One subagent, and its present run. */
export interface SubagentMeasure extends AgentName {
  /** The name of its definition, which sets its limits. */
  readonly type: string | undefined;
  /** The subagent that started it; `undefined` where the main session did. */
  readonly starter: AgentName | undefined;
  readonly isRunning: boolean;
  /** When its present run started, in Unix milliseconds. With its id, this names the run. */
  readonly startedAt: number;
  /** From the message that last started it to now or, where it has ended, to its last row. */
  readonly minutes: number;
  readonly turns: number;
  /** Since its last row. */
  readonly silentMinutes: number;
  /** The tool call that it is in, of several the first. */
  readonly openCall: { readonly text: string; readonly minutes: number } | undefined;
  /** The last work that it put in the background, or else its last call. */
  readonly lastStarted: string | undefined;
}

const MINUTE_MS = 60_000;

/**
 * How many lines with nothing known in them show that the host has changed its rows. A new transcript
 * may open with several rows of other kinds, and end in half a row; that of an agent that has run for
 * minutes has more lines than this.
 */
const LINES_TO_JUDGE = 20;

/**
 * Measure every subagent of a session, the ended ones too.
 *
 * @param transcript - The whole path of the session's own transcript, as a hook is given it.
 * @returns The agents, or in plain words which file could not be read or understood.
 */
export function measureSubagents(
  transcript: string,
  ports: MeasurePorts,
): Result<readonly SubagentMeasure[], string> {
  const main = readEnds(transcript, ports.eachLine);
  if (main === undefined) {
    return err(`the session's transcript cannot be read: ${transcript}`);
  }
  const folder = agentFolderOf(transcript);
  const agents = new Map<string, AgentTranscript>();
  for (const id of agentIdsIn(folder, ports)) {
    const agent = agentAt(transcriptOf(folder, id), ports);
    if (!agent.ok) {
      return agent;
    }
    agents.set(id, agent.value);
  }
  const all = [main, ...agents.values()];
  const endings = endingsOf(
    all.flatMap(({ noticed }) => noticed),
    all.flatMap(({ stops }) => stops),
  );
  const now = ports.now().getTime();
  return ok(
    [...agents].flatMap(([id, { moments }]) => {
      const run = lastRunOf(moments, endings.get(id) ?? []);
      return run === undefined ? [] : [{ ...whoIs(folder, id, ports), ...measureOf(run, now) }];
    }),
  );
}

function agentAt(path: string, ports: MeasurePorts): Result<AgentTranscript, string> {
  const agent = readAgent(path, ports.eachLine);
  if (agent === undefined) {
    return err(`a subagent's transcript cannot be read: ${path}`);
  }
  // Passed over in silence, such an agent could hang and nobody would be told.
  return agent.moments.length === 0 && agent.lines >= LINES_TO_JUDGE
    ? err(
        `no row of a subagent's transcript is in a known form: ${path}. Compare its rows with the schemas in agent-tools/src/claude/subagent-limits/rows.ts`,
      )
    : ok(agent);
}

/** The agents that run and have passed a limit of their type. One that has only reached it has not. */
export function overLimits(agents: readonly SubagentMeasure[]): readonly SubagentMeasure[] {
  return agents.filter(({ isRunning, minutes, turns, type }) => {
    const limits = limitsOf(type);
    return isRunning && (minutes > limits.minutes || turns > limits.turns);
  });
}

type Identity = Pick<SubagentMeasure, 'id' | 'label' | 'type' | 'starter'>;

function whoIs(folder: string, id: string, ports: MeasurePorts): Identity {
  const { agentType: type, description: label, parentAgentId: parent } = metaOf(folder, id, ports);
  const starter =
    parent === undefined
      ? undefined
      : { id: parent, label: metaOf(folder, parent, ports).description };
  return { id, label, type, starter };
}

function measureOf(run: AgentRun, now: number): Omit<SubagentMeasure, keyof Identity> {
  const [open] = run.open;
  const started = run.lastInBackground ?? run.lastCall;
  return {
    isRunning: !run.hasEnded,
    startedAt: run.startedAt,
    minutes: minutesBetween(run.startedAt, run.hasEnded ? run.lastAt : now),
    turns: run.turns.size,
    silentMinutes: minutesBetween(run.lastAt, now),
    openCall: open && { text: open.call.shown, minutes: minutesBetween(open.since, now) },
    lastStarted: started?.shown,
  };
}

function minutesBetween(from: number, to: number): number {
  return Math.max(0, Math.floor((to - from) / MINUTE_MS));
}

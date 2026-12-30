/**
 * How long each subagent of a session has run, and which are over the limits of their type.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import type { CheckPorts } from '../alignment-check/ports.js';
import { agentFolderOf, agentIdsIn, metaOf, transcriptOf } from './agent-files.js';
import { endingsOf } from './endings.js';
import { type AgentRun, lastRunOf } from './last-run.js';
import { momentsOf, type ToolCall } from './rows.js';
import { limitsOf } from './settings.js';

/** What the measure takes from the computer. */
export type MeasurePorts = Pick<CheckPorts, 'now' | 'readText' | 'list'>;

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

/** How much of a call is shown. */
const CALL_LENGTH = 120;

const commandSchema = z.object({ command: z.string() });

/**
 * Measure every subagent of a session, the ended ones too.
 *
 * @param transcript - The whole path of the session's own transcript, as a hook is given it.
 * @returns The agents, or in plain words which file could not be read.
 */
export function measureSubagents(
  transcript: string,
  ports: MeasurePorts,
): Result<readonly SubagentMeasure[], string> {
  const main = ports.readText(transcript);
  if (main === undefined) {
    return err(`the session's transcript cannot be read: ${transcript}`);
  }
  const folder = agentFolderOf(transcript);
  const transcripts = new Map<string, string>();
  for (const id of agentIdsIn(folder, ports)) {
    const path = transcriptOf(folder, id);
    const text = ports.readText(path);
    if (text === undefined) {
      return err(`a subagent's transcript cannot be read: ${path}`);
    }
    transcripts.set(id, text);
  }
  const endings = endingsOf([main, ...transcripts.values()]);
  const now = ports.now().getTime();
  return ok(
    [...transcripts].flatMap(([id, text]) => {
      const run = lastRunOf(momentsOf(text), endings.get(id) ?? []);
      return run === undefined ? [] : [{ ...whoIs(folder, id, ports), ...measureOf(run, now) }];
    }),
  );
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
    minutes: minutesBetween(run.startedAt, run.hasEnded ? run.lastAt : now),
    turns: run.turns.size,
    silentMinutes: minutesBetween(run.lastAt, now),
    openCall: open && { text: shown(open.call), minutes: minutesBetween(open.since, now) },
    lastStarted: started && shown(started),
  };
}

function minutesBetween(from: number, to: number): number {
  return Math.max(0, Math.floor((to - from) / MINUTE_MS));
}

/** The beginning of a call, on one line: a shell command as it stands, any other input as JSON. */
function shown({ name, input }: ToolCall): string {
  const command = commandSchema.safeParse(input).data?.command ?? JSON.stringify(input);
  return `${name} ${command}`.replaceAll(/\s+/gu, ' ').slice(0, CALL_LENGTH);
}

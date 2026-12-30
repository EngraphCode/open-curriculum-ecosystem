/**
 * How long each subagent of a session has run, and which are over the limits.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import type { CheckPorts } from '../alignment-check/ports.js';
import { endingsOf } from './endings.js';
import { type AgentRun, lastRunOf } from './last-run.js';
import { hostTextsOf, momentsOf, type ToolCall } from './rows.js';
import type { SubagentLimits } from './settings.js';

/** What the measure takes from the computer. */
export type MeasurePorts = Pick<CheckPorts, 'now' | 'readText' | 'list'>;

/** One subagent, and its present run. */
export interface SubagentMeasure {
  readonly id: string;
  /** What whoever started it called its job. */
  readonly label: string | undefined;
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

/** An agent's transcript, straight in the folder: the agents of a workflow lie deeper, and do not count. */
const AGENT_FILE = /^agent-([\w-]+)\.jsonl$/u;

const metaSchema = z.object({ description: z.string() });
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
  const folder = `${transcript.replace(/\.jsonl$/u, '')}/subagents`;
  const transcripts = new Map<string, string>();
  for (const name of ports.list(folder)) {
    const id = AGENT_FILE.exec(name)?.[1];
    if (id !== undefined) {
      const text = ports.readText(`${folder}/${name}`);
      if (text === undefined) {
        return err(`a subagent's transcript cannot be read: ${folder}/${name}`);
      }
      transcripts.set(id, text);
    }
  }
  // An agent's end is told to whoever started it, and that may be another agent.
  const endings = endingsOf([main, ...transcripts.values()].flatMap(hostTextsOf));
  const now = ports.now().getTime();
  return ok(
    [...transcripts].flatMap(([id, text]) => {
      const run = lastRunOf(momentsOf(text), endings.get(id) ?? []);
      const label = labelOf(ports.readText(`${folder}/agent-${id}.meta.json`));
      return run === undefined ? [] : [{ id, label, ...measureOf(run, now) }];
    }),
  );
}

/** The agents that run and have passed a limit. One that has only reached it has not. */
export function overLimits(
  agents: readonly SubagentMeasure[],
  limits: SubagentLimits,
): readonly SubagentMeasure[] {
  return agents.filter(
    ({ isRunning, minutes, turns }) =>
      isRunning && (minutes > limits.minutes || turns > limits.turns),
  );
}

function measureOf(run: AgentRun, now: number): Omit<SubagentMeasure, 'id' | 'label'> {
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

function labelOf(meta: string | undefined): string | undefined {
  return metaSchema.safeParse(parseJsonLine(meta ?? '')).data?.description;
}

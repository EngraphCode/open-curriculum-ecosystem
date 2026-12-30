/**
 * One look at the subagents of a session, and what it has to tell whoever started them.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import type { CheckPorts } from '../alignment-check/ports.js';
import {
  measureSubagents,
  type MeasurePorts,
  overLimits,
  type SubagentMeasure,
} from './measure.js';
import { limitsReport } from './report.js';
import { BETWEEN_LOOKS_MS, limitsOf } from './settings.js';

/** What a look takes from the computer. */
export type LookPorts = MeasurePorts & Pick<CheckPorts, 'writeText' | 'alone'>;

/** What a look tells: a message, `undefined` for nothing, or why the event could not be used. */
export type LookResult = Result<string | undefined, string>;

/** Of a subagent's own event too, the transcript is that of the main session. */
const payloadSchema = z.object({
  session_id: z.string().regex(/^[\w-]+$/u),
  transcript_path: z.string(),
});

/** One telling: of which run of which agent, and when, in Unix milliseconds. */
const tellingSchema = z.object({ id: z.string(), startedAt: z.number(), at: z.number() });

type Telling = z.output<typeof tellingSchema>;

/** What one look leaves for the next, a file for each session. */
const stateSchema = z.object({
  lookedAt: z.number(),
  /** The last telling of each run that was over a limit at the last look. One in an older form is none. */
  told: z.array(tellingSchema).catch([]),
  /** Why the last look failed, which was told too. */
  failure: z.string().optional(),
});

type State = z.output<typeof stateSchema>;

const MINUTE_MS = 60_000;

const NO_STATE: State = { lookedAt: 0, told: [] };

/**
 * Look where the last look is long enough ago.
 *
 * @param payload - The hook's payload, as text.
 * @param checkout - The whole path of the checkout that the session runs in.
 */
export function lookAtEvent(payload: string, checkout: string, ports: LookPorts): LookResult {
  return lookFor(payload, checkout, ports, isDue);
}

/** Look whenever the last look was: for the time at which an agent reaches its limit. */
export function lookAtLimit(payload: string, checkout: string, ports: LookPorts): LookResult {
  return lookFor(payload, checkout, ports, () => true);
}

function lookFor(
  payload: string,
  checkout: string,
  ports: LookPorts,
  mayLook: (path: string, ports: LookPorts) => boolean,
): LookResult {
  const event = payloadSchema.safeParse(parseJsonLine(payload));
  if (!event.success) {
    return err(
      'subagent-limits: the hook was given no session_id and transcript_path. Compare its payload with https://code.claude.com/docs/en/hooks, and mend payloadSchema in agent-tools/src/claude/subagent-limits/look.ts.',
    );
  }
  const path = `${checkout}/.claude/logs/subagent-limits/${event.data.session_id}.json`;
  return ok(mayLook(path, ports) ? look(event.data.transcript_path, path, ports) : undefined);
}

/** Whether a look is due. The one that is told so has taken it: its time is written at once. */
function isDue(path: string, ports: LookPorts): boolean {
  let due = false;
  ports.alone(`${path}.lock`, () => {
    const state = readState(path, ports);
    const now = ports.now().getTime();
    // A time ahead, by a clock that was set back, is no reason to wait.
    due = Math.abs(now - state.lookedAt) >= BETWEEN_LOOKS_MS;
    if (due) {
      writeState(path, { ...state, lookedAt: now }, ports);
    }
  });
  return due;
}

function look(transcript: string, path: string, ports: LookPorts): string | undefined {
  const measured = measureSubagents(transcript, ports);
  const over = measured.ok ? overLimits(measured.value) : [];
  const failure = measured.ok ? undefined : measured.error;
  // Where another process holds the lock, all is told: twice is better than never.
  let before = NO_STATE;
  const now = ports.now().getTime();
  ports.alone(`${path}.lock`, () => {
    before = readState(path, ports);
    const told = measured.ok
      ? over.map((agent) => lastTelling(agent, before.told, now) ?? tellingOf(agent, now))
      : before.told;
    writeState(path, { lookedAt: now, told, failure }, ports);
  });
  if (failure !== undefined) {
    return failure === before.failure ? undefined : failed(failure);
  }
  return reportOf(over.filter((agent) => lastTelling(agent, before.told, now) === undefined));
}

/**
 * The telling that still holds for an agent's present run. After another whole limit of minutes of its
 * type it holds no longer: the message may have been lost, and the agent still hangs.
 */
function lastTelling(
  { id, startedAt, type }: SubagentMeasure,
  told: readonly Telling[],
  now: number,
): Telling | undefined {
  const again = limitsOf(type).minutes * MINUTE_MS;
  return told.find(
    (telling) =>
      telling.id === id && telling.startedAt === startedAt && Math.abs(now - telling.at) < again,
  );
}

function tellingOf({ id, startedAt }: SubagentMeasure, at: number): Telling {
  return { id, startedAt, at };
}

function reportOf(agents: readonly SubagentMeasure[]): string | undefined {
  return agents.length === 0 ? undefined : limitsReport(agents);
}

function failed(why: string): string {
  return `The check on how long your subagents run failed: ${why}. Until it is mended, look at your running agents yourself. See "Subagent limits" in .agent/hooks/README.md.\n`;
}

function readState(path: string, ports: LookPorts): State {
  return stateSchema.safeParse(parseJsonLine(ports.readText(path) ?? '')).data ?? NO_STATE;
}

function writeState(path: string, state: State, ports: LookPorts): void {
  ports.writeText(path, `${JSON.stringify(state)}\n`);
}

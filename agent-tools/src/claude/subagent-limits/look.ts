/**
 * One look at the subagents of a session, and what it has to tell whoever started them.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import type { CheckPorts } from '../alignment-check/ports.js';
import { measureSubagents, overLimits, type SubagentMeasure } from './measure.js';
import { limitsReport } from './report.js';
import { BETWEEN_LOOKS_MS, SUBAGENT_LIMITS } from './settings.js';

/** What a look takes from the computer. */
export type LookPorts = Pick<CheckPorts, 'now' | 'readText' | 'list' | 'writeText' | 'alone'>;

/** What a look tells: a message, `undefined` for nothing, or why the event could not be used. */
export type LookResult = Result<string | undefined, string>;

/** Of a subagent's own event too, the transcript is that of the main session. */
const payloadSchema = z.object({
  session_id: z.string().regex(/^[\w-]+$/u),
  transcript_path: z.string(),
});

/** What one look leaves for the next, a file for each session. */
const stateSchema = z.object({
  lookedAt: z.number(),
  /** The agents that were over a limit at the last look, all of them told. */
  told: z.array(z.string()),
  /** Why the last look failed, which was told too. */
  failure: z.string().optional(),
});

type State = z.output<typeof stateSchema>;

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

/** Look whenever the last look was: for the one time at which an agent reaches the limit. */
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
  const over = measured.ok ? overLimits(measured.value, SUBAGENT_LIMITS) : [];
  const failure = measured.ok ? undefined : measured.error;
  // Where another process holds the lock, all is told: twice is better than never.
  let before = NO_STATE;
  ports.alone(`${path}.lock`, () => {
    before = readState(path, ports);
    // An agent that is no longer over leaves the list, so that its next run can be told of.
    const told = measured.ok ? over.map(({ id }) => id) : before.told;
    writeState(path, { lookedAt: ports.now().getTime(), told, failure }, ports);
  });
  if (failure !== undefined) {
    return failure === before.failure ? undefined : failed(failure);
  }
  return reportOf(over.filter(({ id }) => !before.told.includes(id)));
}

function reportOf(agents: readonly SubagentMeasure[]): string | undefined {
  return agents.length === 0 ? undefined : limitsReport(agents, SUBAGENT_LIMITS);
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

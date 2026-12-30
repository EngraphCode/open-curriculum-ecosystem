/**
 * The last run of one subagent, from what its transcript holds and what the host said of it.
 *
 * @remarks
 * An agent keeps one transcript however often it is started again, so a run goes from the message that
 * started it to its end. It has ended only on a positive sign: its report was taken, or the host said
 * so. A transcript that no longer moves is no such sign, and neither is a turn that ended.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import type { Moment, ToolCall } from './rows.js';

/** The tool by which a subagent gives its report, and the words of an answer that took it. */
const HAND_BACK = 'SubagentHandback';
const TAKEN = '"success":true';

/** The tools whose work goes on after they have answered. */
const GOES_ON: ReadonlySet<string> = new Set(['Agent', 'Monitor']);

const backgroundInput = z.object({ run_in_background: z.literal(true) });

/** A call that has no answer yet, and since when, in Unix milliseconds. */
export interface OpenCall {
  readonly call: ToolCall;
  readonly since: number;
}

/** One run of an agent. Times are in Unix milliseconds. */
export interface AgentRun {
  readonly startedAt: number;
  /** The time of its last row. */
  readonly lastAt: number;
  readonly hasEnded: boolean;
  /** The ids of its turns. */
  readonly turns: ReadonlySet<string>;
  /** Its calls without an answer, the oldest first. */
  readonly open: readonly OpenCall[];
  readonly lastCall: ToolCall | undefined;
  readonly lastInBackground: ToolCall | undefined;
}

/**
 * Find the last run.
 *
 * @param moments - What happened, in the order of the transcript.
 * @param endings - When the host said that the agent had ended.
 * @returns The run, or `undefined` where nothing has happened yet.
 */
export function lastRunOf(
  moments: readonly Moment[],
  endings: readonly number[],
): AgentRun | undefined {
  let run: AgentRun | undefined;
  for (const moment of moments) {
    const isNew =
      run === undefined || (moment.kind === 'message' && endedBy(run, endings, moment.at));
    run = follow(isNew || run === undefined ? begun(moment.at) : run, moment);
  }
  return run && { ...run, hasEnded: endedBy(run, endings, Number.POSITIVE_INFINITY) };
}

function begun(at: number): AgentRun {
  return {
    startedAt: at,
    lastAt: at,
    hasEnded: false,
    turns: new Set(),
    open: [],
    lastCall: undefined,
    lastInBackground: undefined,
  };
}

/** Whether a run had ended by a time: its report was the last thing in it, or the host said so since. */
function endedBy(run: AgentRun, endings: readonly number[], until: number): boolean {
  return run.hasEnded || endings.some((ending) => ending >= run.lastAt && ending <= until);
}

function follow(run: AgentRun, moment: Moment): AgentRun {
  const moved = { ...run, lastAt: Math.max(run.lastAt, moment.at), hasEnded: false };
  if (moment.kind === 'turn') {
    return withTurn(moved, moment);
  }
  return moment.kind === 'answers' ? withAnswers(moved, moment) : moved;
}

function withTurn(run: AgentRun, moment: Extract<Moment, { kind: 'turn' }>): AgentRun {
  // A new turn begins only when every call of the one before is over, also one cut off with no answer.
  const open = run.turns.has(moment.turn) ? run.open : [];
  return {
    ...run,
    turns: new Set([...run.turns, moment.turn]),
    open: [...open, ...moment.calls.map((call) => ({ call, since: moment.at }))],
    lastCall: moment.calls.at(-1) ?? run.lastCall,
    lastInBackground: moment.calls.findLast(goesOn) ?? run.lastInBackground,
  };
}

function withAnswers(run: AgentRun, moment: Extract<Moment, { kind: 'answers' }>): AgentRun {
  const answered = new Map(moment.answers.map(({ callId, text }) => [callId, text]));
  return {
    ...run,
    hasEnded: run.open.some(
      ({ call }) => call.name === HAND_BACK && answered.get(call.id)?.includes(TAKEN) === true,
    ),
    open: run.open.filter(({ call }) => !answered.has(call.id)),
  };
}

function goesOn(call: ToolCall): boolean {
  return GOES_ON.has(call.name) || backgroundInput.safeParse(call.input).success;
}

/**
 * When a goal alignment check may begin, and what is remembered from one to the next.
 *
 * @remarks
 * The least time between two checks, the minimum wait, comes from the settings.
 *
 * Everything rests on one time, `dueAt`: before it nothing begins. It is moved forward before a
 * check starts, by more than a check may take, so that a second event cannot start another beside
 * it, and a check that was cut off is tried again without anybody's help.
 *
 * @packageDocumentation
 */

import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';

const MINUTE_MS = 60_000;

/** From the end of a check that failed to the next try. */
export const AFTER_FAILURE_MS = 10 * MINUTE_MS;

/**
 * The longest that one check may take, its looks included. It is less than the 960 seconds that the
 * hook is registered with, so that a slow check ends with a line of its own.
 */
export const CHECK_LIMIT_MS = 15 * MINUTE_MS;

/** The most of that time that the looks may take; the agent has the rest. */
export const LOOKS_LIMIT_MS = 4 * MINUTE_MS;

/** How long a check that began holds off the next: longer than the harness lets the hook run. */
const HELD_WHILE_RUNNING_MS = 17 * MINUTE_MS;

/** How late a check must be before a session that is not the Lead's makes it. */
export const LEFT_TO_THE_LEAD_MS = 20 * MINUTE_MS;

/** What stood still of one kind in one repository, as the Lead was last told. */
const toldSchema = z.object({
  repository: z.string(),
  kind: z.enum(['unpushed', 'unproposed', 'idle', 'pull-requests']),
  names: z.array(z.string()),
  /** Whether all of it could be counted. */
  whole: z.boolean(),
});

/** What the Lead was last told of one kind in one repository. */
export type ToldTally = Readonly<z.infer<typeof toldSchema>>;

/** A kind of thing that stands still. */
export type StandingKind = ToldTally['kind'];

const stateSchema = z.object({
  /** Before this time nothing begins. */
  dueAt: z.iso.datetime(),
  /** When the last check that gave a report began. */
  lastCheckAt: z.iso.datetime().optional(),
  /** A digest of all pushed branches, taken as that check began. */
  branches: z.string().optional(),
  /** A digest of each worktree, by its folder, taken as that check began. */
  worktrees: z.record(z.string(), z.string()).optional(),
  /** What the Lead was last told of what stands still. */
  standing: z.array(toldSchema).optional(),
});

/** What is remembered between two events. */
export type CheckState = Readonly<z.infer<typeof stateSchema>>;

/**
 * Read the remembered state.
 *
 * @param text - The state file's text, or `undefined` where there is none.
 * @returns The state, or `undefined` where there is none that can be read, which counts as no
 *   check before.
 */
export function parseState(text: string | undefined): CheckState | undefined {
  return text === undefined ? undefined : stateSchema.safeParse(parseJsonLine(text)).data;
}

/**
 * Whether a check may begin now.
 *
 * @remarks
 * No time that is written here lies further ahead than the minimum wait, or than a check that runs is
 * given. One that does was written by a clock that has since been set back, or under a longer wait, and
 * would hold off every check until then.
 *
 * @param lateByMs - How long the check must have been due already.
 */
export function isDue(
  state: CheckState | undefined,
  now: Date,
  minimumWaitMs: number,
  lateByMs = 0,
): boolean {
  if (state === undefined) {
    return true;
  }
  const wait = Date.parse(state.dueAt) - now.getTime();
  return wait <= -lateByMs || wait > Math.max(minimumWaitMs, HELD_WHILE_RUNNING_MS);
}

/** The state while a look or a check runs: it holds off every other one. */
export function begun(state: CheckState | undefined, now: Date): CheckState {
  return { ...state, dueAt: later(now, HELD_WHILE_RUNNING_MS) };
}

/** The state after a look that found nothing moved, or after settings that could not be used. */
export function afterNoCheck(state: CheckState, beganAt: Date, minimumWaitMs: number): CheckState {
  return { ...state, dueAt: later(beganAt, minimumWaitMs) };
}

/** The state after a check that gave a report. */
export function afterReport(
  beganAt: Date,
  seen: Pick<CheckState, 'branches' | 'worktrees' | 'standing'>,
  minimumWaitMs: number,
): CheckState {
  return {
    dueAt: later(beganAt, minimumWaitMs),
    lastCheckAt: beganAt.toISOString(),
    ...seen,
  };
}

/** The state after a check that gave none: what it should have covered is still to be covered. */
export function afterFailure(state: CheckState, endedAt: Date): CheckState {
  return { ...state, dueAt: later(endedAt, AFTER_FAILURE_MS) };
}

/** The time from which a check looks: the last one that gave a report, or one minimum wait ago. */
export function looksSince(state: CheckState, beganAt: Date, minimumWaitMs: number): Date {
  return state.lastCheckAt === undefined
    ? new Date(beganAt.getTime() - minimumWaitMs)
    : new Date(state.lastCheckAt);
}

function later(from: Date, milliseconds: number): string {
  return new Date(from.getTime() + milliseconds).toISOString();
}

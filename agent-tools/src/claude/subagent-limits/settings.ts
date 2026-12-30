/**
 * How long a subagent may run.
 *
 * @packageDocumentation
 */

/** The most that one run of a subagent may take before whoever started it is told. */
export interface SubagentLimits {
  readonly minutes: number;
  readonly turns: number;
}

/** The human engineer's limits, of 30 December 2026: "any agent over 30m or 25 turns". */
export const SUBAGENT_LIMITS: SubagentLimits = { minutes: 30, turns: 25 };

/** The shortest time between two looks at the events of a session: a look reads every transcript. */
export const BETWEEN_LOOKS_MS = 120_000;

/** From the start of an agent until it is over the limit of minutes, which are counted whole. */
export const UNTIL_OVER_MS = (SUBAGENT_LIMITS.minutes + 1) * 60_000 + 15_000;

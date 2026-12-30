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

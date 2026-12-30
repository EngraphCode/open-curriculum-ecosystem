/**
 * How long a subagent of each type may run.
 *
 * @packageDocumentation
 */

/** The most that one run of a subagent may take before whoever started it is told. */
export interface SubagentLimits {
  readonly minutes: number;
  readonly turns: number;
}

const DEFAULT_LIMITS: SubagentLimits = { minutes: 15, turns: 15 };
const BUILDING_LIMITS: SubagentLimits = { minutes: 30, turns: 25 };
const COORDINATOR_LIMITS: SubagentLimits = { minutes: 50, turns: 50 };

const LIMITS_BY_TYPE: ReadonlyMap<string, SubagentLimits> = new Map([
  ['implementer', BUILDING_LIMITS],
  ['builder', BUILDING_LIMITS],
  ['coordinator', COORDINATOR_LIMITS],
]);

/** Every limit that there is, the shortest first. */
export const ALL_LIMITS: readonly SubagentLimits[] = [
  DEFAULT_LIMITS,
  BUILDING_LIMITS,
  COORDINATOR_LIMITS,
];

/**
 * The limits of a type of agent, by the human engineer's words of 30 December 2026: "we set time and
 * turn limits per agent type, default 15 mins or 15 turns, Coordinators 50 mins or 50 turns". To 30
 * minutes and 25 turns for the agents that build and push he said: "I agree".
 *
 * @param type - The name of the agent's definition, or `undefined` where nothing tells it.
 */
export function limitsOf(type: string | undefined): SubagentLimits {
  return (type === undefined ? undefined : LIMITS_BY_TYPE.get(type)) ?? DEFAULT_LIMITS;
}

/** The shortest time between two looks at the events of a session: a look reads every transcript. */
export const BETWEEN_LOOKS_MS = 120_000;

/** From the start of an agent until it is over its limit of minutes, which are counted whole. */
export function untilOverMs(limits: SubagentLimits): number {
  return (limits.minutes + 1) * 60_000 + 15_000;
}

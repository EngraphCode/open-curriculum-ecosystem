/**
 * The files that the goal gate, the drift lock and the alignment check share, and the form of one
 * line of the first. All stand under the checkout, beside the check's settings, and git ignores them.
 */

/** The one goal that the Lead Coordinator was given, with its plan. */
export const GOAL_FILE = '.claude/logs/alignment-check/goal-in-hand.json';

/** Each start of an agent that the gate judged, one JSON line for each, the newest last. */
export const STARTS_FILE = '.claude/logs/alignment-check/starts.jsonl';

/** The pieces that reports of the check named as drift, with the answer to each. */
export const OPEN_DRIFT_FILE = '.claude/logs/alignment-check/open-drift.json';

/** One start of an agent, as the gate judged it. */
export interface AgentStart {
  /** The ISO time of the start. */
  readonly at: string;
  /** The type of the agent, `Workflow`, or `general-purpose` where none is given. */
  readonly type: string;
  /** What the start says of itself. */
  readonly description: string;
  /** The work plan's file name, or `Goal: <n>`, or nothing. */
  readonly named: string | null;
  /** Whether the gate let it start. */
  readonly allowed: boolean;
}

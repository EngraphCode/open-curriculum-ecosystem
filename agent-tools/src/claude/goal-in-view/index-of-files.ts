/**
 * The files that the goal in view and the alignment check share, and the form of one line of the log of
 * starts. All stand under the checkout, beside the check's settings, and git ignores them.
 */

/** The one goal that the Lead Coordinator was given, with its plan. */
export const GOAL_FILE = '.claude/logs/alignment-check/goal-in-hand.json';

/** Each start of an agent in the Lead's session, one JSON line for each, the newest last. */
export const STARTS_FILE = '.claude/logs/alignment-check/starts.jsonl';

/** One start of an agent. */
export interface AgentStart {
  /** The ISO time of the start. */
  readonly at: string;
  /** The type of the agent, `Workflow`, or `general-purpose` where none is given. */
  readonly type: string;
  /** What the start says of itself. */
  readonly description: string;
}

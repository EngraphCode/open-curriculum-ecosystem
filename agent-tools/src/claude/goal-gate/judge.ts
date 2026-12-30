/**
 * Whether an agent may start: the decision of the gate, from values alone.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GoalInHand } from './goal-in-hand.js';
import type { OpenPiece } from './open-drift.js';
import { checkWorkPlan, type PlanTexts } from './plan-link.js';
import { driftRefusal, goalRefusal, planRefusal } from './refusals.js';
import type { StartCall } from './start-call.js';

/** The agents that check or look up, and do no piece of work: they need no plan. */
const FREE = new Set(['goal-alignment-reporter', 'claude-code-guide', 'web-fetch']);
const FREE_FAMILY = 'cricket-';

/** The agent that writes the plan, which so cannot have one yet. It names the goal. */
const PLANNER = 'planner';

/** What the decision rests on. */
interface Situation {
  readonly goal: Result<GoalInHand | undefined, string>;
  readonly drift: Result<readonly OpenPiece[], string>;
  readonly plans: PlanTexts;
}

/** What a start names, as the log keeps it: a planner names a goal, and every other agent a work plan. */
export function namedBy({ type, goal, workPlan }: StartCall): string | null {
  if (type !== PLANNER) {
    return workPlan ?? null;
  }
  return goal === undefined ? null : `Goal: ${String(goal)}`;
}

/**
 * Judge one start of a session that the gate binds.
 *
 * @returns Nothing where the agent may start, or the words of the refusal.
 */
export function judgeStart(
  start: StartCall,
  { goal, drift, plans }: Situation,
): Result<undefined, string> {
  if (FREE.has(start.type) || start.type.startsWith(FREE_FAMILY)) {
    return ok(undefined);
  }
  const answered = isAnswered(drift);
  return answered.ok ? fitsGoal(start, goal, plans) : answered;
}

/** Whether no drift waits for an answer. */
function isAnswered(drift: Situation['drift']): Result<undefined, string> {
  if (!drift.ok) {
    return err(`${drift.error}. Mend that file, or put it aside, before an agent starts.`);
  }
  return drift.value.length === 0 ? ok(undefined) : err(driftRefusal(drift.value));
}

/** Whether a start is for the goal in hand. */
function fitsGoal(
  start: StartCall,
  goal: Situation['goal'],
  plans: PlanTexts,
): Result<undefined, string> {
  if (!goal.ok) {
    return err(goalRefusal(goal.error));
  }
  if (goal.value === undefined) {
    return isFirstPlanner(start) ? ok(undefined) : err(goalRefusal('no goal is in hand'));
  }
  const fits = start.type === PLANNER ? namesGoal(start, goal.value) : namesWork(start, plans);
  return fits.ok ? fits : err(planRefusal(goal.value, fits.error));
}

/** A goal is set in hand by its plan, so whoever writes that plan starts before it. */
function isFirstPlanner({ type, goal }: StartCall): boolean {
  return type === PLANNER && goal !== undefined;
}

function namesGoal(start: StartCall, { goal }: GoalInHand): Result<undefined, string> {
  return start.goal === goal
    ? ok(undefined)
    : err(`a planner's prompt needs the line "Goal: ${String(goal)}"`);
}

function namesWork({ workPlan }: StartCall, plans: PlanTexts): Result<undefined, string> {
  return workPlan === undefined
    ? err('its prompt needs a line of its own, "Work plan: <file name>.ttl"')
    : checkWorkPlan(plans);
}

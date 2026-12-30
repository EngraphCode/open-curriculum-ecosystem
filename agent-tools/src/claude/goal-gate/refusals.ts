/**
 * The words that a refused start is answered with. They say what to do next, since the rule is met here.
 *
 * @packageDocumentation
 */

import type { GoalInHand } from './goal-in-hand.js';
import type { OpenPiece } from './open-drift.js';

const COMMAND = 'pnpm agent-tools alignment-check';

/** The command that sets the goal in hand. */
export const SET_COMMAND = `${COMMAND} goal set --goal <n> --plan <whole path of the delivery plan> --words "<the human engineer's words>" --at <their time>`;

/** The command that answers a piece of drift, and its three answers. */
export const ANSWER_COMMAND = `${COMMAND} answer --piece <n>, with one of --stopped "<what ended>", --wrong "<what shows it>" or --asked "<the question put to the human engineer>"`;

/** The pieces that wait, one line for each. */
export function pieceLines(pieces: readonly OpenPiece[]): string {
  return pieces
    .map(({ piece, what, serves, report }) => `${String(piece)}. ${what}: ${serves} (${report})`)
    .join('\n');
}

/** The refusal while a piece of drift has no answer. */
export function driftRefusal(pieces: readonly OpenPiece[]): string {
  return [
    'This agent does not start: the alignment check reported drift that has no answer yet.',
    pieceLines(pieces),
    `Act on each piece, then answer it, from the primary checkout: ${ANSWER_COMMAND}.`,
    'Work that was ordered and is not in the plan is "asked": it goes on only once it is in the plan by the answer.',
  ].join('\n');
}

/** The refusal while there is no goal in hand that can be read. */
export function goalRefusal(why: string): string {
  return `This agent does not start: ${why}. A Lead Coordinator works towards one goal, by a plan that is written first: a planner whose prompt has the line "Goal: <n>" may start to write it. Then set the goal, from the primary checkout: ${SET_COMMAND}`;
}

/** The refusal of a start that is not for a work plan of the goal in hand. */
export function planRefusal({ goal, says, plan }: GoalInHand, why: string): string {
  return [
    `This agent does not start: ${why}.`,
    `The goal in hand is goal ${String(goal)}: ${says}`,
    `Its plan is ${plan}, with its work plans in the folder work-plans beside that one's folder.`,
    'If this piece is in the plan, name its work plan. If it is not, it is not to be done now.',
  ].join('\n');
}

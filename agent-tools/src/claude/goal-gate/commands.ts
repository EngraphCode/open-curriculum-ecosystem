/**
 * The acts of the Lead Coordinator on the goal in hand and on open drift, as its commands do them.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { findGoalsFile } from '../alignment-check/goals.js';
import { fetchOrigin, git, lookContext } from '../alignment-check/look.js';
import type { CheckInput, CheckPorts } from '../alignment-check/ports.js';
import { FOLDER, HOW_TO_WRITE, parseSettings, SETTINGS_FILE } from '../alignment-check/settings.js';
import { goalText, parseGoal, sentenceOf, SESSION_CHARACTERS } from './goal-in-hand.js';
import { GOAL_FILE, OPEN_DRIFT_FILE } from './index-of-files.js';
import { openPieces, withoutPiece } from './open-drift.js';
import { checkDeliveryPlan } from './plan-link.js';
import { ANSWER_COMMAND, pieceLines, SET_COMMAND } from './refusals.js';

/** What `goal set` is given. */
export interface GoalRequest {
  readonly goal: number;
  /** The whole path of the delivery plan. */
  readonly plan: string;
  /** The human engineer's words that gave the goal. */
  readonly words: string;
  readonly at: string;
  /** The id of the session that is to work towards it. */
  readonly session: string | undefined;
}

/** The three answers to a piece of drift. That the work was ordered is none of them: it is `asked`. */
export const ANSWERS = ['stopped', 'wrong', 'asked'] as const;

/** One answer. */
export interface Answer {
  readonly piece: number;
  readonly kind: (typeof ANSWERS)[number];
  readonly words: string;
}

/** The sentence of a goal in the goals file in force, or why there is none. */
async function goalInForce(
  goal: number,
  input: CheckInput,
  ports: CheckPorts,
): Promise<Result<string, string>> {
  const settings = parseSettings(ports.readText(posix.join(input.checkout, SETTINGS_FILE)));
  if (!settings.ok) {
    return err(`${settings.error} in ${input.checkout}. ${HOW_TO_WRITE}`);
  }
  const { records, goals } = settings.value;
  const context = lookContext(input, ports.now(), ports);
  const fetched = await fetchOrigin(records, context);
  if (!fetched.ok) {
    return err(`the goals in force could not be fetched: ${fetched.error}`);
  }
  const file = await findGoalsFile(records, goals, context);
  if (!file.ok) {
    return file;
  }
  const text = await git(records, ['show', `origin/main:${file.value}`], context);
  if (!text.ok) {
    return err(`the goals file could not be read: ${text.error}`);
  }
  const says = sentenceOf(text.value, goal);
  return says === undefined
    ? err(`goal ${String(goal)} does not stand in ${file.value}, the goals file in force`)
    : ok(says);
}

/** Set the goal in hand: the words that say so, or why it was not set. */
export async function setGoal(
  request: GoalRequest,
  input: CheckInput,
  ports: CheckPorts,
): Promise<Result<string, string>> {
  const { goal, plan, words, at, session } = request;
  if (session === undefined || session.length < SESSION_CHARACTERS) {
    return err('PRACTICE_AGENT_SESSION_ID_CLAUDE does not name the session that is to work on it');
  }
  const delivery = checkDeliveryPlan(ports.readText(plan));
  if (!delivery.ok) {
    return err(`${plan} is not a delivery plan: ${delivery.error}`);
  }
  const says = await goalInForce(goal, input, ports);
  if (!says.ok) {
    return says;
  }
  const inHand = { goal, says: says.value, plan, words, at };
  const text = goalText({ ...inHand, session: session.slice(0, SESSION_CHARACTERS) });
  if (!text.ok) {
    return text;
  }
  ports.writeText(posix.join(input.checkout, GOAL_FILE), text.value);
  return ok(goalInHandWords(input.checkout, ports));
}

/**
 * The goal in hand, its plan, and the drift that waits for an answer, in plain words.
 *
 * @remarks For `goal show`, and for a session that starts or was compacted.
 */
export function goalInHandWords(
  checkout: string,
  { readText }: Pick<CheckPorts, 'readText'>,
): string {
  const goal = parseGoal(readText(posix.join(checkout, GOAL_FILE)));
  const drift = openPieces(readText(posix.join(checkout, OPEN_DRIFT_FILE)));
  return `${goalWords(goal)}\n${driftWords(drift)}\n`;
}

function goalWords(goal: ReturnType<typeof parseGoal>): string {
  if (!goal.ok || goal.value === undefined) {
    return `${goal.ok ? 'No goal is in hand' : goal.error}. The command that sets one: ${SET_COMMAND}`;
  }
  const { goal: number, says, plan, session, words, at } = goal.value;
  return [
    `The goal in hand is goal ${String(number)}: ${says}`,
    `Its plan: ${plan}`,
    `Given to session ${session} at ${at}, in these words: ${words}`,
    'Work on this goal, by this plan, and on nothing else.',
  ].join('\n');
}

function driftWords(drift: ReturnType<typeof openPieces>): string {
  if (!drift.ok) {
    return `${drift.error}. No agent starts until that file is mended.`;
  }
  return drift.value.length === 0
    ? 'No drift waits for an answer.'
    : `Drift that waits for an answer, and until then no agent starts:\n${pieceLines(drift.value)}\nThe command: ${ANSWER_COMMAND}`;
}

/**
 * Answer a piece of drift. The answer is kept at the end of the report that named the piece.
 *
 * @returns What still waits, or why the piece was not answered.
 */
export function answerDrift(
  { piece, kind, words }: Answer,
  checkout: string,
  ports: CheckPorts,
): Result<string, string> {
  let answered: Result<string, string> = err(
    'another answer is being written; give this one again',
  );
  ports.alone(posix.join(checkout, FOLDER, 'open-drift-lock'), () => {
    const file = posix.join(checkout, OPEN_DRIFT_FILE);
    const after = withoutPiece(ports.readText(file), piece);
    if (!after.ok) {
      answered = after;
      return;
    }
    const { what, report } = after.value.piece;
    const kept = posix.join(checkout, report);
    const line = `Answer to piece ${String(piece)} (${what}), ${ports.now().toISOString()}, ${kind}: ${words}`;
    ports.writeText(kept, `${(ports.readText(kept) ?? '').trimEnd()}\n${line}\n`);
    ports.writeText(file, after.value.text);
    answered = ok(goalInHandWords(checkout, ports));
  });
  return answered;
}

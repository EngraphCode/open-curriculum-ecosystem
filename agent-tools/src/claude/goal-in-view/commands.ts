/**
 * How the Lead Coordinator sets the goal in hand.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import { findGoalsFile } from '../alignment-check/goals.js';
import { fetchOrigin, git, lookContext } from '../alignment-check/look.js';
import type { CheckInput, CheckPorts } from '../alignment-check/ports.js';
import { HOW_TO_WRITE, parseSettings, SETTINGS_FILE } from '../alignment-check/settings.js';
import { goalText, sentenceOf, SESSION_CHARACTERS } from './goal-in-hand.js';
import { GOAL_FILE } from './index-of-files.js';
import { viewWords } from './view.js';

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
  if (ports.readText(plan) === undefined) {
    return err(`there is no file ${plan} that can be read`);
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
  return ok(viewWords(input.checkout, ports));
}

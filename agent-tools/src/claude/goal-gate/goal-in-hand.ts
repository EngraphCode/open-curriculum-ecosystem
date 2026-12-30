/**
 * The one goal that the Lead Coordinator was given to work towards, as its file holds it.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';
import { z } from 'zod';

import { parseJsonLine } from '../../core/parse-json-line.js';
import { GOAL_FILE } from './index-of-files.js';

/** How many characters of a session's id name it, as in a claim. */
export const SESSION_CHARACTERS = 6;

const goalSchema = z.strictObject({
  goal: z.number().int().positive(),
  /** The goal's own sentence, from the goals file in force. */
  says: z.string().min(1),
  /** The whole path of the delivery plan that carries the goal. */
  plan: z.string().refine((path) => posix.isAbsolute(path), 'a whole path'),
  /** The first characters of the id of the session that works towards it. */
  session: z.string().length(SESSION_CHARACTERS),
  /** The words with which the human engineer gave the goal. */
  words: z.string().min(1),
  /** The time of those words. */
  at: z.iso.datetime({ offset: true }),
});

/** The goal in hand. */
export type GoalInHand = Readonly<z.infer<typeof goalSchema>>;

/** Read the goal in hand: `undefined` where there is no file, or in plain words what is wrong with it. */
export function parseGoal(text: string | undefined): Result<GoalInHand | undefined, string> {
  if (text === undefined) {
    return ok(undefined);
  }
  const parsed = goalSchema.safeParse(parseJsonLine(text));
  return parsed.success ? ok(parsed.data) : err(`${GOAL_FILE} does not have the form expected`);
}

/** Write the goal in hand, or name the entries that do not have the form of one. */
export function goalText(goal: GoalInHand): Result<string, string> {
  const parsed = goalSchema.safeParse(goal);
  return parsed.success
    ? ok(`${JSON.stringify(parsed.data, undefined, 2)}\n`)
    : err(
        `these do not have the form expected: ${parsed.error.issues.map(({ path }) => path.join('.')).join(', ')}`,
      );
}

/**
 * The sentence of a goal in a goals file, where each goal is a numbered line in a fenced block.
 *
 * @returns The sentence without its marks of emphasis, or `undefined` where no such goal stands there.
 */
export function sentenceOf(goalsFile: string, goal: number): string | undefined {
  const start = `${String(goal)}. `;
  let fenced = false;
  for (const line of goalsFile.split('\n')) {
    if (line.startsWith('```')) {
      fenced = !fenced;
    } else if (fenced && line.startsWith(start)) {
      return line.slice(start.length).replaceAll('**', '').trim();
    }
  }
  return undefined;
}

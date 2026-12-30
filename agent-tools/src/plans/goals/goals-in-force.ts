/**
 * The goals that are in force, as the command prints them.
 *
 * @packageDocumentation
 */

import type { Row } from '@oaknational/graph-validate';
import { ok, type Result } from '@oaknational/result';

import { badRow, textOf, type AnswerError, type Origins } from '../answer-rows.js';
import { fileOf } from '../places.js';
import { onOneLine, section } from '../print.js';

/** One statement of what a goal in force wants. */
export interface GoalInForce {
  /** The file of the set, as `<repository>/<path>`. */
  readonly file: string;
  /** The time of the human engineer's signature. */
  readonly since: string;
  readonly goal: string;
  readonly place: string;
  readonly text: string;
  /** Whether the human engineer has accepted that this goal is complete. */
  readonly isEnded: boolean;
}

/** Read one statement from a row, or say that the query lacks something. */
export function readGoalInForce(row: Row, origins: Origins): Result<GoalInForce, AnswerError> {
  const origin = origins.get(textOf(row, 'set') ?? '');
  const since = textOf(row, 'since');
  const goal = textOf(row, 'goal');
  const place = textOf(row, 'place');
  const text = textOf(row, 'text');
  return origin === undefined ||
    since === undefined ||
    goal === undefined ||
    place === undefined ||
    text === undefined
    ? badRow('goals-in-force.rq', 'no ?set of this run, or no ?since, ?goal, ?place or ?text')
    : ok({
        file: fileOf(origin),
        since,
        goal,
        place,
        text,
        isEnded: textOf(row, 'isEnded') === 'true',
      });
}

/** Print each goal with its statements, which come in their order. Nothing is printed where no set is in force. */
export function printGoalsInForce(statements: readonly GoalInForce[]): readonly string[] {
  const [first] = statements;
  if (first === undefined) {
    return [];
  }
  const goals = new Map(statements.map((one) => [one.goal, one]));
  const lines = [...goals.values()].map(({ goal, place, isEnded }) => {
    const says = statements.filter((one) => one.goal === goal).map(({ text }) => text);
    return onOneLine(`- ${place}. ${says.join(' ')}${isEnded ? ' (accepted as complete)' : ''}`);
  });
  return section(onOneLine(`Goals in force since ${first.since}, in ${first.file}`), lines);
}

/**
 * What the commands on the goal in hand are typed with, read into what they do.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import { parseFlags } from '../../core/parse-flags.js';
import { ANSWERS, type Answer, type GoalRequest } from './commands.js';

const text = { type: 'string' } as const;
const WHOLE_NUMBER = /^[1-9]\d*$/u;

function isSaid(value: string | undefined): value is string {
  return value !== undefined && value.trim() !== '';
}

/** Read the arguments of `goal set`, or say what is wrong with them. */
export function readGoalArguments(
  args: readonly string[],
): Result<Omit<GoalRequest, 'session'>, string> {
  const options = { goal: text, plan: text, words: text, at: text };
  const flags = parseFlags({ args: [...args], options, strict: true, allowPositionals: false });
  if (!flags.ok) {
    return err(flags.error.message);
  }
  const { goal, plan, words, at } = flags.value;
  if (!isSaid(goal) || !WHOLE_NUMBER.test(goal)) {
    return err('goal set needs --goal, a whole number');
  }
  return isSaid(plan) && isSaid(words) && isSaid(at)
    ? ok({ goal: Number(goal), plan, words, at })
    : err('goal set needs --plan, --words and --at too, and none may be empty');
}

/** Read the arguments of `answer`, or say what is wrong with them. */
export function readAnswerArguments(args: readonly string[]): Result<Answer, string> {
  const options = { piece: text, stopped: text, wrong: text, asked: text };
  const flags = parseFlags({ args: [...args], options, strict: true, allowPositionals: false });
  if (!flags.ok) {
    return err(flags.error.message);
  }
  const { piece } = flags.value;
  if (!isSaid(piece) || !WHOLE_NUMBER.test(piece)) {
    return err('answer needs --piece, the number of a piece');
  }
  const given = ANSWERS.flatMap((kind) => {
    const words = flags.value[kind];
    return words === undefined ? [] : [{ kind, words }];
  });
  const [answer] = given;
  return given.length === 1 && answer !== undefined && isSaid(answer.words)
    ? ok({ piece: Number(piece), ...answer })
    : err('answer needs one of --stopped, --wrong and --asked, with its words');
}

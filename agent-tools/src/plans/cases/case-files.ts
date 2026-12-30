/**
 * The files of a case, by what they are: plans, records and goals. The base set has no goals, so a case
 * that is about goals writes its own.
 *
 * @packageDocumentation
 */

import type { GoalFile } from '../goals/read-goals.js';
import { stampGoals } from '../goals/stamp-goals.js';
import { toPlanText } from './stamp-case.js';

/** The files of a case, by `<repository>/<path>`. */
interface FilesOfCase {
  readonly plans: Map<string, string>;
  readonly records: Map<string, string>;
  readonly goals: Map<string, string>;
}

/** Whether a text is that of a file of goals, which no page of a plan is. */
const isGoals = (text: string): boolean => /\ba plan:GoalSet\b/u.test(text);

/** The files of goals, with each mark that waits written. One that cannot be stamped stays, for the check to say so. */
export const goalFiles = (goals: ReadonlyMap<string, string>): readonly GoalFile[] =>
  [...goals].map(([file, text]) => {
    const stamped = stampGoals(text);
    return toPlanText(file, stamped.ok ? stamped.value : text);
  });

/** The files among which a file of the set stands, or those of the records where it is in none. */
export const filesWith = (
  { plans, goals, records }: FilesOfCase,
  file: string,
): Map<string, string> => [plans, goals].find((files) => files.has(file)) ?? records;

/** What a request says that it is. It comes from a register, and is no plan. */
const REQUEST = /^type: Request$/mu;

/** Among which files of the set a new one belongs, by what it says that it is. */
export function filesFor(
  { plans, goals, records }: FilesOfCase,
  text: string,
): Map<string, string> {
  const others = REQUEST.test(text) ? records : plans;
  return isGoals(text) ? goals : others;
}

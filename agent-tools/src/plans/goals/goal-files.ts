/**
 * Where the files of goals stand: in the folder `goals/` beside the folders of the levels, one file for
 * each set, named by its day.
 *
 * @packageDocumentation
 */

import { isTurtle } from '../turtle-page.js';

/** The folder of goals, from the folder of plans. */
const GOALS_FOLDER = 'goals/';

/** The day of the set, with a letter where it is a later one of that day. */
const NAMED_BY_DAY = /(?:^|\/)goals\/\d{4}-\d{2}-\d{2}(?:-[a-z])?\.ttl$/u;

/**
 * Whether a file is one of goals, by its place. What is no Turtle there is judged as anything else in
 * the folder of plans is.
 *
 * @param plansFolder - the folder of plans, ended by `/`, or nothing where the path is from there
 */
export const isGoalFile = (file: string, plansFolder = ''): boolean =>
  file.startsWith(`${plansFolder}${GOALS_FOLDER}`) && isTurtle(file);

/** Whether a file of goals has the name that it should. */
export const isNamedByDay = (file: string): boolean => NAMED_BY_DAY.test(file);

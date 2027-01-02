/**
 * The files of goals that main had, each as it stood there.
 *
 * @packageDocumentation
 */

import { map, type Result } from '@oaknational/result';

import type { CouldNotRunError } from '../command-result.js';
import { textsThen, type Past } from '../main-files.js';
import { isGoalFile } from './goal-files.js';
import type { GoalFileThen } from './read-goals.js';

/**
 * Read the files of goals of one commit of main, in the folder where those of today stand.
 *
 * @param plansFolder - the folder of plans, from the top of the checkout, ended by `/`
 */
export function goalsThen(
  past: Past,
  repository: string,
  plansFolder: string,
): Result<readonly GoalFileThen[], CouldNotRunError> {
  const files = [...past.files.keys()].filter((file) => isGoalFile(file, plansFolder));
  return map(textsThen(past, files), (texts) =>
    [...texts].map(([path, text]) => ({
      repository,
      path,
      text,
      stood: past.stood,
      isGone: past.gone.has(path),
    })),
  );
}

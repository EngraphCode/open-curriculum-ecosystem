/**
 * The files of goals that main had, each as it stood there.
 *
 * @packageDocumentation
 */

import { map, type Result } from '@oaknational/result';

import type { CouldNotRunError } from '../command-result.js';
import { textsThen, type Past } from '../main-files.js';
import { speaksOfPlans } from '../turtle-page.js';
import { isGoalFile, isNamedByDay } from './goal-files.js';
import type { GoalFile } from './read-goals.js';

/** Where the plans stand today, and what of main is left out. */
interface Places {
  readonly repository: string;
  /** The folder of plans, from the top of the checkout, ended by `/`. */
  readonly plansFolder: string;
  /** The folders that the lists of main leave out. */
  readonly notRead: readonly string[];
}

/**
 * Read the files of goals of one commit of main, wherever they stood: the folder of plans may have moved
 * since, and a changed goal must not go unseen with it. Outside today's folder a file is known by its name
 * and by its terms.
 */
export function goalsThen(
  past: Past,
  { repository, plansFolder, notRead }: Places,
): Result<readonly GoalFile[], CouldNotRunError> {
  const isInFolder = (file: string): boolean => isGoalFile(file, plansFolder);
  const isElsewhere = (file: string): boolean =>
    isNamedByDay(file) && !notRead.some((folder) => file.startsWith(folder));
  const files = [...past.files.keys()].filter((file) => isInFolder(file) || isElsewhere(file));
  return map(textsThen(past, files), (texts) =>
    [...texts]
      .filter(([path, text]) => isInFolder(path) || speaksOfPlans(text))
      .map(([path, text]) => ({ repository, path, text })),
  );
}

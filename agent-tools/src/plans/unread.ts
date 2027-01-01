/**
 * The files of plans that cannot be read as one, gathered so that one run names them all, and goes on
 * with the others.
 *
 * @packageDocumentation
 */

import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, TextFile } from './file-system.js';

/** A file that cannot be read as a plan, by its path, and why. */
export interface Unread {
  readonly path: string;
  readonly error: CouldNotRunError;
  /** Where a file of main is today, where it was moved since. */
  readonly pathNow?: string;
}

/** The same, with whose it is. */
export interface UnreadIn extends Unread {
  readonly repository: string;
  /** The id that the plan had on main, or that stands in it now, where one is known. */
  readonly idBefore?: string;
}

/** The files that were read, and those that cannot be. */
export interface ReadFiles {
  readonly files: readonly PlanFile[];
  readonly unread: readonly Unread[];
}

/** The same for a folder of plans, which may hold goals too. */
export interface FolderRead extends ReadFiles {
  /** The files of goals, which are no plans. */
  readonly goals: readonly TextFile[];
}

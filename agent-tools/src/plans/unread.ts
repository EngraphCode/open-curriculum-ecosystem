/**
 * The files of plans that cannot be read as one, gathered so that one run names them all, and goes on
 * with the others.
 *
 * @packageDocumentation
 */

import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, ReadError, TextFile } from './file-system.js';

/** A file that cannot be read as a plan, by its path, and why. */
export interface Unread {
  readonly path: string;
  readonly error: CouldNotRunError;
  /** What stands in it, as far as that can be had, for the ids in it. */
  readonly text?: string;
  /** Where a file of main is today, where it was moved since. */
  readonly pathNow?: string;
}

/** Say of a file that the disk does not give as text what it is, with what of its text is whole. */
export const asUnread = (
  path: string,
  error: ReadError,
): Unread & { readonly error: ReadError } => ({
  path,
  error,
  ...(error.textInPart !== undefined && { text: error.textInPart }),
});

/** The same, with whose it is. */
export interface UnreadIn extends Unread {
  readonly repository: string;
  /** Its path from the folder of plans, as the rules are told that of a plan. */
  readonly pathInGraph?: string;
  /** The id that stands in it now, or where none does the one that the plan had on main, where one is known. */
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

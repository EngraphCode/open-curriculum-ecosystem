/**
 * The files of plans that cannot be read as one, gathered so that one run names them all.
 *
 * @packageDocumentation
 */

import type { CouldNotRunError } from './command-result.js';
import type { PlanFile, TextFile } from './file-system.js';

/** A file of Turtle that cannot be read as a plan, by its path, and why. */
export interface Unread {
  readonly path: string;
  readonly error: CouldNotRunError;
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

/** Every one of these as one error, with a line for each, or nothing where there is none. */
export function allUnread(unread: readonly Unread[]): CouldNotRunError | undefined {
  const [first, ...more] = unread.map(({ error }) => error);
  return (
    first && {
      ...first,
      message: [first.message, ...more.map(({ name, message }) => `${name}: ${message}`)].join(
        '\n',
      ),
    }
  );
}

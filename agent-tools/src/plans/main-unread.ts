/**
 * What is told of a file of main that cannot be read: where that file is gone here, what to do, and else
 * that nobody can compare it. It is an error while main has it so.
 *
 * @packageDocumentation
 */

import { isMarkdown } from './find-plans.js';
import type { Past } from './main-files.js';
import { PASSED_OVER } from './plan-lists.js';
import type { Unread } from './unread.js';

/** Said of a file that main has so, whatever stands in it here. */
export const CANNOT_BE_COMPARED =
  'Main has this file so that it cannot be read, so nobody can compare it with what it was.';

/** A file of main that cannot be read as the plan that it is, by its path from the top, and why. */
export interface UnreadThen {
  readonly path: string;
  readonly why: string;
}

/** Where the files of main are here. */
interface Here {
  /** Where each that was moved is now, by its path before. */
  readonly moved: ReadonlyMap<string, string>;
  /** The path of each file that is there. */
  readonly now: ReadonlySet<string>;
}

/** What to do about a file that is gone. A page that git says was moved to the folder of old ones is read no more. */
const howToMend = (path: string): string =>
  isMarkdown(path)
    ? `Move it, unchanged, to \`${PASSED_OVER}\`.`
    : 'Put it back. It stays an error while main has it so, also once it is mended here.';

/** Said of a file that main has so, and that is gone here. */
export const goneHere = (path: string): string =>
  `Main has the file "${path}" so that it cannot be read, and here it is gone. ${howToMend(path)}`;

/** Say that a file of main cannot be read, with where it is here and what is wrong with it there. */
export function unreadOnMain(
  { commit, gone }: Past,
  { path, why }: UnreadThen,
  { moved, now }: Here,
): Unread {
  const pathNow = moved.get(path);
  const isGone = pathNow === undefined && gone.has(path) && !now.has(path);
  const said = isGone ? goneHere(path) : CANNOT_BE_COMPARED;
  return {
    path,
    error: { name: 'unreadable-on-main', message: `${said} At ${commit}: ${why}` },
    ...(pathNow !== undefined && { pathNow }),
  };
}

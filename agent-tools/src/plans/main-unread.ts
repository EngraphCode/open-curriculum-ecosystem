/**
 * What is told of a file of main that cannot be read: where that file is gone here, what to do, and else
 * that nobody can compare it. It is an error while the commit of main that is compared has it so.
 *
 * @packageDocumentation
 */

import { isMarkdown } from './find-plans.js';
import type { Past } from './main-files.js';
import { PASSED_OVER } from './plan-lists.js';
import type { Unread } from './unread.js';

/** Which main is compared: that of the commit where a branch left it, or the one before the last merge. */
const MAIN_THEN = 'Main, where this branch left it (on main itself: before its last merge), has';

/** What ends the error once main has been mended, since the commit that is compared is an older one. */
const ONCE_MENDED =
  'If main has been mended since, merge main into this branch, or, on main itself, wait for the next merge.';

/** Git tells a file that was moved as gone until its new place is staged. */
const ONCE_STAGED = 'A move counts once its new place is staged with `git add`.';

/** Said of a file that main has so, whatever stands in it here. */
export const CANNOT_BE_COMPARED = `${MAIN_THEN} this file so that it cannot be read, so nobody can compare it with what it was. ${ONCE_MENDED}`;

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
    ? `Move it, unchanged, to \`${PASSED_OVER}\`. ${ONCE_STAGED}`
    : `Put it back. It stays an error, also once it is mended here. ${ONCE_STAGED}`;

/** Said of a file that main has so, and that is gone here. */
export const goneHere = (path: string): string =>
  `${MAIN_THEN} the file "${path}" so that it cannot be read, and here it is gone. ${howToMend(path)} ${ONCE_MENDED}`;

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

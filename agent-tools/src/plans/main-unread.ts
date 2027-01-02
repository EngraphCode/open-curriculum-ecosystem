/**
 * What is told of a file of main that cannot be read: where that file is gone here, what to do, and else
 * that nobody can compare it. It is an error while the commit of main that is compared has it so.
 *
 * @packageDocumentation
 */

import { isMarkdown } from './find-plans.js';
import type { Stood } from './main-commit.js';
import type { Past } from './main-files.js';
import { PASSED_OVER } from './plan-lists.js';
import type { Unread } from './unread.js';

/** Which main is compared, and what ends the error once main has been mended. */
const COMPARED: Readonly<Record<Stood, { readonly main: string; readonly ends: string }>> = {
  'where-left': {
    main: 'Main, where this checkout left it, has',
    ends: 'If main has been mended since, merge it in here.',
  },
  'before-merge': {
    main: 'Main, before its last merge, has',
    ends: 'The error ends with the next merge after main is mended.',
  },
  'checked-out': {
    main: 'Main, at the commit that is checked out, has',
    ends: 'The error ends once a commit of main that has it mended is checked out.',
  },
};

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

/**
 * What to do about a file that is gone. A page that git says was moved to the folder of old ones is read no more, and
 * git tells one that was moved as gone until its new place is staged. Turtle stays an error wherever it goes.
 */
const howToMend = (path: string): string =>
  isMarkdown(path)
    ? `Move it, unchanged, to \`${PASSED_OVER}\`. A move counts once its new place is staged with \`git add\`.`
    : 'Put it back. It stays an error, also once it is mended here.';

/** What is said of a file that main has so that it cannot be read: whatever stands in it here, or where it is gone. */
export function sayUnread(path: string, stood: Stood, isGone: boolean): string {
  const { main, ends } = COMPARED[stood];
  return isGone
    ? `${main} the file "${path}" so that it cannot be read, and here it is gone. ${howToMend(path)} ${ends}`
    : `${main} this file so that it cannot be read, so nobody can compare it with what it was. ${ends}`;
}

/** Say that a file of main cannot be read, with where it is here and what is wrong with it there. */
export function unreadOnMain(
  { commit, stood, gone }: Past,
  { path, why }: UnreadThen,
  { moved, now }: Here,
): Unread {
  const pathNow = moved.get(path);
  const isGone = pathNow === undefined && gone.has(path) && !now.has(path);
  const said = sayUnread(path, stood, isGone);
  return {
    path,
    error: { name: 'unreadable-on-main', message: `${said} At ${commit}: ${why}` },
    ...(pathNow !== undefined && { pathNow }),
  };
}

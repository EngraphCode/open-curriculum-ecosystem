/**
 * What is told of a file of main that cannot be read: that nobody can compare it, or that it is gone here, and what
 * to do about one that is gone and about a page that was moved. It is an error while the commit of main that is
 * compared has it so.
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
 * What is known of where a file of main is here: that it is gone, or that it was moved, as a page counts that was
 * written anew as Turtle. Nothing where neither is known.
 */
type WhereNow = 'gone' | 'moved' | undefined;

/**
 * What to do about a file that is gone, or a page that was moved. A page that git says was moved to the folder of old
 * ones is read no more. Git says so where the page has nearly the text that main has, and its new place is staged.
 * Turtle stays an error wherever it goes.
 */
function howToMend(path: string, where: WhereNow): readonly string[] {
  if (where === undefined) {
    return [];
  }
  if (isMarkdown(path)) {
    return [`Move it, with the text that main has, to \`${PASSED_OVER}\`, and stage it.`];
  }
  return where === 'gone' ? ['Put it back. It stays an error, also once it is mended here.'] : [];
}

/** What is said of a file that main has so that it cannot be read: whatever stands in it here, or where it is gone. */
export function sayUnread(path: string, stood: Stood, where: WhereNow): string {
  const { main, ends } = COMPARED[stood];
  const said =
    where === 'gone'
      ? `${main} the file "${path}" so that it cannot be read, and here it is gone.`
      : `${main} this file so that it cannot be read, so nobody can compare it with what it was.`;
  return [said, ...howToMend(path, where), ends].join(' ');
}

/** Where a file of main is here, as far as that is known. */
function whereNow(path: string, gone: Past['gone'], { moved, now }: Here): WhereNow {
  if (moved.has(path)) {
    return 'moved';
  }
  return gone.has(path) && !now.has(path) ? 'gone' : undefined;
}

/** Say that a file of main cannot be read, with where it is here and what is wrong with it there. */
export function unreadOnMain(
  { commit, stood, gone }: Past,
  { path, why }: UnreadThen,
  here: Here,
): Unread {
  const pathNow = here.moved.get(path);
  const said = sayUnread(path, stood, whereNow(path, gone, here));
  return {
    path,
    error: { name: 'unreadable-on-main', message: `${said} At ${commit}: ${why}` },
    ...(pathNow !== undefined && { pathNow }),
  };
}

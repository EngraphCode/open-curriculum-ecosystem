/**
 * The files that main had at one commit, and what each of them held.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import { gitFails, type Compared } from './ask-of-main.js';
import type { CouldNotRunError } from './command-result.js';
import type { Stood } from './main-commit.js';

/** A commit of main, with how today's files differ from it. */
export interface Past {
  readonly compared: Compared;
  readonly commit: string;
  readonly stood: Stood;
  /** The name that git has for what each file held, by the file's path. */
  readonly files: ReadonlyMap<string, string>;
  /** Where each file that was moved is now, by its path before. */
  readonly moved: ReadonlyMap<string, string>;
  /** The path of each file that is gone, and was not moved. */
  readonly gone: ReadonlySet<string>;
}

/** How alike two files have to be for one to be the other, moved, however many files there are. */
const DIFF = ['diff', '--name-status', '-z', '--find-renames=90%', '-l0'] as const;
/** The files that may hold a plan, by their endings, the pages and Turtle, and those that one may have been moved to. */
const MAY_HOLD_PLANS = [
  ':(icase)*.md',
  ':(icase)*.markdown',
  ':(icase)*.mdx',
  ':(icase)*.ttl',
  ':(icase)*.template',
  ':(icase)*.case',
] as const;

/** The files of a commit, from lines of `<mode> <type> <id>`, a tab and the path. A link holds no plan itself. */
const filesIn = (printed: string): Past['files'] =>
  new Map(
    printed
      .split('\0')
      .filter((line) => line.startsWith('100'))
      .map((line) => {
        const tab = line.indexOf('\t');
        return [line.slice(tab + 1), line.slice(line.lastIndexOf(' ', tab) + 1, tab)];
      }),
  );

/**
 * Which files were moved since a commit, and where to, and which are gone. Each change is a letter and a path, or, for
 * a move, a letter and the two paths.
 */
function changesIn(printed: string): Pick<Past, 'moved' | 'gone'> {
  const parts = printed.split('\0');
  const moved = new Map<string, string>();
  const gone = new Set<string>();
  for (let at = 0; at + 1 < parts.length;) {
    const [change = '', file = '', now = ''] = parts.slice(at, at + 3);
    const isMove = change.startsWith('R');
    if (isMove) {
      moved.set(file, now);
    }
    if (change === 'D') {
      gone.add(file);
    }
    at += isMove ? 3 : 2;
  }
  return { moved, gone };
}

/** Read which files a commit of main had, where those are now that were moved, and which are gone. */
export function pastOf(
  compared: Compared,
  commit: string,
  stood: Stood,
): Result<Past, CouldNotRunError> {
  const { top, runGit } = compared;
  const listed = runGit(['ls-tree', '-r', '-z', '--full-tree', commit], top);
  if (!listed.ok) {
    return gitFails(compared, `which files main had at ${commit}`, listed.error);
  }
  const differs = runGit([...DIFF, commit, '--', ...MAY_HOLD_PLANS], top);
  return differs.ok
    ? ok({ compared, commit, stood, files: filesIn(listed.value), ...changesIn(differs.value) })
    : gitFails(compared, `what changed since ${commit}`, differs.error);
}

/** How many files git is asked for at once, so that what it prints stays well under the most that it may. */
const AT_ONCE = 500;

/** Whether a piece of what git prints opens the content that has this name. */
const opens = (piece: string | undefined, id: string | undefined): boolean =>
  id !== undefined && piece?.startsWith(`${id} blob `) === true;

/**
 * The contents, in the order of their names. Before each, git prints its name and its size, and after
 * each of the two a null. A content may hold a null itself, and then goes on to the next name.
 */
function contentsIn(printed: string, ids: readonly string[]): readonly string[] {
  const pieces = printed.split('\0');
  const contents: string[] = [];
  let at = 0;
  for (const [index, id] of ids.entries()) {
    if (!opens(pieces[at], id)) {
      return contents;
    }
    const next = pieces.findIndex((piece, place) => place > at + 1 && opens(piece, ids[index + 1]));
    const end = next === -1 ? pieces.length - 1 : next;
    contents.push(pieces.slice(at + 1, end).join('\0'));
    at = end;
  }
  return contents;
}

/**
 * The texts that files had, each as git holds it. Nothing of today's stands in for one of them, since
 * git can be told to say nothing of a file that has changed.
 */
export function textsThen(
  { compared, commit, files }: Past,
  asked: readonly string[],
): Result<ReadonlyMap<string, string>, CouldNotRunError> {
  const texts = new Map<string, string>();
  for (let from = 0; from < asked.length; from += AT_ONCE) {
    const some = asked.slice(from, from + AT_ONCE);
    const ids = some.map((file) => files.get(file) ?? '');
    const input = ids.map((id) => `${id}\0`).join('');
    const what = `what the files of main held at ${commit}`;
    const printed = compared.runGit(['cat-file', '--batch', '-Z'], compared.top, input);
    if (!printed.ok) {
      return gitFails(compared, what, printed.error);
    }
    const contents = contentsIn(printed.value, ids);
    if (contents.length < ids.length) {
      const lost = some[contents.length] ?? '';
      return gitFails(compared, what, new Error(`git gives no content for ${lost}`));
    }
    some.forEach((file, index) => texts.set(file, contents[index] ?? ''));
  }
  return ok(texts);
}

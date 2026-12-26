/**
 * The files that main had at one commit, and what each of them held.
 *
 * @packageDocumentation
 */

import { ok, type Result } from '@oaknational/result';

import type { CouldNotRunError } from './command-result.js';
import { gitFails, type Compared } from './main-commit.js';

/** A commit of main, with how today's files differ from it. */
export interface Past {
  readonly compared: Compared;
  readonly commit: string;
  readonly files: readonly string[];
  /** Every Markdown file of the commit that is not there today as it was. */
  readonly changed: ReadonlySet<string>;
  /** Where each file that was moved is now, by its path before. */
  readonly moved: ReadonlyMap<string, string>;
}

/** How alike two files have to be for one to be the other, moved, however many files there are. */
const DIFF = ['diff', '--name-status', '-z', '--find-renames=90%', '-l0'] as const;
const MARKDOWN = [':(icase)*.md', ':(icase)*.markdown', ':(icase)*.mdx'] as const;

/** The files of a commit, from lines of `<mode> <type> <id>`, a tab and the path. A link holds no plan itself. */
const filesIn = (printed: string): readonly string[] =>
  printed
    .split('\0')
    .filter((line) => line.startsWith('100'))
    .map((line) => line.slice(line.indexOf('\t') + 1));

/** What changed since a commit: a letter and a path, or, for a move, a letter and the two paths. */
function changesIn(printed: string): Pick<Past, 'changed' | 'moved'> {
  const parts = printed.split('\0');
  const changed = new Set<string>();
  const moved = new Map<string, string>();
  for (let at = 0; at + 1 < parts.length;) {
    const isMove = parts[at]?.startsWith('R') === true;
    const before = parts[at + 1] ?? '';
    changed.add(before);
    if (isMove) {
      moved.set(before, parts[at + 2] ?? '');
    }
    at += isMove ? 3 : 2;
  }
  return { changed, moved };
}

/** Read which files a commit of main had, and which of them are not there today as they were. */
export function pastOf(compared: Compared, commit: string): Result<Past, CouldNotRunError> {
  const { top, runGit } = compared;
  const listed = runGit(['ls-tree', '-r', '-z', '--full-tree', commit], top);
  if (!listed.ok) {
    return gitFails(compared, `which files main had at ${commit}`, listed.error);
  }
  const differs = runGit([...DIFF, commit, '--', ...MARKDOWN], top);
  return differs.ok
    ? ok({ compared, commit, files: filesIn(listed.value), ...changesIn(differs.value) })
    : gitFails(compared, `what changed since ${commit}`, differs.error);
}

/** The text that a file had. One that has not changed since is not asked of git again. */
export function textThen(
  { compared, commit, changed }: Past,
  file: string,
  texts: ReadonlyMap<string, string>,
): Result<string, CouldNotRunError> {
  const now = changed.has(file) ? undefined : texts.get(file);
  if (now !== undefined) {
    return ok(now);
  }
  const shown = compared.runGit(['show', `${commit}:${file}`], compared.top);
  return shown.ok ? shown : gitFails(compared, `what ${file} held at ${commit}`, shown.error);
}

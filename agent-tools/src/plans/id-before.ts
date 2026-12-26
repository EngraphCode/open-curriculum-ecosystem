/**
 * The id that each file of plans had on the main branch, so that a rule can ask whether it kept it.
 *
 * @packageDocumentation
 */

import { mapErr, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';

const ID_LINE = '^id: ';
/** How alike two files have to be for one to be the other, moved. */
const MOVED = '--find-renames=90%';
const DIFF = ['diff', '--name-status', '-z', MOVED, '--diff-filter=R', '--relative'] as const;

/** The id of each file, by its path. */
type Ids = ReadonlyMap<string, string>;

/** Git ends a search with 1 where it finds nothing, and with more where it could not search. */
const isNothingFound = (error: Error): boolean => 'status' in error && error.status === 1;

/** The first id in each file, from lines of `<commit>:<path>`, a null, the line's number, a null, and the line. */
function idsIn(printed: string, commit: string): ReadonlyMap<string, string> {
  const ids = new Map<string, string>();
  for (const line of printed.split('\n')) {
    const [place = '', , text = ''] = line.split('\0');
    const path = place.slice(commit.length + 1);
    if (path !== '' && !ids.has(path)) {
      ids.set(path, text.replace(/^id:\s*/u, '').trim());
    }
  }
  return ids;
}

/** Each file that was moved: its path now, and its path before. */
function movesIn(printed: string): ReadonlyMap<string, string> {
  const parts = printed.split('\0');
  const moves = new Map<string, string>();
  for (let at = 0; at + 2 < parts.length; at += 3) {
    moves.set(parts[at + 2] ?? '', parts[at + 1] ?? '');
  }
  return moves;
}

/** Every id under each path that a file has now, also where the file was moved. */
function underNewPaths(
  before: ReadonlyMap<string, string>,
  moves: ReadonlyMap<string, string>,
): ReadonlyMap<string, string> {
  const moved = [...moves].flatMap(([now, old]): readonly (readonly [string, string])[] => {
    const id = before.get(old);
    return id === undefined ? [] : [[now, id]];
  });
  return new Map([...before, ...moved]);
}

/** The ids and the moves in the files under a folder, of which the commit has one at least. */
function idsAt(folder: string, commit: string, runGit: GitRunner): Result<Ids, Error> {
  const found = runGit(['grep', '-z', '-n', '-E', ID_LINE, commit, '--', '.'], folder);
  if (!found.ok && !isNothingFound(found.error)) {
    return found;
  }
  const moved = runGit([...DIFF, commit, '--', '.'], folder);
  const before = idsIn(found.ok ? found.value : '', commit);
  return moved.ok ? ok(underNewPaths(before, movesIn(moved.value))) : moved;
}

/**
 * Give the id that each file under a folder had in a commit, by its path now from that folder.
 *
 * @param against - the commit, by any name that git knows
 */
export function idsBefore(
  folder: string,
  against: string,
  runGit: GitRunner,
): Result<Ids, CouldNotRunError> {
  const cannot = (cause: Error): CouldNotRunError => ({
    name: 'no-main-branch',
    message: `Whether each plan in ${folder} kept its id cannot be told, since git gives nothing for ${against}. Run \`git fetch origin\` there, or name another commit with --against.`,
    cause,
  });
  const resolved = runGit(
    ['rev-parse', '--verify', '--end-of-options', `${against}^{commit}`],
    folder,
  );
  if (!resolved.ok) {
    return mapErr(resolved, cannot);
  }
  const commit = resolved.value.trim();
  const listed = runGit(['ls-tree', '-r', '--name-only', commit, '.'], folder);
  if (!listed.ok) {
    return mapErr(listed, cannot);
  }
  return listed.value.trim() === '' ? ok(new Map()) : mapErr(idsAt(folder, commit, runGit), cannot);
}

/** Give the text that a file had in a commit, by its path from the top of a checkout, or nothing where it was not there. */
export function textBefore(
  checkout: string,
  against: string,
  file: string,
  runGit: GitRunner,
): string | undefined {
  const shown = runGit(['show', `${against}:${file}`], checkout);
  return shown.ok ? shown.value : undefined;
}

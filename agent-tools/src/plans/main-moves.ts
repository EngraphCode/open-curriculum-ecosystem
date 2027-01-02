/**
 * Where the files of main are now: those that were moved, whole or nearly so, from it to today, and those
 * that one commit of the branch moved and another edited.
 *
 * @packageDocumentation
 */

import { map, ok, type Result } from '@oaknational/result';

import { ask, gitFails, type Compared } from './ask-of-main.js';
import type { CouldNotRunError } from './command-result.js';
import { isNotRead } from './plan-lists.js';

/** Where the files of a commit of main went. */
export interface Moves {
  /** Where each file that was moved is now, by its path before. */
  readonly moved: ReadonlyMap<string, string>;
  /** The path of each file that is gone, and was not moved. */
  readonly gone: ReadonlySet<string>;
}

/** How alike two files have to be for one to be the other, moved, however many files there are. */
const ALIKE = ['--name-status', '-z', '--find-renames=90%', '-l0'] as const;
/** The files that may hold a plan, by their endings, the pages and Turtle, and those that one may have been moved to. */
const MAY_HOLD_PLANS = [
  ':(icase)*.md',
  ':(icase)*.markdown',
  ':(icase)*.mdx',
  ':(icase)*.ttl',
  ':(icase)*.template',
  ':(icase)*.case',
] as const;

/** One file that changed: the letter that git has for how, its path, and for a move its path after it. */
interface Change {
  readonly letter: string;
  readonly file: string;
  readonly to?: string;
}

/** What changed. Each change is a letter and a path, or, for a move, a letter and the two paths. */
function changesIn(printed: string): readonly Change[] {
  const parts = printed.split('\0');
  const changes: Change[] = [];
  for (let at = 0; at + 1 < parts.length;) {
    const [how = '', file = '', to = ''] = parts.slice(at, at + 3);
    const letter = how.charAt(0);
    changes.push(letter === 'R' ? { letter, file, to } : { letter, file });
    at += letter === 'R' ? 3 : 2;
  }
  return changes;
}

/** The files to which something of this letter happened. */
const filesWith = (letter: string, changes: readonly Change[]): readonly string[] =>
  changes.filter((change) => change.letter === letter).map(({ file }) => file);

/**
 * What changed from each commit to the next, the oldest first, in every line of the branch back to main.
 * A merge is compared with each commit that it joins, since a move may be in the merge itself.
 */
function stepsSince(
  compared: Compared,
  commit: string,
): Result<readonly Change[], CouldNotRunError> {
  const range = ['--topo-order', '--reverse', '--parents', `${commit}..HEAD`];
  const listed = ask(compared, ['rev-list', ...range], `which commits came after ${commit}`);
  if (!listed.ok) {
    return listed;
  }
  const pairs = listed.value.split('\n').flatMap((line) => {
    const [child = '', ...parents] = line.split(' ');
    return parents.map((parent) => `${child} ${parent}\n`);
  });
  const asked = ['diff-tree', '--stdin', '-r', '--no-commit-id', ...ALIKE, '--', ...MAY_HOLD_PLANS];
  const printed = compared.runGit(asked, compared.top, pairs.join(''));
  return printed.ok
    ? ok(changesIn(printed.value))
    : gitFails(compared, `what each commit after ${commit} changed`, printed.error);
}

/** Where each file was before the first of these steps that moved it, by its path after the last. */
function cameFrom(steps: readonly Change[]): ReadonlyMap<string, string> {
  const from = new Map<string, string>();
  for (const { letter, file, to } of steps) {
    const first = from.get(file) ?? file;
    if (letter === 'R' || letter === 'D') {
      from.delete(file);
    }
    if (to !== undefined) {
      from.set(to, first);
    }
  }
  return from;
}

/**
 * Find where the files of a commit of main are now. Git is asked first what changed from it to today. A file
 * that is then gone, where another is new, is looked for commit by commit: moved whole and edited later, it
 * is too little alike for git to see it as moved when both are taken at once. An old page that went to the
 * folder that is not read has to stay as it was, so one that was edited there is gone.
 */
export function movesSince(compared: Compared, commit: string): Result<Moves, CouldNotRunError> {
  const differs = compared.runGit(
    ['diff', ...ALIKE, commit, '--', ...MAY_HOLD_PLANS],
    compared.top,
  );
  if (!differs.ok) {
    return gitFails(compared, `what changed since ${commit}`, differs.error);
  }
  const changes = changesIn(differs.value);
  const moved = new Map(
    changes.flatMap(({ file, to }) => (to === undefined ? [] : [[file, to] as const])),
  );
  const gone = new Set(filesWith('D', changes));
  const added = filesWith('A', changes);
  if (gone.size === 0 || added.length === 0) {
    return ok({ moved, gone });
  }
  return map(stepsSince(compared, commit), (steps) => {
    const from = cameFrom(steps);
    for (const now of added) {
      const before = from.get(now);
      if (before !== undefined && !isNotRead(now) && gone.delete(before)) {
        moved.set(before, now);
      }
    }
    return { moved, gone };
  });
}

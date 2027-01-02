/**
 * Which commit of main a checkout is compared with.
 *
 * @packageDocumentation
 */

import { map, ok, type Result } from '@oaknational/result';

import { ask, gitFails, isNoneFound, refuse, type Compared } from './ask-of-main.js';
import type { CouldNotRunError } from './command-result.js';
import { OWN_MAIN, tipOfMain } from './main-tip.js';

/** Refuse a clone whose history is cut off: what git finds in it may be wrong, and it says nothing of that. */
function refuseShallow(compared: Compared): Result<undefined, CouldNotRunError> {
  const asked = ask(compared, ['rev-parse', '--is-shallow-repository'], 'whether it is whole');
  if (!asked.ok) {
    return asked;
  }
  return asked.value === 'false'
    ? ok(undefined)
    : refuse(
        'shallow-clone',
        `${compared.top} is a clone with a part of the history alone, so the commit of main to compare the plans with cannot be found. Run \`git fetch --unshallow origin\` there, or in CI check it out with \`fetch-depth: 0\`.`,
      );
}

/** The last commit of main, and what is checked out. */
interface Ends {
  readonly tip: string;
  readonly head: string;
  /** The commit whose merge waits to be committed, where one does: the files are then those of both. */
  readonly merging: readonly string[];
}

/** The one commit at which the history of a checkout left that of main. */
function mergeBase(
  compared: Compared,
  { tip, head, merging }: Ends,
): Result<string, CouldNotRunError> {
  const { top, against, runGit } = compared;
  const found = runGit(['merge-base', '--all', tip, head, ...merging], top);
  if (!found.ok && !isNoneFound(found.error)) {
    return gitFails(compared, `where its branch left ${against}`, found.error);
  }
  const [base, ...others] = found.ok ? found.value.split('\n').filter((line) => line !== '') : [];
  if (base === undefined) {
    return refuse(
      'no-merge-base',
      `What is checked out in ${top} has no commit in common with ${against}, so the plans cannot be compared. Make the branch again from ${against}.`,
    );
  }
  return others.length === 0
    ? ok(base)
    : refuse(
        'many-merge-bases',
        `What is checked out in ${top} left ${against} at more than one commit, so it cannot be told what main held then. Merge ${against} into the branch, and run this again.`,
      );
}

/**
 * The commits that one of main was made from, main's own before it first. Refused where main has the commit
 * only by a branch that it merged: what stood before it there is that branch, and no main.
 */
function parentsOnMain(
  compared: Compared,
  { tip, head }: Ends,
): Result<readonly string[], CouldNotRunError> {
  const asked = ask(compared, ['rev-list', '--first-parent', '--parents', tip], 'where main stood');
  if (!asked.ok) {
    return asked;
  }
  const stood = asked.value
    .split('\n')
    .map((line) => line.split(' '))
    .find(([commit]) => commit === head);
  return stood !== undefined
    ? ok(stood.slice(1))
    : refuse(
        'never-main',
        `The commit ${head} that is checked out in ${compared.top} is in main only by a branch that was merged. Main never stood there, so it cannot be told what main held before it. Check out main as it is now, a branch of your own, or a commit that \`git log --first-parent ${tip}\` lists.`,
      );
}

/** The commit before the merge that main is at, or nothing where main begins there. */
function beforeMerge(
  compared: Compared,
  head: string,
  [first, , ...more]: readonly string[],
): Result<string | undefined, CouldNotRunError> {
  return more.length === 0
    ? ok(first)
    : refuse(
        'many-parents',
        `The commit ${head} on main in ${compared.top} merged more than one branch at once, so it cannot be told which of its parents was main. It stays an error here until the next merge, of one branch alone. A branch that is made from it is checked as any other.`,
      );
}

/**
 * Whether main itself is checked out, by its name or as a commit, whatever branch it is compared by. A new
 * branch on that commit is not main: its files are compared with the commit that it was cut from.
 */
function isMainItself(compared: Compared): Result<boolean, CouldNotRunError> {
  const branch = compared.runGit(['symbolic-ref', '--quiet', 'HEAD'], compared.top);
  if (branch.ok) {
    return ok(branch.value.trim() === OWN_MAIN);
  }
  return isNoneFound(branch.error)
    ? ok(true)
    : gitFails(compared, 'which branch is checked out', branch.error);
}

/** Find the commit whose merge waits to be committed, or none. */
function findMerging(compared: Compared): Result<Ends['merging'], CouldNotRunError> {
  const found = compared.runGit(['rev-parse', '--verify', '--quiet', 'MERGE_HEAD'], compared.top);
  if (found.ok) {
    return ok([found.value.trim()]);
  }
  return isNoneFound(found.error)
    ? ok([])
    : gitFails(compared, 'whether a merge waits to be committed', found.error);
}

/** Find both ends. */
function ends(compared: Compared): Result<Ends, CouldNotRunError> {
  const tip = tipOfMain(compared);
  if (!tip.ok) {
    return tip;
  }
  const head = ask(
    compared,
    ['rev-parse', '--verify', '--end-of-options', 'HEAD^{commit}'],
    'which commit is checked out',
  );
  return head.ok
    ? map(findMerging(compared), (merging) => ({ tip: tip.value, head: head.value, merging }))
    : head;
}

/**
 * Where the commit that a checkout is compared with stands.
 *
 * - `where-left`: where the history of the checkout left that of main. It is so on a branch, and on a local main
 *   that is ahead of `origin/main`.
 * - `before-merge`: before the last merge of main, which is itself checked out as it was committed.
 * - `checked-out`: it is the commit of main that is checked out, with a change in no commit.
 */
export type Stood = 'where-left' | 'before-merge' | 'checked-out';

/** The commit that a checkout is compared with. */
export interface CommitOfMain {
  /** Nothing in one case: main itself is at the first commit that there is. */
  readonly commit: string | undefined;
  readonly stood: Stood;
}

/**
 * What main itself is compared with: the commit before its last merge. With a change in no commit it is the
 * one that is checked out, as on a new branch, since a plan which that merge brought was not there before it.
 */
function forMainItself(compared: Compared, both: Ends): Result<CommitOfMain, CouldNotRunError> {
  const { head } = both;
  const parents = parentsOnMain(compared, both);
  if (!parents.ok) {
    return parents;
  }
  const changed = ask(compared, ['diff', '--name-only', head, '--'], 'what is in no commit yet');
  if (!changed.ok) {
    return changed;
  }
  return changed.value === ''
    ? map(beforeMerge(compared, head, parents.value), (commit) => ({
        commit,
        stood: 'before-merge',
      }))
    : ok({ commit: head, stood: 'checked-out' });
}

/**
 * Find the commit whose plans those of a checkout are compared with. On a branch that is where the
 * branch left main, so that nothing is held against it that others merged since. A merge that waits to be
 * committed counts as made. On main itself, or with a commit checked out by its id at which main stood, it is
 * the commit before the merge or, with a change in no commit, that one. Main is `origin/main` or, in a
 * repository with no remote, its own branch `main`, and nothing else is taken for it.
 */
export function commitOfMain(compared: Compared): Result<CommitOfMain, CouldNotRunError> {
  const whole = refuseShallow(compared);
  if (!whole.ok) {
    return whole;
  }
  const found = ends(compared);
  if (!found.ok) {
    return found;
  }
  const base = mergeBase(compared, found.value);
  if (!base.ok) {
    return base;
  }
  const asBranch = ok<CommitOfMain>({ commit: base.value, stood: 'where-left' });
  if (base.value !== found.value.head) {
    return asBranch;
  }
  const isMain = isMainItself(compared);
  if (!isMain.ok) {
    return isMain;
  }
  return isMain.value ? forMainItself(compared, found.value) : asBranch;
}

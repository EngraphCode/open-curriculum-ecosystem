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

/** The one commit at which the history of a checkout left that of main. */
function mergeBase(
  compared: Compared,
  tip: string,
  head: string,
): Result<string, CouldNotRunError> {
  const { top, against, runGit } = compared;
  const found = runGit(['merge-base', '--all', tip, head], top);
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

/** The commit before the merge that main is at, or nothing where main begins there. */
function beforeMerge(
  compared: Compared,
  head: string,
): Result<string | undefined, CouldNotRunError> {
  const asked = ask(compared, ['rev-list', '--parents', '-n', '1', head], `what ${head} merged`);
  if (!asked.ok) {
    return asked;
  }
  const [, first, , ...more] = asked.value.split(' ');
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

/** The last commit of main, and the commit that is checked out. */
interface Ends {
  readonly tip: string;
  readonly head: string;
}

/** Find both ends. */
function ends(compared: Compared): Result<Ends, CouldNotRunError> {
  const tip = tipOfMain(compared);
  return tip.ok
    ? map(
        ask(
          compared,
          ['rev-parse', '--verify', '--end-of-options', 'HEAD^{commit}'],
          'which commit is checked out',
        ),
        (head) => ({ tip: tip.value, head }),
      )
    : tip;
}

/** The commit that a checkout is compared with. */
export interface CommitOfMain {
  /** Nothing in one case: main itself is at the first commit that there is. */
  readonly commit: string | undefined;
  /** Whether main itself is checked out, so that the commit is the one before its last merge. */
  readonly isMainItself: boolean;
}

/**
 * Find the commit whose plans those of a checkout are compared with. On a branch that is where the
 * branch left main, so that nothing is held against it that others merged since. On main itself, or
 * with a commit of main checked out by its id, it is the commit before the merge. Main is `origin/main`
 * or, in a repository with no remote, its own branch `main`, and nothing else is taken for it.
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
  const { tip, head } = found.value;
  const base = mergeBase(compared, tip, head);
  if (!base.ok) {
    return base;
  }
  const asBranch = ok({ commit: base.value, isMainItself: false });
  if (base.value !== head) {
    return asBranch;
  }
  const isMain = isMainItself(compared);
  if (!isMain.ok) {
    return isMain;
  }
  if (!isMain.value) {
    return asBranch;
  }
  const before = beforeMerge(compared, head);
  return before.ok ? ok({ commit: before.value, isMainItself: true }) : before;
}

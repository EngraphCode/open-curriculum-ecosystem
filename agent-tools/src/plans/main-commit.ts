/**
 * Which commit of main a checkout is compared with.
 *
 * @packageDocumentation
 */

import { err, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';

/** A checkout, and main as it is asked for. */
export interface Compared {
  /** The top folder of the checkout. */
  readonly top: string;
  /** Main, by any name that git knows for a commit. */
  readonly against: string;
  readonly runGit: GitRunner;
}

/** Why no commit was found. */
export interface NoCommit extends CouldNotRunError {
  /** Each commit at which the branch left main, where there are several. */
  readonly bases?: readonly string[];
}

const refuse = (name: string, message: string, cause?: Error): Result<never, CouldNotRunError> =>
  err(cause === undefined ? { name, message } : { name, message, cause });

/** Say that git could not be asked, and how to see why. */
export const gitFails = (
  { top }: Pick<Compared, 'top'>,
  what: string,
  cause: Error,
): Result<never, CouldNotRunError> =>
  refuse(
    'main-not-read',
    `git does not say ${what} in ${top}, so the plans cannot be compared with those of main. Run \`git status\` and \`git fetch origin\` there, and mend what they say.`,
    cause,
  );

/** Ask git for one thing, and give what it prints with no space around it. */
function ask(
  { top, runGit }: Compared,
  args: readonly string[],
  what: string,
): Result<string, CouldNotRunError> {
  const said = runGit(args, top);
  return said.ok ? ok(said.value.trim()) : gitFails({ top }, what, said.error);
}

const commitNamed = (name: string): readonly string[] => [
  'rev-parse',
  '--verify',
  '--end-of-options',
  `${name}^{commit}`,
];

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

/** Git ends the search for a merge base with 1 where there is none, and with more where it could not search. */
const isNoneFound = (error: Error): boolean => 'status' in error && error.status === 1;

/** The one commit at which the history of a checkout left that of main. */
function mergeBase(compared: Compared, tip: string, head: string): Result<string, NoCommit> {
  const { top, against, runGit } = compared;
  const found = runGit(['merge-base', '--all', tip, head], top);
  if (!found.ok && !isNoneFound(found.error)) {
    return gitFails(compared, `where its branch left ${against}`, found.error);
  }
  const [base, ...others] = found.ok ? found.value.split('\n').filter((line) => line !== '') : [];
  if (base === undefined) {
    return refuse(
      'no-merge-base',
      `What is checked out in ${top} has no commit in common with ${against}, so the plans cannot be compared. Give with \`--against\` the main branch that it was made from.`,
    );
  }
  return others.length === 0
    ? ok(base)
    : err({
        name: 'many-merge-bases',
        message: `What is checked out in ${top} left ${against} at more than one commit, so it cannot be told what main held then. Merge ${against} into the branch, and run this again.`,
        bases: [base, ...others],
      });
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
        `The commit ${head} on main in ${compared.top} merged more than one branch at once, so it cannot be told which of its parents was main. Give with \`--against\` the commit that main was at before it.`,
      );
}

/** The whole name of the branch that a name stands for, or `HEAD` where none is checked out, or nothing for an id. */
const fullNameOf = (
  compared: Compared,
  name: string,
  what: string,
): Result<string, CouldNotRunError> =>
  ask(compared, ['rev-parse', '--symbolic-full-name', name], what);

const LOCAL = 'refs/heads/';
/** What stands before the name of a branch as it is known of a remote. */
const REMOTE = /^refs\/remotes\/[^/]+\//u;

/**
 * Whether main itself is checked out, by its name or as a commit. A new branch on that commit is not
 * main: its files are compared with the commit that it was cut from. A name that is no branch's does
 * not say which branch is main, and may only be another name of the commit that is checked out.
 */
function isMainItself(
  compared: Compared,
  isSameCommit: boolean,
): Result<boolean, CouldNotRunError> {
  const { top, against } = compared;
  const branch = fullNameOf(compared, 'HEAD', 'which branch is checked out');
  if (!branch.ok) {
    return branch;
  }
  const main = fullNameOf(compared, against, `which branch ${against} is`);
  if (!main.ok) {
    return main;
  }
  const isBranch = main.value.startsWith(LOCAL) || REMOTE.test(main.value);
  if (isSameCommit && !isBranch) {
    return refuse(
      'compared-with-itself',
      `${against} names the commit that is checked out in ${top}, by an id or a tag, so that commit would be compared with itself and nothing would ever differ. Give with \`--against\` the main branch by its name: a new branch is then compared with the commit that it was cut from, and main itself with the commit before the merge. Or give the commit that main was at before.`,
    );
  }
  return ok(branch.value === 'HEAD' || branch.value === main.value.replace(REMOTE, LOCAL));
}

/** The last commit of main, and the one that is checked out. */
function ends(
  compared: Compared,
): Result<{ readonly tip: string; readonly head: string }, CouldNotRunError> {
  const { top, against, runGit } = compared;
  const tip = runGit(commitNamed(against), top);
  if (!tip.ok) {
    return refuse(
      'no-main-branch',
      `git knows no ${against} in ${top}, so the plans cannot be compared with those of main. Run \`git fetch origin\` there. Where the repository has no remote, name its own main branch: add \`--against main\` to the command. Where it has no commit yet, make the first one on \`main\` before you do that.`,
      tip.error,
    );
  }
  const head = ask(compared, commitNamed('HEAD'), 'which commit is checked out');
  return head.ok ? ok({ tip: tip.value.trim(), head: head.value }) : head;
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
 * with a commit of main checked out by its id, it is the commit before the merge. The commit that is
 * checked out is refused where it is what main is given as, by an id or a tag.
 */
export function commitOfMain(compared: Compared): Result<CommitOfMain, NoCommit> {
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
  const isMain = isMainItself(compared, tip === head);
  if (!isMain.ok) {
    return isMain;
  }
  if (!isMain.value) {
    return asBranch;
  }
  const before = beforeMerge(compared, head);
  return before.ok ? ok({ commit: before.value, isMainItself: true }) : before;
}

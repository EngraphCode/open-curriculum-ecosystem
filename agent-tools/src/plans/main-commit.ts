/**
 * Which commit of main a checkout is compared with.
 *
 * @packageDocumentation
 */

import { err, map, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';
import type { CouldNotRunError } from './command-result.js';

/** A checkout, and main as it is asked for. */
export interface Compared {
  /** The top folder of the checkout. */
  readonly top: string;
  /** Main, by the name of its branch. */
  readonly against: string;
  readonly runGit: GitRunner;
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
      `What is checked out in ${top} has no commit in common with ${against}, so the plans cannot be compared. Make the branch again from ${against}. Where the repository has no origin/main, give with \`--against\` the main branch that it was made from.`,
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
/** The whole name of main as it is known of the remote. */
const ORIGIN_MAIN = 'refs/remotes/origin/main';

/** Whether this is the name of the branch that git says it stands for. `HEAD` stands for one too, and is the name of none. */
const isNameOf = (name: string, fullName: string): boolean =>
  (fullName.startsWith(LOCAL) || REMOTE.test(fullName)) &&
  (fullName === name || fullName.endsWith(`/${name}`));

/** Refuse a branch that stands at another commit than `origin/main`, where that is known. */
function refuseOther(compared: Compared, tip: string): Result<undefined, CouldNotRunError> {
  const { top, against } = compared;
  const args = ['for-each-ref', '--format=%(objectname)', ORIGIN_MAIN];
  const known = ask(compared, args, 'where origin/main stands');
  if (!known.ok) {
    return known;
  }
  return known.value === '' || known.value === tip
    ? ok(undefined)
    : refuse(
        'not-at-origin-main',
        `${against} stands at another commit than origin/main in ${top}, and the plans are compared with main alone. Leave \`--against\` out. If origin/main is the older of the two, run \`git fetch origin\` there.`,
      );
}

/**
 * The whole name of the branch that main is given as. No id, tag or other name of a commit is taken: each can
 * stand for an older main, and what main has held since would then be compared with nothing.
 */
function branchOfMain(compared: Compared, tip: string): Result<string, CouldNotRunError> {
  const { top, against } = compared;
  const branch = fullNameOf(compared, against, `which branch ${against} is`);
  if (!branch.ok) {
    return branch;
  }
  if (!isNameOf(against, branch.value)) {
    return refuse(
      'not-a-branch',
      `\`--against\` is given "${against}", which is not the name of a branch in ${top}. It takes main alone, by the name of its branch, since the plans are compared with no older commit. Leave it out to compare them with origin/main. Where the repository has no remote, give the name of its own main branch, as in \`--against main\`.`,
    );
  }
  const isThere = refuseOther(compared, tip);
  return isThere.ok ? branch : isThere;
}

/**
 * Whether main itself is checked out, by its name or as a commit. A new branch on that commit is not
 * main: its files are compared with the commit that it was cut from.
 */
const isMainItself = (compared: Compared, main: string): Result<boolean, CouldNotRunError> =>
  map(
    fullNameOf(compared, 'HEAD', 'which branch is checked out'),
    (branch) => branch === 'HEAD' || branch === main.replace(REMOTE, LOCAL),
  );

/** The last commit of main, with the whole name of its branch, and the commit that is checked out. */
interface Ends {
  readonly tip: string;
  readonly main: string;
  readonly head: string;
}

/** Find both ends, or refuse what main is given as. */
function ends(compared: Compared): Result<Ends, CouldNotRunError> {
  const { top, against, runGit } = compared;
  const last = runGit(commitNamed(against), top);
  if (!last.ok) {
    return refuse(
      'no-main-branch',
      `git knows no ${against} in ${top}, so the plans cannot be compared with those of main. Run \`git fetch origin\` there. Where the repository has no remote, name its own main branch: add \`--against main\` to the command. Where it has no commit yet, make the first one on \`main\` before you do that.`,
      last.error,
    );
  }
  const tip = last.value.trim();
  const main = branchOfMain(compared, tip);
  return main.ok
    ? map(ask(compared, commitNamed('HEAD'), 'which commit is checked out'), (head) => ({
        tip,
        main: main.value,
        head,
      }))
    : main;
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
 * with a commit of main checked out by its id, it is the commit before the merge. Main is given by the
 * name of its branch alone and, where `origin/main` is known, stands where that does.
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
  const { tip, head, main } = found.value;
  const base = mergeBase(compared, tip, head);
  if (!base.ok) {
    return base;
  }
  const asBranch = ok({ commit: base.value, isMainItself: false });
  if (base.value !== head) {
    return asBranch;
  }
  const isMain = isMainItself(compared, main);
  if (!isMain.ok) {
    return isMain;
  }
  if (!isMain.value) {
    return asBranch;
  }
  const before = beforeMerge(compared, head);
  return before.ok ? ok({ commit: before.value, isMainItself: true }) : before;
}

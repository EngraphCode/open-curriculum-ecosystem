/**
 * What stands still in the project: branches that wait to be pushed or proposed, worktrees that nobody
 * uses, and open pull requests.
 *
 * @remarks
 * The truth about GitHub's branches is what GitHub answers now. The clone's own `refs/remotes` keep
 * branches that were deleted there long ago. What could not be counted is named with its reason, and never
 * passes for nought.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { Project, ProjectClone } from './clones.js';
import { type HeadsOnGitHub, headsOnGitHub, openPullRequests } from './github-now.js';
import { git, linesOf, type LookContext, whyNot } from './look.js';
import {
  lastMoved,
  type ListedRepository,
  type ListedWorktree,
  type MeasuredWorktree,
  type WorktreeLook,
} from './worktrees.js';

/** A kind of thing that stands still. */
export type StandingKind = 'unpushed' | 'unproposed' | 'idle' | 'pull-requests';

/** One thing that stands still. */
export interface StandingItem {
  /** What tells it from every other one of its kind. */
  readonly name: string;
  /** What else is said of it, which may change while it stands. */
  readonly note?: string;
}

/** What stands still of one kind in one repository. */
export interface Tally {
  readonly repository: string;
  readonly kind: StandingKind;
  readonly items: readonly StandingItem[];
  /** What of it could not be counted, and why; empty where all of it was. */
  readonly notCounted: readonly string[];
}

/** What the count is taken from, beside what it asks git and GitHub. */
export interface CountedFrom {
  readonly project: Project;
  /** The look at the worktrees, made just before. */
  readonly worktrees: Pick<WorktreeLook, 'listed' | 'measured'>;
  /** A worktree is idle where nothing happened in it after this time. */
  readonly idleSince: Date;
}

/** Count what stands still in every clone, each of them fetched already. */
export async function countStanding(
  { project, worktrees, idleSince }: CountedFrom,
  context: LookContext,
): Promise<readonly Tally[]> {
  const pushed = await Promise.all(project.clones.map((clone) => tallyClone(clone, context)));
  const idle = worktrees.listed.map((repository) =>
    tallyIdle(repository, worktrees.measured, idleSince, context),
  );
  return [...pushed.flat(), ...idle];
}

/** Count the branches and the open pull requests of one repository. */
async function tallyClone(clone: ProjectClone, context: LookContext): Promise<readonly Tally[]> {
  const { fullName: repository } = clone;
  const [heads, requests] = await Promise.all([
    headsOnGitHub(clone.folder, context),
    openPullRequests(repository, context),
  ]);
  const unpushed = heads.ok ? await unpushedBranches(clone.folder, heads.value, context) : heads;
  const covered = requests.ok ? requests.value.branches : requests;
  const unproposed = heads.ok ? withoutPullRequest(heads.value, covered) : heads;
  const branches = (names: Result<readonly string[], string>): readonly StandingItem[] =>
    names.ok ? names.value.map((name) => ({ name: `${repository} ${name}` })) : [];
  return [
    {
      repository,
      kind: 'unpushed',
      items: branches(unpushed),
      notCounted: whyNot(repository, unpushed),
    },
    {
      repository,
      kind: 'unproposed',
      items: branches(unproposed),
      notCounted: whyNot(repository, unproposed),
    },
    {
      repository,
      kind: 'pull-requests',
      items: requests.ok ? requests.value.items : [],
      notCounted: whyNot(repository, covered),
    },
  ];
}

/** The local branches with a commit that no branch on GitHub holds. */
async function unpushedBranches(
  folder: string,
  { commits }: HeadsOnGitHub,
  context: LookContext,
): Promise<Result<readonly string[], string>> {
  const printed = await git(
    folder,
    [
      'for-each-ref',
      '--format=%(refname:lstrip=2)',
      ...commits.map((commit) => `--no-merged=${commit}`),
      'refs/heads',
    ],
    context,
  );
  return printed.ok
    ? ok(linesOf(printed.value))
    : err(`${printed.error}, perhaps since the clone lacks a commit that GitHub has`);
}

/** The branches on GitHub, but for the default one, that no open pull request is for. */
function withoutPullRequest(
  { defaultBranch, branches }: HeadsOnGitHub,
  covered: Result<ReadonlySet<string>, string>,
): Result<readonly string[], string> {
  if (!covered.ok) {
    return covered;
  }
  if (defaultBranch === undefined && branches.length > 0) {
    return err('GitHub did not name the default branch');
  }
  return ok(branches.filter((name) => name !== defaultBranch && !covered.value.has(name)));
}

/** The linked worktrees of one repository in which nothing happened after a time. */
function tallyIdle(
  { repository, listed, notSeen }: ListedRepository,
  measured: WorktreeLook['measured'],
  idleSince: Date,
  context: Pick<LookContext, 'changedAt'>,
): Tally {
  const used = (listed ?? [])
    .filter(({ linked }) => linked)
    .map((worktree) => ({
      name: worktree.folder,
      last: lastUse(worktree, measured.get(worktree.folder), context),
    }));
  return {
    repository,
    kind: 'idle',
    items: used
      .filter(({ last }) => last.ok && last.value <= idleSince.getTime())
      .map(({ name }) => ({ name })),
    notCounted:
      listed === undefined
        ? notSeen.map((reason) => `${repository}: ${reason}`)
        : used.flatMap(({ name, last }) => whyNot(name, last)),
  };
}

/** When a worktree was last committed to or edited, or was made, whichever is the latest. */
function lastUse(
  { folder, head, lastCommit }: ListedWorktree,
  one: Result<MeasuredWorktree, string> | undefined,
  { changedAt }: Pick<LookContext, 'changedAt'>,
): Result<number, string> {
  if (one?.ok !== true) {
    return one ?? err('it was not looked at');
  }
  if (lastCommit === undefined && !/^0+$/u.test(head)) {
    return err('the time of its last commit could not be read');
  }
  const made = changedAt(posix.join(folder, '.git'));
  return made === undefined
    ? err('the time when it was made could not be read')
    : ok(Math.max(made.getTime(), lastMoved(one.value)));
}

/**
 * What lies in the worktrees of the project's clones, which the live sessions work in.
 *
 * @remarks
 * Every worktree that git lists is looked at, the clone's own folder included, wherever it stands. Two
 * things are measured of each: the commit at its head, and its changes in no commit, with the time when the
 * newest was made. A digest of both is its mark, which tells the next look whether it moved.
 *
 * @packageDocumentation
 */

import { createHash } from 'node:crypto';
import { posix } from 'node:path';

import { err, ok, type Result } from '@oaknational/result';

import type { Project, ProjectClone } from './clones.js';
import { fewAtATime, git, linesOf, type LookContext, whyNot } from './look.js';
import { compareMarks, type MarksCompared, type WorktreeMarks } from './worktree-marks.js';

/** How many lines of one worktree's status are shown. */
const STATUS_LINES = 10;

/** One worktree that moved since the last check. */
export interface MovedWorktree {
  readonly folder: string;
  /** The commit at its head, which can be read in the clone's own folder too. */
  readonly head: string;
  /** The time of the commit at its head; absent where it has none, or this could not be seen. */
  readonly lastCommit?: string;
  /** Its branch, then its changes in no commit, cut short. */
  readonly status: readonly string[];
}

/** What lies in the worktrees of one repository. */
export interface WorktreeWork {
  readonly repository: string;
  readonly worktrees: readonly MovedWorktree[];
  /** How many more worktrees there are, which did not move. */
  readonly quietWorktrees: number;
  readonly notSeen: readonly string[];
}

/** The last check, which a look compares with. */
export interface Before {
  readonly since: Date;
  /** The marks that it left; absent where there are none, and then the times tell what moved. */
  readonly marks: WorktreeMarks | undefined;
}

/** What lies in the worktrees, over every repository. */
export interface WorktreeLook extends Pick<MarksCompared, 'moved' | 'marks'> {
  readonly listed: readonly ListedRepository[];
  /** Each listed worktree as it was measured, by its folder. */
  readonly measured: ReadonlyMap<string, Result<MeasuredWorktree, string>>;
  readonly repositories: readonly WorktreeWork[];
  /** The worktrees that could not be read, each with the reason. */
  readonly unreadable: readonly string[];
}

/** A worktree as git lists it. */
export interface ListedWorktree {
  readonly folder: string;
  readonly head: string;
  /** The time of the commit at its head; absent where it has none, or this could not be seen. */
  readonly lastCommit: string | undefined;
  /** Whether it was added to the clone; the clone's own folder was not, and git lists it first. */
  readonly linked: boolean;
}

/** A worktree as it was measured. */
export interface MeasuredWorktree extends ListedWorktree {
  readonly status: readonly string[];
  /** When the newest of its changes in no commit was made; absent where it has none. */
  readonly changedAt: Date | undefined;
}

/** One repository, and the worktrees that git lists of it. */
export interface ListedRepository {
  readonly repository: string;
  /** Its worktrees; absent where git did not list them. */
  readonly listed: readonly ListedWorktree[] | undefined;
  readonly notSeen: readonly string[];
}

/** See what lies in every worktree of each clone. */
export async function lookAtWorktrees(
  project: Project,
  before: Before,
  context: LookContext,
): Promise<WorktreeLook> {
  const repositories = await Promise.all(project.clones.map((clone) => listOf(clone, context)));
  const all = repositories.flatMap(({ listed }) => listed ?? []);
  const measured = new Map(
    await fewAtATime(all, async (worktree) => [worktree.folder, await measure(worktree, context)]),
  );
  const now = new Map(all.map((one) => [one.folder, markOf(one, measured.get(one.folder))]));
  const allListed = repositories.every(({ listed }) => listed !== undefined);
  const { moved, marks, differs } = compareMarks(now, before.marks ?? {}, allListed);
  const hasMoved = (worktree: MeasuredWorktree): boolean =>
    before.marks === undefined
      ? lastMoved(worktree) >= before.since.getTime()
      : differs(worktree.folder);
  return {
    listed: repositories,
    measured,
    repositories: repositories.map((repository) => workOf(repository, measured, hasMoved)),
    moved,
    marks,
    unreadable: [...measured].flatMap(([folder, one]) => whyNot(folder, one)),
  };
}

/** The mark of a worktree. Its branch line is left out: a fetch changes that. */
function markOf(
  { head }: ListedWorktree,
  one: Result<MeasuredWorktree, string> | undefined,
): string {
  const changes =
    one?.ok === true
      ? [one.value.changedAt?.getTime(), ...one.value.status.slice(1)]
      : 'cannot be read';
  return createHash('sha256')
    .update(JSON.stringify([head, changes]))
    .digest('hex');
}

/** List the worktrees of a clone, with the times of their commits, in two commands. */
async function listOf(
  { folder, fullName: repository }: ProjectClone,
  context: LookContext,
): Promise<ListedRepository> {
  const printed = await git(folder, ['worktree', 'list', '--porcelain'], context);
  const entries = printed.ok ? worktreesIn(printed.value) : [];
  // A worktree on a branch without a commit has a head of zeros.
  const heads = new Set(entries.map(({ head }) => head).filter((head) => !/^0+$/u.test(head)));
  const logged =
    heads.size === 0
      ? ok('')
      : await git(folder, ['log', '--no-walk', '--format=%H %cI', ...heads], context);
  const times = logged.ok ? linesOf(logged.value) : [];
  return {
    repository,
    listed: printed.ok
      ? entries.map((entry) => ({ ...entry, lastCommit: valueOf(entry.head, times) }))
      : undefined,
    notSeen: [
      ...whyNot('the worktrees', printed),
      ...whyNot('the times of the commits in the worktrees', logged),
    ],
  };
}

/**
 * The worktrees that `git worktree list --porcelain` names. One whose folder is gone is still listed,
 * as `prunable`, and is none; a bare repository has no files.
 */
function worktreesIn(porcelain: string): readonly Omit<ListedWorktree, 'lastCommit'>[] {
  return porcelain.split('\n\n').flatMap((entry, index) => {
    const lines = linesOf(entry);
    const folder = valueOf('worktree', lines);
    const head = valueOf('HEAD', lines);
    const gone = lines.some((line) => /^prunable\b/u.test(line));
    return folder === undefined || head === undefined || gone
      ? []
      : [{ folder, head, linked: index > 0 }];
  });
}

/** What follows a name in the one line that begins with it. */
function valueOf(name: string, lines: readonly string[]): string | undefined {
  return lines.find((line) => line.startsWith(`${name} `))?.slice(name.length + 1);
}

async function measure(
  worktree: ListedWorktree,
  context: LookContext,
): Promise<Result<MeasuredWorktree, string>> {
  const printed = await git(
    worktree.folder,
    // Each file by its own name, unquoted: a folder's time does not tell of an edit inside it.
    ['status', '--short', '--branch', '--no-renames', '--untracked-files=all', '-z'],
    context,
  );
  if (!printed.ok) {
    return printed;
  }
  const status = printed.value.split('\0').filter((entry) => entry !== '');
  const times = status
    .slice(1)
    .map((entry) => lastTouched(worktree.folder, entry.slice(3), context)?.getTime() ?? 0);
  const newest = times.reduce((latest, time) => Math.max(latest, time), 0);
  return ok({ ...worktree, status, changedAt: newest === 0 ? undefined : new Date(newest) });
}

/** When a file was last changed; for one that is gone, the nearest folder that is left, which its removal changed. */
function lastTouched(
  folder: string,
  name: string,
  { changedAt }: Pick<LookContext, 'changedAt'>,
): Date | undefined {
  let path = posix.join(folder, name);
  let found = changedAt(path);
  while (found === undefined && path.startsWith(`${folder}/`)) {
    path = posix.dirname(path);
    found = changedAt(path);
  }
  return found;
}

function workOf(
  { repository, listed, notSeen }: ListedRepository,
  measured: ReadonlyMap<string, Result<MeasuredWorktree, string>>,
  hasMoved: (worktree: MeasuredWorktree) => boolean,
): WorktreeWork {
  const seen = (listed ?? []).map(({ folder }) => ({
    folder,
    one: measured.get(folder) ?? err('it was not looked at'),
  }));
  const read = seen.flatMap(({ one }) => (one.ok ? [one.value] : []));
  const moved = read.filter(hasMoved);
  return {
    repository,
    worktrees: moved.map(({ folder, head, lastCommit, status }) => ({
      folder,
      head,
      ...(lastCommit === undefined ? {} : { lastCommit }),
      status: cut(status),
    })),
    quietWorktrees: read.length - moved.length,
    notSeen: [
      ...notSeen,
      ...seen.flatMap(({ folder, one }) => whyNot(`the worktree ${folder}`, one)),
    ],
  };
}

/** The later of a worktree's last commit and its newest change in none. */
export function lastMoved({ lastCommit, changedAt }: MeasuredWorktree): number {
  const committed = lastCommit === undefined ? 0 : Date.parse(lastCommit);
  return Math.max(committed, changedAt?.getTime() ?? 0);
}

function cut(lines: readonly string[]): readonly string[] {
  const more = lines.length - 1 - STATUS_LINES;
  return more > 0 ? [...lines.slice(0, STATUS_LINES + 1), `and ${String(more)} more`] : lines;
}

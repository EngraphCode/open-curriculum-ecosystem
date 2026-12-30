/**
 * The worktrees of a clone, as git lists them.
 *
 * @packageDocumentation
 */

import { ok } from '@oaknational/result';

import type { ProjectClone } from './clones.js';
import { git, linesOf, type LookContext, whyNot } from './look.js';

/** How git writes the branch of a worktree: this, and then its name. */
const HEADS = 'refs/heads/';

/** A worktree as git lists it. */
export interface ListedWorktree {
  readonly folder: string;
  readonly head: string;
  /** The time of the commit at its head; absent where it has none, or this could not be seen. */
  readonly lastCommit: string | undefined;
  /** Whether it was added to the clone; the clone's own folder was not, and git lists it first. */
  readonly linked: boolean;
  /** Whether it stands on a branch whose work the owner directs elsewhere. */
  readonly elsewhere: boolean;
}

/** One repository, and the worktrees that git lists of it. */
export interface ListedRepository {
  readonly repository: string;
  /** Its worktrees; absent where git did not list them. */
  readonly listed: readonly ListedWorktree[] | undefined;
  readonly notSeen: readonly string[];
}

/** List the worktrees of a clone, with the times of their commits, in two commands. */
export async function listWorktrees(
  { folder, fullName: repository, elsewhere }: ProjectClone,
  context: LookContext,
): Promise<ListedRepository> {
  const printed = await git(folder, ['worktree', 'list', '--porcelain'], context);
  const entries = printed.ok ? worktreesIn(printed.value, elsewhere) : [];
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
function worktreesIn(
  porcelain: string,
  elsewhere: ReadonlySet<string>,
): readonly Omit<ListedWorktree, 'lastCommit'>[] {
  return porcelain.split('\n\n').flatMap((entry, index) => {
    const lines = linesOf(entry);
    const folder = valueOf('worktree', lines);
    const head = valueOf('HEAD', lines);
    const branch = valueOf('branch', lines)?.slice(HEADS.length);
    const gone = lines.some((line) => /^prunable\b/u.test(line));
    return folder === undefined || head === undefined || gone
      ? []
      : [
          {
            folder,
            head,
            linked: index > 0,
            elsewhere: branch !== undefined && elsewhere.has(branch),
          },
        ];
  });
}

/** What follows a name in the one line that begins with it. */
function valueOf(name: string, lines: readonly string[]): string | undefined {
  return lines.find((line) => line.startsWith(`${name} `))?.slice(name.length + 1);
}

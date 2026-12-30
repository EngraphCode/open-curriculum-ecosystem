/**
 * What lies in the worktrees of the project's clones, which the live sessions work in.
 *
 * @packageDocumentation
 */

import { posix } from 'node:path';

import type { Project, ProjectClone } from './clones.js';
import { git, linesOf, type LookContext } from './look.js';

/** How many lines of one worktree's status are shown. */
const STATUS_LINES = 10;

/** What lies in the worktrees of one repository. */
export interface WorktreeWork {
  readonly repository: string;
  /** Each worktree with a commit, or a change that is in no commit, since the given time. */
  readonly worktrees: readonly {
    readonly folder: string;
    readonly lastCommit: string;
    /** Its branch, then its changes in no commit, cut short. */
    readonly status: readonly string[];
  }[];
  /** How many more worktrees there are, with neither. */
  readonly quietWorktrees: number;
  readonly notSeen: readonly string[];
}

/** See what lies in the worktrees that each clone keeps under its own `.claude/worktrees/`. */
export function lookAtWorktrees(
  project: Project,
  since: Date,
  context: LookContext,
): Promise<readonly WorktreeWork[]> {
  return Promise.all(project.clones.map((clone) => worktreesOf(clone, since, context)));
}

async function worktreesOf(
  clone: ProjectClone,
  since: Date,
  context: LookContext,
): Promise<WorktreeWork> {
  const listed = await git(clone.folder, ['worktree', 'list', '--porcelain'], context);
  if (!listed.ok) {
    const notSeen = [`the worktrees: ${listed.error}`];
    return { repository: clone.fullName, worktrees: [], quietWorktrees: 0, notSeen };
  }
  const worktrees: WorktreeWork['worktrees'][number][] = [];
  const notSeen: string[] = [];
  let quietWorktrees = 0;
  for (const folder of worktreeFolders(clone.folder, listed.value)) {
    const committed = await git(folder, ['log', '-1', '--format=%cI'], context);
    const status = await git(folder, ['status', '--short', '--branch'], context);
    if (!committed.ok || !status.ok) {
      notSeen.push(`the worktree ${folder}`);
      continue;
    }
    const lines = linesOf(status.value);
    const lastCommit = committed.value.trim();
    const moved =
      Date.parse(lastCommit) >= since.getTime() ||
      lines.slice(1).some((line) => changedSince(folder, line, since, context));
    if (moved) {
      worktrees.push({ folder, lastCommit, status: cut(lines) });
    } else {
      quietWorktrees += 1;
    }
  }
  return { repository: clone.fullName, worktrees, quietWorktrees, notSeen };
}

/**
 * Whether what a line of the status names was changed since a time. A file that is gone, or whose name
 * git writes in another way, has no time to be read, and counts as changed.
 */
function changedSince(folder: string, line: string, since: Date, context: LookContext): boolean {
  const name = line.slice(3).split(' -> ').at(-1) ?? '';
  const changedAt = context.changedAt(posix.join(folder, name));
  return changedAt === undefined || changedAt.getTime() >= since.getTime();
}

/** The folders under a clone's own `.claude/worktrees/` that `git worktree list --porcelain` names. */
function worktreeFolders(clone: string, porcelain: string): readonly string[] {
  const mark = 'worktree ';
  return linesOf(porcelain)
    .filter((line) => line.startsWith(`${mark}${clone}/.claude/worktrees/`))
    .map((line) => line.slice(mark.length));
}

function cut(lines: readonly string[]): readonly string[] {
  const more = lines.length - 1 - STATUS_LINES;
  return more > 0 ? [...lines.slice(0, STATUS_LINES + 1), `and ${String(more)} more`] : lines;
}

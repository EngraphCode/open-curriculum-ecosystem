/**
 * The `cleanup` action of `claude-agent-ops`: list the agent worktrees that
 * hold no change, and remove them only when removal is asked for.
 *
 * @packageDocumentation
 */
import { join } from 'node:path';

import { err, isErr, map, ok, type Result } from '@oaknational/result';

import type { GitRunner } from '../coordination/git.js';

/** The agent worktrees of one repository, and what can be done with them. */
export interface AgentWorktrees {
  readonly names: readonly string[];
  /** The worktree's modified and untracked files; an error where git cannot say. */
  readonly readChanges: (name: string) => Result<readonly string[], Error>;
  readonly remove: (name: string) => Result<void, Error>;
  /** Drop git's records of worktrees whose folders are already gone. */
  readonly prune: () => Result<void, Error>;
}

export interface CleanupReport {
  readonly lines: readonly string[];
  readonly failed: boolean;
}

const IGNORED_FILES_NOTE =
  'Removing a worktree also deletes its ignored files, such as .env.local, and git does not ' +
  'refuse that. See them with: git -C .claude/worktrees/<name> status --ignored';

/**
 * Without `remove` this only reads. A worktree that has changes, or whose
 * state cannot be read, is kept either way.
 */
export function cleanUpAgentWorktrees(
  worktrees: AgentWorktrees,
  options: { readonly remove: boolean },
): CleanupReport {
  const judged = worktrees.names.map((name) => ({ name, keep: reasonToKeep(worktrees, name) }));
  const kept = judged.flatMap(({ name, keep }) =>
    keep === undefined ? [] : [`KEEP ${name} (${keep})`],
  );
  const removable = judged.flatMap(({ name, keep }) => (keep === undefined ? [name] : []));
  return options.remove
    ? removeWorktrees(worktrees, removable, kept)
    : listWorktrees(removable, kept);
}

function reasonToKeep(worktrees: AgentWorktrees, name: string): string | undefined {
  const changes = worktrees.readChanges(name);
  if (isErr(changes)) {
    return `state not read: ${describeError(changes.error)}`;
  }
  return changes.value.length > 0 ? 'has changes' : undefined;
}

function listWorktrees(removable: readonly string[], kept: readonly string[]): CleanupReport {
  const next =
    removable.length === 0
      ? ['No worktree to remove.']
      : [
          IGNORED_FILES_NOTE,
          `Nothing was removed. To remove ${removable.length}: claude-agent-ops cleanup --remove`,
        ];
  return {
    lines: [...kept, ...removable.map((name) => `WOULD REMOVE ${name}`), ...next],
    failed: false,
  };
}

function removeWorktrees(
  worktrees: AgentWorktrees,
  removable: readonly string[],
  kept: readonly string[],
): CleanupReport {
  const failures = removable.flatMap((name) => {
    const removed = worktrees.remove(name);
    return isErr(removed) ? [`FAIL ${name} (${describeError(removed.error)})`] : [];
  });
  const pruned = worktrees.prune();
  const pruneFailure = isErr(pruned) ? [`FAIL prune (${describeError(pruned.error)})`] : [];
  return {
    lines: [
      ...kept,
      ...failures,
      ...pruneFailure,
      `Removed ${removable.length - failures.length} worktrees`,
    ],
    failed: failures.length + pruneFailure.length > 0,
  };
}

/** The error on one line: git's own message follows the command that failed. */
function describeError(error: Error): string {
  return error.message.trim().replaceAll('\n', ': ');
}

/**
 * The agent worktrees as git sees them. Removal is never forced, so git itself
 * refuses a worktree that has gained a change since it was read, or is locked.
 */
export function createAgentWorktrees(input: {
  readonly root: string;
  readonly names: readonly string[];
  readonly runGit: GitRunner;
}): AgentWorktrees {
  const { root, names, runGit } = input;
  const pathOf = (name: string) => join(root, '.claude', 'worktrees', name);
  return {
    names,
    readChanges: (name) => readChanges(runGit, pathOf(name)),
    remove: (name) =>
      map(runGit(['worktree', 'remove', '--', pathOf(name)], root), () => undefined),
    prune: () => map(runGit(['worktree', 'prune'], root), () => undefined),
  };
}

function readChanges(runGit: GitRunner, worktreePath: string): Result<readonly string[], Error> {
  const prefix = runGit(['rev-parse', '--show-prefix'], worktreePath);
  if (isErr(prefix)) {
    return prefix;
  }
  if (prefix.value.trim() !== '') {
    return err(new Error('a folder inside another checkout, not a worktree'));
  }
  // The mode is given because a person's git config can hide untracked files.
  const status = runGit(['status', '--porcelain', '--untracked-files=normal'], worktreePath);
  return isErr(status) ? status : ok(status.value.split('\n').filter((line) => line !== ''));
}

/**
 * The marks of the worktrees, by which a check tells what moved since the last one.
 *
 * @packageDocumentation
 */

import { typeSafeEntries } from '@oaknational/type-helpers';

import type { CheckState } from './schedule.js';

/**
 * A digest of each worktree, by its folder: its head, its changes in no commit and the time of the newest.
 * That one cannot be read is part of it, so this counts as moved once, and again only when it changes.
 */
export type WorktreeMarks = NonNullable<CheckState['worktrees']>;

/** What a comparison of the marks tells. */
export interface MarksCompared {
  /**
   * Whether any worktree moved or was added, or this could not be told. One that is gone does not count:
   * each is removed once its branch has merged, and nothing in it is left to read. What was committed there
   * shows when it is pushed.
   */
  readonly moved: boolean;
  /** What the next check compares with. Where a repository could not be listed, its earlier marks stay. */
  readonly marks: WorktreeMarks;
  /** Whether the worktree in this folder has another mark than before, or had none. */
  readonly differs: (folder: string) => boolean;
}

/**
 * Compare the marks of now with those of the last check.
 *
 * @param allListed - Whether git listed the worktrees of every repository.
 */
export function compareMarks(
  now: ReadonlyMap<string, string>,
  before: WorktreeMarks,
  allListed: boolean,
): MarksCompared {
  const earlier = new Map(typeSafeEntries(before));
  const differs = (folder: string): boolean => now.get(folder) !== earlier.get(folder);
  return {
    moved: !allListed || [...now.keys()].some(differs),
    marks: Object.fromEntries([...(allListed ? [] : earlier), ...now]),
    differs,
  };
}

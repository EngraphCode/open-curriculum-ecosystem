/**
 * Whether the looks of a check found anything new, which decides whether an agent is started.
 *
 * @packageDocumentation
 */

import type { PushedLook } from './pushed-work.js';
import type { CheckState } from './schedule.js';
import type { WorktreeLook } from './worktrees.js';

/** Whether anything moved since the last check, pushed or not, or this could not be told. */
export function hasMoved(state: CheckState, pushed: PushedLook, worktrees: WorktreeLook): boolean {
  return (
    state.lastCheckAt === undefined ||
    pushed.branches === undefined ||
    pushed.branches !== state.branches ||
    worktrees.digest === undefined ||
    worktrees.digest !== state.worktrees ||
    pushed.repositories.some(
      (work) => work.pullRequestsChanged.length > 0 || work.notSeen.length > 0,
    )
  );
}

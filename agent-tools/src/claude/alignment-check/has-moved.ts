/**
 * Whether the looks of a check found anything new, which decides whether an agent is started.
 *
 * @packageDocumentation
 */

import type { AgentStart } from '../goal-gate/index-of-files.js';
import type { PushedLook } from './pushed-work.js';
import type { CheckState } from './schedule.js';
import type { WorktreeLook } from './worktrees.js';

/**
 * Whether anything moved since the last check, pushed or not, or this could not be told.
 *
 * @param starts - The starts of agents since then. One that was refused moved nothing.
 */
export function hasMoved(
  state: CheckState,
  pushed: PushedLook,
  worktrees: WorktreeLook,
  starts: readonly AgentStart[],
): boolean {
  return (
    state.lastCheckAt === undefined ||
    pushed.branches === undefined ||
    pushed.branches !== state.branches ||
    worktrees.moved ||
    starts.some(({ allowed }) => allowed) ||
    pushed.repositories.some(
      (work) => work.pullRequestsChanged.length > 0 || work.notSeen.length > 0,
    )
  );
}

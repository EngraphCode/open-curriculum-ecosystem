# PR Lifecycle: after the merge

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this after a pull request has merged, and before a superseded one is closed.

## Phase 8 — After merge

1. **Tell the owner that it has merged,** now. A Coordinator does so only where its agent file says so. Where a Lead Coordinator runs, the Lead decides whether the owner needs it: a Coordinator tells the Lead only what its template names, anyone else tells the Lead, and not the owner.
2. **Where another seat is live, announce each merge,** by direct message or on the comms stream, without exception. After several merges, name for each who reads its late findings.
3. **Read everything once more** ([phase 3](phase-3-harvest.md)), when no review that was asked for is unfinished and no review run is live. A round that was running at the merge still posts. Name any surface you could not read. If the owner says that it is settled, it is settled.
   - **A late finding goes to a new branch with its own pull request,** never to the merged branch: a push there lands nowhere.
4. **Put what is left over in a tracked home** before the lane closes: the plan that owns the work, or the thread record that the next seat reads. The closing event points there. An event alone is not a home: events are untracked and are cleared away.
5. **Clean up,** as [leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md) says. First check, against a freshly fetched default branch, whether the head is its ancestor.
   - Remove the worktree first, then delete the branch as the bot with `merge-bot retire`, which needs no leave for a proven ancestor. Never `git push --delete`. Confirm that it is gone.
   - A branch that is no ancestor is deleted only when a recorded comparison proves that its content is in the default branch, or when somebody with the standing to abandon it has said so in a place that can be cited. Record its tip, and read it again just before.
   - Update the continuity records and close the claims.

**A branch does not outlive its merge,** whatever a note says: the repository can delete it. Work that goes on has a new branch and a pull request of its own.

**A superseded pull request closes only when each change it carried is in a merged successor,** or is shown to be superseded. Matching commit ids are not the test.

# PR Lifecycle: after every push

Part of [the `pr-lifecycle` skill](../SKILL.md). Read this after every push to an open pull request.

## Phase 6 — After EVERY push, re-fetch; resolve only what is settled

1. **See that it is still OPEN.** A push to the branch of a merged pull request succeeds and lands nowhere. If it reads MERGED, check `git merge-base --is-ancestor <tip> origin/<base>`; what did not get in goes by cherry-pick to a new branch. Delete the old one only once that has landed, by [leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md).
2. **Read all feedback again** ([phase 3](phase-3-harvest.md)). "0 unresolved" is a moment, not a state: a bot can write minutes after the push. Read again when you call it ready, and once more after you mark a draft ready, since that can bring new reviewers in. `pnpm agent-tools pr state <n>` judges no finding in the body of a review and reads no local review: read those yourself, and name that reading where you say that it is ready.
3. **Answer each thread** with the commit and what changed, then resolve it. Resolve only what is settled, never to clear a field. A script that resolves is given one thread's id, and the unresolved count is read back: a script with a wider reach can resolve every open thread at once.
4. **Ask for no new review because you pushed.** `pr state` says what each reviewer still owes; [asking for a review](asking-for-a-review.md) says when to ask.
5. **You own the loop until it merges,** never the owner. Keep [the watch](phase-5-watch.md) running from the first push. Say that a round is settled only as [the state machine](review-round-state-machine.md) defines it.

**After a cure, read again the place where the fault was; after a merge or an update, look again for each edit that matters:** a merge with no conflict can still drop one. To see whether something reached a branch, compare with that branch's own file as it is now, never with a three-dot difference, and look for several short phrases, not for one wrapped line.

**One push for all the findings of a round.** Each push can open a new round and runs the checks again.

**A push can take away an approval,** where the ruleset has `dismiss_stale_reviews_on_push`. Where the owner's approval is needed, land everything first, the description too, and then ask for it. An approval that vanished after a push is this setting, not a change of mind.

**On a branch that the owner also writes:** fetch just before each commit. If a push is refused, stop, and read who wrote the commits that came in. His version wins: merge it in, keep the history, and name what of yours survives. Hold your replies until the push has landed.

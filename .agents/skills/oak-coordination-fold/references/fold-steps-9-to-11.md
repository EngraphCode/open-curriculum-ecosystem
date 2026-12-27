# Coordination Fold: steps 9 to 11

Part of [the `coordination-fold` skill](../SKILL.md). Read this as soon as the fold PR has merged, before any
push. When a foreign index lock appears in the coordination worktree, read
[`fold-start.md`](fold-start.md) again.

9. Retire the folded branch. No successor is cut at the fold: the next branch is cut,
   in a worktree, when a session has records and no branch of work to put them on
   ([`cutting-the-branch.md`](cutting-the-branch.md)). Until then, records go on the
   branch of the work they belong to.
   `merge-bot retire` proves every name of the branch merged before it deletes any,
   and refuses a branch that a worktree has checked out. So read the branch's name in
   the coordination worktree (`git branch --show-current`), read the default branch's
   name as step 4 says
   ([`fold-steps-4-to-6.md`](fold-steps-4-to-6.md)) and fetch it
   (`git fetch origin "<default>:refs/remotes/origin/<default>"`), and detach that
   worktree: `git switch --detach origin/<default>`, run in it. Every other live seat is told
   first, and the detach is made once each has answered that it is not mid-commit there.
   Silence is no answer, nor is a deadline that has passed; for a session that has closed,
   whoever was handed its lane answers, and for one that is open and silent, the
   owner, asked through your Coordinator; until then the worktree stays as it is. The detach carries
   uncommitted files across, and refuses rather than overwrite one. Then run
   `pnpm agent-tools merge-bot retire --branch <folded branch>` in it: it deletes
   the remote branch as the bot, reads it back absent, and then deletes the local one
   ([leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md)).
   Where the remote branch is already gone, it deletes the local names alone.
   On a refusal (exit 3) nothing is deleted: read its reason. Where a tip is not
   merged, `git switch <folded branch>` takes the worktree back; otherwise mend the
   cause and run it again. A failure (exit 1) can come after a delete: read what it reports of
   each name, mend the cause and run it again.
   A tip that reads unmerged holds commits made after the merge, or the fold was
   merged by a squash: surface it, and never delete it on that reading. A
   squash-merged fold is retired as [leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md) says, with the worktree left
   detached, on a recorded comparison of its content with the default branch, since
   `merge-bot retire` refuses it.
   Commits made after the merge go by a lane pull request, from a branch
   cut at that tip, and the folded branch is deleted once that has merged and
   `merge-bot retire` accepts it (four record commits reached a folded branch after the owner merged its
   fold PR by hand, 2026-09-26; one instance). After the merge, nothing is
   pushed to the folded NAME, whatever became of the ref: where the host
   deleted it at the merge, a push recreates it one commit beyond the fold,
   where it reads folded on the pull request and live on the remote and costs
   a second fold pull request (299 for one records commit, 2026-10-02); where
   the ref survived, it is retired as above, and a push would
   only add to what the proof must carry. Nothing is committed in
   the detached worktree: a commit there is on no branch. A file still uncommitted
   there goes, by its writer, to the branch of that writer's work, or to the next
   coordination branch. The worktree is then retired as [leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md) says.
   GitHub's auto-delete of a merged head is
   not relied on: both folded heads of 2026-09-27 survived their merges. After the fold merges, and again if the default branch
   moves during or just after the ceremony, bring the primary checkout up to date
   (`git merge --ff-only origin/<default>`, run there) and rebuild it promptly: until
   then, the primary's dist and its generated read models run the
   earlier contract. Two things reach the primary at different moments: a
   rule, plan or hook command is read from source and arrives with the
   fast-forward, while compiled tooling arrives only with the rebuild
   after it (a `PreCompact` hook registered on the default branch was absent from
   the primary at that day's compaction, 2026-09-25, because the default branch
   had not been merged in there); until the rebuild every seat's primary-dist
   tooling (renders, watchers, sends) is one contract behind — cosmetic for
   render-time formats, load-bearing the day a change alters event files (worked
   instance 2026-08-01: cross-branch format skew read as read-model drift).
10. **Refresh every branch-labelled surface**: where a heartbeat loop is armed, stop
    your own, by the id you recorded when you started it and never by its label, and
    re-arm it with the branch the seat works on next; append the fold entry, now with the merge sha, to the Lead's
    seated block, where one is seated; tell every other live seat of
    the fold, by direct message or on the canonical comms stream, so that each knows
    the branch is gone and where its records go. Then read the fold's clock from the API, never from the seat's sense of time:
    `pnpm --silent agent-tools coordination fold-clock --pr <fold PR>`
    prints one line (the ready-mark, checks green on the same required
    contexts the door reads, each vendor round, the merge, every interval in
    minutes from the ready-mark). A seat's reading of the push gate was
    wrong by three times (the retrospective of 2026-10-10). The owner's bound
    on a fold is ten minutes of wall time, his word of that day: where the fold
    passed it, put the line in the field notes with what held the fold up, in
    the seat's next records, on the branch of its work. A
    broadcast filled from a template by substitution is re-read whole
    before posting, not only at its placeholders; a template keeps every
    sentence that was true when it was written ("one review round" survived
    into a fold that took three, caught before posting, 2026-09-17).

## Checkpoint-not-closeout

11. The ceremony doubles as the durability checkpoint at a NON-terminal
    boundary: finish with a loss scan — `git status` clean, no unpushed
    refs, field notes and seated block current —
    with monitors up and the
    seat live. A terminal boundary (seat or session ending) is
    [`checkpoint`](../../../../.agent/skills/checkpoint/SKILL-CANONICAL.md)'s moment instead, which this
    skill never substitutes for.

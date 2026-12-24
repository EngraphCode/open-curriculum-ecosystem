# Coordination Fold: the ceremony, steps 3 to 10

Part of [the `coordination-fold` skill](../SKILL.md). Read this before the first commit of a fold (step 3), once the preconditions hold, and again on reaching each step from 4 to 10.

## Ceremony

3. Commit by explicit pathspec (`stage-by-explicit-pathspec`);
   lowercase-start subjects (commitlint).
4. `git fetch origin <default>`, then merge `origin/<default>` INTO the
   branch, where `<default>` is the repository's default branch
   (read from the remote and fetched first, then `git remote set-head
   origin --auto`, as the cut recipe does; `git symbolic-ref
   --short refs/remotes/origin/HEAD` then prints `origin/<default>`; a clone
   made before the default branch changed still names the old one until the
   refresh).
   Resolve the ref to a full sha in the same shell call as the merge, merge
   that sha, and write the merge message AFTER resolving, from
   `git log <head>..<sha>`: a remote-tracking ref moves whenever any hook or
   seat fetches, so a message written from an earlier reading names the wrong
   tip and the wrong content (two seats made this slip on one day, 2026-09-20;
   one merge message named #157 while the merge also carried #158).
   Probe the merge for silent stale-capture reverts (a clean merge can
   still revert an approved newer version — marker-probe suspicious
   files against the default branch) before pushing. When the default branch
   is merged into a recreated or already-folded branch, the merge is proved
   content-free only when `git merge-tree --write-tree origin/<default> <tip>`
   exits 0 and its printed tree id EQUALS `git rev-parse <tip>^{tree}` (the
   command prints a tree for every clean merge, content-changing ones
   included, so the equality is the proof, never the print): then say so in
   the pull request body and make no merge commit; otherwise merge
   (2026-10-02).
   The field notes resolve as a union of both sides' blocks in time order — unless
   the target branch's field notes were ROTATED since the snapshot, in which case keep
   the rotated file and run the semantic-merge skill's archive-coverage check
   (its step 10): diff every incoming block heading against the rotated field notes
   AND the rotation archive, content-grep before declaring a gap, and carry every
   genuinely absent block under a dated union note. Never filter by timestamp
   alone: the rotation's watermark commit is where to start looking, not the
   test, since a block authored on a third branch before the watermark and
   merged after it would be lost (2026-09-07). Two instrument defects caught at the
   2026-09-07 fold: a time key that failed on a heading written "16:xxZ" and
   sorted that block last (a tolerant key cures it), and a dropped blank line at
   one block joint that the markdownlint hook refused (MD032/MD022) — read the
   printed order before committing. Continuity records are edited in the
   coordination worktree by every seat while the fold snapshots them: each later
   edit re-dirties it, so the closing seat commits the continuity records LAST, and
   an edit made after the fold pull request has merged goes on the branch of its
   writer's work, or on the next coordination branch; a deletion that waited for the fold goes by its own
   pull request, as the skill's core says. A settings file the harness rewrites is
   held out of the sweep until its contract is verified or the owner rules on it;
   each hold is its own — a later harness rewrite is a new hold, never a
   continuation of an earlier one — and the hold's outcome (verified, or ruled and
   landed) is recorded on the live snapshot in the Director's handoff, never here.
5. Commit the fold entry on the folding branch, by pathspec, then push by the route
   [`pr-lifecycle` phase 1](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-1-before-opening.md)
   gives (item 2, or its block for a push of Markdown alone), with a 600s
   timeout; exit codes in-band and unpiped — a piped `$?` reads the pipe's tail,
   not the push.
   The fold entry is a dated block under Next Safe Steps in the tracked continuity
   index (`.agent/memory/operational/repo-continuity.md`), where it replaces the last
   fold's block; it is the pickup path for any
   checkout, since the machine-local record is finer grain that a seat elsewhere
   cannot read (a reviewer found the pickup map unreachable when the journal had
   stopped two days earlier, 2026-09-08). It is a few lines of state, the fold's
   pull request and the product-gravity line, and never a narrative of the fold:
   every sentence written here is a claim the fold's reviewers price. It carries no
   merge sha, which does not exist when it is written.
6. Mark the branch's draft PR ready as the fold PR with
   `pnpm agent-tools merge-bot pull-request ready --pr <n>`, which acts as the
   bot and mints its own token.
   The body carries the **product-gravity line** (rule Action 3):
   `moved for teachers: … / moved for the Practice: …` — honest, no
   quota, drift made glanceable. The description uses the template's §Scope
   with the records-class intake declared
   ([`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md) §Phase 2);
   cures batch into the declared settlement pushes, never one push per finding.
   A change never narrates its own state in the files it carries: the fold's
   records state what landed, and the branch's own state lives in the PR body,
   so a reviewer meets no sentence the merge itself made false (four of six
   findings on one fold, 2026-09-24; a pickup that said "first act: fold this
   branch" inside the branch whose merge made it false).
7. Arm a settle watch (Monitor) whose filter is loud on EVERY terminal
   state (`silence-is-never-liveness`). Full condition = the verdict
   `merge-bot merge` acts on, SETTLE-READY, which a fold meets as any pull
   request does: every reported check green, required by the default
   branch's rules or not; every status context those rules require green by
   name, read from the rules at run time; zero unresolved review threads;
   MERGEABLE; one review of any commit of the pull request, or a local
   review bound to its head; no requested
   review unfinished (the merge boundary's first condition,
   [`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/review-round-state-machine.md)
   item 5). A fold that nobody has reviewed is
   refused unless the seat gives its reason for none
   (`--no-review-reason-file`); where the fold's complexity justifies a
   review, the seat obtains one
   ([`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md)
   Phase 2's review request policy: a GitHub review on an assessment of
   risk, a local review where one can be made). Each finding is
   dispositioned before the merge: an over-bar finding cures on the fold, a
   below-bar one is rejected with rationale or routed.
8. Merge with `pnpm agent-tools merge-bot merge --pr <n>`, which judges the
   pull request and pins the head it judged, always by a merge commit
   ([`running-a-merge.md`](../../../../.agent/skills/change-custody/pr-lifecycle/references/running-a-merge.md)).
   On a refusal go back to step 7; never call the merge endpoint yourself.
9. Retire the folded branch. No successor is cut at the fold: the next branch is cut,
   in a worktree, when a session has records and no branch of work to put them on
   ([`cutting-the-branch.md`](cutting-the-branch.md)). Until then, records go on the
   branch of the work they belong to.
   The two blocks below are one act, a proof and what it reads. Put both, in this
   order, in one script file, and run that file by one plain command in the
   coordination worktree, which holds the folded branch. The first block reads that
   branch's name and the default branch's tip after the merge, and prints them:

   ```bash
   set -euo pipefail
   FOLDED="$(git branch --show-current)"
   NAME="$(git ls-remote --symref origin HEAD | sed -n 's#^ref: refs/heads/\(.*\)\tHEAD$#\1#p')"
   git fetch origin "${NAME}:refs/remotes/origin/${NAME}"
   git remote set-head origin --auto
   DEFAULT="$(git symbolic-ref --short refs/remotes/origin/HEAD)"
   BASE="$(git rev-parse "$DEFAULT")"
   echo "folded: $FOLDED base: $BASE"
   ```

   The folded branch (`$FOLDED`) is deleted once its local tip and its remote
   tip each read merged. The fetch
   above reads only the default branch, so probe the folded branch on the
   remote first, and fetch its tip into its tracking ref immediately before
   the proof and the delete:

   ```bash
   if git ls-remote --exit-code origin "refs/heads/$FOLDED" > /dev/null; then
     PROBE=0
   else
     PROBE=$?
   fi
   echo "probe: $PROBE (0: on the remote, 2: gone)"
   if [ "$PROBE" -eq 0 ]; then
     git fetch origin "+refs/heads/${FOLDED}:refs/remotes/origin/${FOLDED}" &&
       git merge-base --is-ancestor "$FOLDED" "$BASE" &&
       git merge-base --is-ancestor "origin/$FOLDED" "$BASE"
   elif [ "$PROBE" -eq 2 ]; then
     git fetch --prune origin && git merge-base --is-ancestor "$FOLDED" "$BASE"
   else
     echo "STOP: the remote read failed ($PROBE)" >&2
     false
   fi
   ```

   The probe exits 0 when the branch is on the remote, 2 when it is gone,
   and anything else on a failed read; the `if` captures that status, so
   the script, which has errexit set, still reaches the absent path. The script exits 0
   only when the proof holds, and any other status stops the deletion. A branch gone
   from the remote counts as deleted: its stale tracking ref is pruned, and
   only the local proof runs. The coordination worktree still holds the folded
   branch, and git refuses to delete a branch that is checked out, so once the
   proof holds, and immediately before the delete, that worktree detaches:
   `git switch --detach <base>`, with the base that the script printed, run in it. Every other live seat is told
   first, and the detach is made when none has said it is mid-commit there. It carries
   uncommitted files across, and refuses rather than overwrite one. Then run
   `pnpm agent-tools merge-bot retire --branch <folded branch>` in it: it proves
   each name of the branch merged, deletes the remote branch as the bot, reads it
   back absent, and then deletes the local one
   ([`deletions-never-ride-a-push`](../../../../.agent/rules/deletions-never-ride-a-push.md)).
   A tip that reads unmerged holds commits made after the merge, or the fold was
   merged by a squash: surface it, and never delete it on that reading. A
   squash-merged fold is retired by `worktree-hygiene` §6, on a recorded comparison
   of its content with the default branch, since `merge-bot retire` refuses it.
   Commits made after the merge go by a lane pull request, from a branch
   cut at that tip, and the folded branch is deleted once that has merged and
   the proof holds (four record commits reached a folded branch after the owner merged its
   fold PR by hand, 2026-09-26; one instance). After the merge, nothing is
   pushed to the folded NAME, whatever became of the ref: where the host
   deleted it at the merge, a push recreates it one commit beyond the fold,
   where it reads folded on the pull request and live on the remote and costs
   a second fold pull request (299 for one records commit, 2026-10-02); where
   the ref survived, it is retired through the proof above, and a push would
   only add to what the proof must carry. Nothing is committed in
   the detached worktree: a commit there is on no branch. A file still uncommitted
   there goes, by its writer, to the branch of that writer's work, or to the next
   coordination branch. The worktree is then retired by `worktree-hygiene` §6.
   A foreign index lock in the coordination worktree holds only the commits and
   the detach made there: the pull request's landing (records pass, ready-mark,
   review, settlement, the bot's merge) touches no local index and proceeds.
   GitHub's auto-delete of a merged head is
   not relied on: both folded heads of 2026-09-27 survived their merges
   (`worktree-hygiene` §3). After the fold merges, and again if the default branch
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
    the one that carries the folded branch's `--branch` label, and re-arm it with the
    branch the seat works on next; append the fold entry, now with the merge sha, to the Director
    seated block, where a Director is seated; tell every other live seat of
    the fold, by direct message or on the canonical comms stream, so that each knows
    the branch is gone and where its records go. Then read the fold's clock from the API, never from the seat's sense of time:
    `pnpm --silent agent-tools coordination fold-clock --pr <fold PR>`
    prints one line (the ready-mark, checks green on the same required
    contexts the door reads, each vendor round, the merge, every interval in
    minutes from the ready-mark); paste it into the fold's
    review-cost ledger row's Notes (a seat's reading of the push gate was
    wrong by three times, the retrospective of 2026-10-10; the owner's bound
    on a fold is ten minutes of wall time, his word of that day). The ledger row
    goes with the seat's next records, on the branch of its work. A
    broadcast filled from a template by substitution is re-read whole
    before posting, not only at its placeholders; a template keeps every
    sentence that was true when it was written ("one review round" survived
    into a fold that took three, caught before posting, 2026-09-17).

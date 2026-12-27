# Coordination Fold: steps 4 to 6

Part of [the `coordination-fold` skill](../SKILL.md). Read this on reaching step 4, after the sweep is
committed, and again on reaching step 5 and step 6. What
[`fold-start.md`](fold-start.md) says of every commit of a fold holds here, its precondition 2 is run
before each push, and the records pass of its precondition 3 runs beside the push of step 5.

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
   printed order before committing.
5. Commit the fold entry on the folding branch, by pathspec, then push by the route
   [`pr-lifecycle` phase 1](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-1-before-opening.md)
   gives (item 2, or its block for a push of Markdown alone). The push has no time
   limit: it runs where no tool timeout can end it, with output and exit code in a
   log, and the seat waits for the exit line with a Monitor re-armed at each expiry
   (a Monitor lasts at most 30 minutes, so the push does not run inside one), looking
   at each expiry whether the push still runs, so that a stuck one is seen. Exit codes
   are in-band and unpiped — a piped `$?` reads the pipe's tail, not the push.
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
   quota, drift made glanceable. The body keeps the cut time it was opened with.
   The description uses the template's §Scope
   with the records-class intake declared
   ([`pr-lifecycle`](../../../../.agent/skills/change-custody/pr-lifecycle/references/phase-2-description.md) §Phase 2);
   cures batch into the declared settlement pushes, never one push per finding.

Once the pull request is marked ready, read [`fold-steps-7-and-8.md`](fold-steps-7-and-8.md).

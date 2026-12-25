# Coordination Fold: the start, to step 3

Part of [the `coordination-fold` skill](../SKILL-CANONICAL.md). Read this before the first act of a fold. Steps 4 to 6 are in
[`fold-steps-4-to-6.md`](fold-steps-4-to-6.md).

## The bound on a fold

A fold past ten minutes is a finding, never read as normal. The owner,
2026-10-10, verbatim: "an HOUR is a ridiculous typical time for a fold,
ridiculous, and a clear signal of a process and engineering failure. 20
minutes would be somewhat excessive, 10 minutes would be acceptable. We have a
problem with our PR approaches and mechanisms". The retrospective of that day
measured seven folds at 25.9 to 57.8 minutes wall each: a
records-only push reaches CI within 2.1 to 3.8 minutes of its commit, a
vendor review round costs 3.9 to 7.8 minutes, and the door's floor was about
fourteen minutes before any finding. So no ceremony is added to a fold, and a
gate's duration is never stated from feel: it is read from the commit-to-CI
interval or the hook's own clock (where the estate's tooling carries
`coordination fold-clock --pr <n>`, it prints the intervals). A records commit on a coordination branch whose draft is ready is a
settlement push of the fold, so a spent fold budget freezes every seat's
records until the fold merges: fold early, or before the ready-mark's review
legs run. A records fold's findings land on the paragraph that states a
decision; a dated estimate line that records the hour's rulings cures count,
contradiction and wording in one push (2026-10-02 and 2026-10-03).

## Preconditions

1. Confirm that the coordination worktree (`git worktree list` names it)
   sits on the live coordination branch, that the primary checkout sits on
   the default branch, and that the coordination branch's draft PR, opened
   at the branch's first records push, is the
   one PR open for it (`gh pr list --repo <owner>/<name> --state open --head
   <branch>`). The listing names the branch: an unfiltered one returns every
   author's pull requests and stops at thirty, so on a repository other
   people share it can leave the draft out.
2. **Working-tree survey with ownership.** Classify every dirty and
   untracked path: (a) own work or settled fleet docs — fold them, with
   authorship named in the commit message for peer-authored files;
   (b) a peer's possible mid-edit — check completeness first (a settled
   edit reads whole: closing signature, complete table row, clean diff
   boundaries) and coordinate on their channel when in doubt. Never
   capture a half-state; never delete or revert anything found
   (`never-use-git-to-remove-work`). A directory no fleet seat wrote or
   claims can be wanted work, or a person's own files: it is left where it is,
   kept off the fold, and reported to the owner with its path, its size and
   what it appears to be. Nothing in it is committed or pushed until the owner
   says that it may be published (`precedence-is-not-approval`). Then it is
   copied to its own branch from the default branch in a worktree, with its own
   pull request counted toward the WIP limit, and the Practice agents decide
   whether it needs changes before it merges.
   Immediately before each push from the coordination worktree (step 5, and each settlement push),
   check by name each tracked file dirty at that moment
   (`git diff --name-only --diff-filter=d HEAD`), with
   `pnpm exec prettier --check --ignore-unknown -- <files>` and
   `pnpm exec markdownlint-cli2 --no-globs -- <the Markdown files>`: a
   push that runs the hook checks the working tree, so a fault in an
   uncommitted edit to a tracked file fails it, whoever made the edit.
   This checks named files, as the pre-commit hook
   does; it is not a gate run (`coordination-branch-rotation` clause 5
   at the fold). Link and machine-local-path validation has no by-name
   form: a push that fails on one names the file, which routes as below. A
   failing file that is a live peer's in-flight edit, class (b), routes to
   its owner for the cure, never edited or reverted by the folding seat,
   since a fixer's rewrite races the peer's next write; a class (a) file is
   cured and folded with its authorship named.
3. **A records pass before the ready-mark.** Every finding of the 2026-09-28
   rollover fold's review was a records slip; before the fold PR is marked
   ready, a read-only reviewer checks every carried record against the day's
   landings (shas, PR numbers, states), and where Copilot reviews
   by itself at the ready mark, the timeline is read after the mark. The pass
   runs BESIDE the opening push's gate, never after it (the gate was two to
   four minutes on a records push where the retrospective of 2026-10-10
   measured it, the pass about the same, and run in series the two spend
   half the owner's ten-minute bound before the ready-mark); it is bounded
   to the fold's own diff
   (`git diff origin/<default>...HEAD --stat`), briefed with the finding
   classes of the last three folds from their review-cost ledger rows (the
   retrospective of 2026-10-10 §Reconstruction names six: stale state a
   successor would act on, confidential material, a record's contract
   against practice, scope, arithmetic, doctrine contradiction; a seventh
   from 2026-10-03: a sentence about what a tool, hook or validator does
   written without its source and its configuration opened, "already" and
   "names none" its tells), and its
   slips are cured in one push before the ready-mark (the owner's decision
   of 2026-10-10 on that retrospective's proposal 3).

## What holds for every commit of a fold

Continuity records are edited in the
coordination worktree by every seat while the fold snapshots them: each later
edit re-dirties it, so the closing seat commits the continuity records LAST, and
an edit made after the fold pull request has merged goes on the branch of its
writer's work, or on the next coordination branch; a deletion that waited for the fold goes by its own
pull request, as the skill's core says. A settings file the harness rewrites is
held out of the sweep until its contract is verified or the owner rules on it;
each hold is its own — a later harness rewrite is a new hold, never a
continuation of an earlier one — and the hold's outcome (verified, or ruled and
landed) is recorded on the live snapshot in the handoff of the Lead
Coordinator or, where there is none, the one Coordinator that the others have
agreed on ("the Lead" on the core page), never here.

A change never narrates its own state in the files it carries: the fold's
records state what landed, and the branch's own state lives in the PR body,
so a reviewer meets no sentence the merge itself made false (four of six
findings on one fold, 2026-09-24; a pickup that said "first act: fold this
branch" inside the branch whose merge made it false).

A foreign index lock in the coordination worktree holds only the commits and
the detach made there: the pull request's landing (records pass, ready-mark,
review, settlement, the bot's merge) touches no local index and proceeds.

## Step 3

3. Commit by explicit pathspec (`stage-by-explicit-pathspec`);
   lowercase-start subjects (commitlint).

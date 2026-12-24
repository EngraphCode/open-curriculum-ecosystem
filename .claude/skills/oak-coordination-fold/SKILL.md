---
name: oak-coordination-fold
description: Fold the coordination branch to main, or cut one by its minted name. Use at the 72-hour trigger, before a boundary that needs the coordination record on main, at the owner's word, or when a session has records and no branch of work to put them on.
---

<!-- Generated from `.agent/skills/coordination-fold/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Coordination Fold

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Fold the live coordination branch to main — the full ceremony: ownership-aware dirty-file sweep, merge main in with a stale-capture probe, bot fold PR carrying the product-gravity line and the fold entry, full-condition merge, retirement of the folded branch, word to every other live seat, and a checkpoint-not-closeout loss scan. No successor is cut at the fold: the next branch is cut, in a worktree, when a session has records and no branch of work to put them on (the owner, 2026-12-23). Invoked when the rotation rule's 72-hour trigger is reached and folding now makes sense (the trigger sets no deadline: the owner's word of 2026-12-01), at owner word ("fold", "converge the coordination branch"), or before any boundary that needs the coordination record durable on main.

Executes the fold whose doctrine lives in
[`coordination-branch-rotation`](../../../.agent/rules/coordination-branch-rotation.md)
— the rule owns WHAT and WHEN; this skill owns the ceremony's HOW. The
Lead Coordinator or, where there is none, the one Coordinator that the others
have agreed on ("the Lead" below) gives the fold to a lane, whose seat works in the
coordination worktree, which holds the coordination branch. The primary
checkout stays on the default branch.

A coordination branch is always cut and named by the recipe in
[`references/cutting-the-branch.md`](../../../.agent/skills/coordination-fold/references/cutting-the-branch.md),
with the name the tool mints and never one typed by hand. A cut is that
recipe alone, and no part of a fold: it folds nothing and deletes nothing.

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
3. **A records pass before the ready-mark.** Once the fold PR is under
   review, a seat's records commit goes on the branch of its work and not on
   the folding branch; a seat with no branch of work waits for the merge and
   then cuts the next coordination branch: "a push now would move the verdicted tip and restart the round"
   (a Director's ruling, 2026-09-25; one instance). Every finding of the 2026-09-28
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
   of 2026-10-10 on that retrospective's proposal 3). The fold is
   the Lead's to give in a team session and the seat's own at n=1; it
   takes the slot at its time unless a synced holder waits for a leg, and a
   seat in another worktree that must write a record on the coordination
   branch does so by an append-mode scripted write into the coordination worktree,
   runs no git there, and names the paths to the folding seat.
**The branch carries shared coordination-home state only** — fleet state, doctrine and
memory surfaces, the class
[`coordination-branch-rotation`](../../../.agent/rules/coordination-branch-rotation.md)
clause 4 names. At the trigger check, read the commits since the cut: a work product with its
own review contract (a report, a source change, a plan under active edit) belongs on a
branch of its own, in the lane whose work it is; where no lane has it, the Lead gives it to one at
claim time. One found already on the
branch is never re-cut out of history; the fold PR names it in §Scope and declares the class
PDR-140 §Decision gives it: a served document or a plan under active edit is prose-class
and carries the intake (a served document: records-class, verification point merge); a
source change is code-class and stays on the review-round state machine, no intake. It
expects the rounds it brings. Worked instance, 2026-09-12: a 470-line exploration report
committed to the coordination branch drew thirty of the fold's thirty-eight findings, and the fold
took a day. Second instance, 2026-09-16 to 2026-09-19: a dedicated consolidation's doctrine
rode the coordination branch through four folds (#150, #152, #153, #155). Each fold was
large, the lifetime rule forced the next before the consolidation's own work could start,
and the last fold's whole content was records about the fold before it (twenty-three
findings, all true). A consolidation's doctrine edits are a work product with their own
review contract.

A disposition that deletes a span of a continuity record the coordination branch still appends to
waits for the fold and lands as its own small pull request cut from the folded default branch,
"never as the fold's own records commit (the fold prepends the seated block and nothing else on that
file)": a deletion made first on the default branch conflicts across the whole deleted span when the
fold merges (a Director's ruling with the lane's agreement, 2026-09-07, events dd5ac28e and
20f3c220).

## Where the rest is

Steps 3 to 10 of the ceremony are in one reference file. Read it in full at the moment its row names, before acting there.

| Read | When |
| --- | --- |
| [`references/ceremony.md`](../../../.agent/skills/coordination-fold/references/ceremony.md) | Before the first commit of a fold (step 3), once the preconditions hold, and again on reaching each step from 4 to 10: the steps are here whole, and "step 5" above means this file. Read it before the sweep is committed: step 4 holds a settings file the harness rewrites out of the sweep, and says which records are committed last. Open it again when a foreign index lock appears in the coordination worktree; when the default branch moves during or just after the ceremony; before any push once the fold PR has merged (nothing goes to the folded name); and when the folded branch's tip reads unmerged after the merge. Step 11, below, follows step 10 |

## Checkpoint-not-closeout

11. The ceremony doubles as the durability checkpoint at a NON-terminal
    boundary: finish with a loss scan — `git status` clean, no unpushed
    refs, field notes and seated block current —
    with monitors up and the
    seat live. A terminal boundary (seat or session ending) is
    [`checkpoint`](../../../.agent/skills/checkpoint/SKILL-CANONICAL.md)'s moment instead, which this
    skill never substitutes for.

## Related surfaces

- [`references/cutting-the-branch.md`](../../../.agent/skills/coordination-fold/references/cutting-the-branch.md)
  — how a coordination branch is named and cut, and why the name has a
  suffix.
- [`coordination-branch-rotation`](../../../.agent/rules/coordination-branch-rotation.md)
  — the doctrine: the rotation trigger and what rides the branch.
- [`silence-is-never-liveness`](../../../.agent/rules/silence-is-never-liveness.md)
  — the settle watch and heartbeat re-arm discipline.
- [`stage-by-explicit-pathspec`](../../../.agent/rules/stage-by-explicit-pathspec.md),
  [`never-use-git-to-remove-work`](../../../.agent/rules/never-use-git-to-remove-work.md)
  — the sweep's git discipline.

---
name: oak-coordination-fold
description: Fold the coordination branch to main, or cut one by its minted name. Use at the 72-hour trigger, before a boundary that needs the coordination record on main, at the owner's word, or when a session has records and no branch of work to put them on.
---

<!-- Generated from `.agent/skills/coordination-fold/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Coordination Fold

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Fold the live coordination branch to main — the full ceremony: ownership-aware dirty-file sweep, merge main in with a stale-capture probe, bot fold PR carrying the product-gravity line and the fold entry, full-condition merge, retirement of the folded branch, word to every other live seat, and a checkpoint-not-closeout loss scan. No successor is cut at the fold: the next branch is cut, in a worktree, when a session has records and no branch of work to put them on (the owner, 2026-12-23). Invoked when the 72-hour trigger is reached and folding now makes sense, at owner word ("fold", "converge the coordination branch"), or before any boundary that needs the coordination record durable on main.

**When to fold.** Seventy-two hours after the cut, decide whether to fold now, and say on the message stream which. It is a trigger and no
deadline (the owner, 2026-12-01: "that is just a trigger, it can rotate earlier if that makes sense, later if that would enable more
important work to be prioritised").

- **Earlier,** where the branch carries much work or its records are needed on the default branch. **Later,** where more important work
  comes first, which you name. Not on the clock alone, where it carries nothing beyond the last fold's own records.
- **Read the date in its name** when a session opens while one is live, and a Coordinator also at each check-in. Past the 72 hours the
  decision comes before any new work goes on that branch: the Coordinator's, or yours where you work alone. Where the hour matters,
  take it from the message that announced the branch, and never from its first commit.
- **Keep one coordination branch at a time.** Merge or replace a second on the day that it is seen: two sets of records grow apart. No
  other branch may live long.
- **Keep it easy to fold.** Commit its shared records from time to time, by path, not too often and never letting them build up, and
  bring the default branch in at quiet times. Read whole each memory or state file that both sides changed, before that merge is
  committed, and keep what both sides added: a line merge drops entries without a mark.

**The line on what moved.** The fold's pull request and the block that seats the Coordinator each carry one line, `moved for <the
product's people>: … / moved for the Practice: …`, in the product word of the host (here `teachers`). It names what the fold's window
delivered on each strand, with no quota and no judgement in it, so that a drift towards work on the Practice itself can be seen at a glance.

The
Lead Coordinator or, where there is none, the one Coordinator that the others
have agreed on ("the Lead" below) gives the fold to one of its own agents, as routine upkeep.
That agent works in the coordination worktree, which holds the coordination branch. The primary
checkout stays on the default branch.

A coordination branch is always cut and named by the recipe in
[`references/cutting-the-branch.md`](../../../.agent/skills/coordination-fold/references/cutting-the-branch.md),
with the name the tool mints and never one typed by hand. A cut is that
recipe alone, and no part of a fold: it folds nothing and deletes nothing.

## What rides the branch

Before any commit or push on this branch, in a fold or not: a folder that no seat wrote or claims
stays where it is, is kept out and is reported to the owner, and nothing in it is committed or pushed
until the owner says that it may be published. For any path that you did not write, first read
precondition 2 of [`references/fold-start.md`](../../../.agent/skills/coordination-fold/references/fold-start.md).

Immediately before each push from the coordination worktree, check by name each tracked file
dirty at that moment, as [precondition 2](../../../.agent/skills/coordination-fold/references/fold-start.md) says.

**Code never goes straight onto this branch,** however small it is and however sure you are. It enters only on another branch, by a pull
request in which somebody else reviews it before the merge. Code is source, workflows, hooks, settings kept as code, and anything that
runs or affects the checks. The test is "is this code?", and never "am I confident?". The owner, 2026-07-25, after changed versions of
dependencies were committed there on the author's own check: "Do not allow code into this repo without a first hand review, not ever".
Code found there already is taken out at once by `git revert`, and comes back by a pull request of its own.

**The branch carries shared coordination-home state only** — fleet state, doctrine and
memory surfaces. At the trigger check, read the commits since the cut: a work product with its
own review contract (a report, a source change, a plan under active edit) belongs on a
branch of its own, in the lane whose work it is; where no lane has it, the Lead gives it to one
agent of its own at claim time. One other than code found already on the
branch is never re-cut out of history; the fold PR names it in §Scope and declares the class
PDR-140 §Decision gives it: a served document or a plan under active edit is prose-class
and carries the intake (a served document: records-class, verification point merge); a
source change that the fold still carries is code-class and stays on the review-round state machine, no intake. It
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

Once the fold PR is under
review, a seat's records commit goes on the branch of its work and not on
the folding branch; a seat with no branch of work waits for the merge and
then cuts the next coordination branch: "a push now would move the verdicted tip and restart the round"
(a Director's ruling, 2026-09-25; one instance).

The fold is
the Lead's to give in a team session and the seat's own at n=1; it
takes the slot at its time unless a synced holder waits for a leg, and a
seat in another worktree that must write a record on the coordination
branch does so by an append-mode scripted write into the coordination worktree,
runs no git there, and names the paths to the folding seat.

## Where the rest is

Read each file in full at the moment its row names, before acting there.

| Read | When |
| --- | --- |
| [`references/cutting-the-branch.md`](../../../.agent/skills/coordination-fold/references/cutting-the-branch.md) | Before a coordination branch is cut or named. A cut reads this file and none of those below |
| [`references/fold-start.md`](../../../.agent/skills/coordination-fold/references/fold-start.md) | Before the first act of a fold, its survey of the working tree included, and when you weigh whether to fold now: the bound on a fold's time, preconditions 1 to 3, what holds for every commit of a fold, and step 3. Open it again before each push of the fold (precondition 2), and when a foreign index lock appears in the coordination worktree |
| [`references/fold-steps-4-to-6.md`](../../../.agent/skills/coordination-fold/references/fold-steps-4-to-6.md) | On reaching step 4, after the sweep is committed: the default branch merged in, the fold entry and the push, the ready-mark. Open it again on reaching step 5 and step 6 |
| [`references/fold-steps-7-and-8.md`](../../../.agent/skills/coordination-fold/references/fold-steps-7-and-8.md) | Once the fold PR is marked ready: the settle watch, the findings, the merge |
| [`references/fold-steps-9-to-11.md`](../../../.agent/skills/coordination-fold/references/fold-steps-9-to-11.md) | As soon as the fold PR has merged, before any push (nothing goes to the folded name): the branch's retirement, word to every seat, the fold's clock, the loss scan that ends the fold. Also when the default branch moves during or just after the ceremony, and when the folded branch's tip reads unmerged after the merge |

## Related surfaces

- [`references/cutting-the-branch.md`](../../../.agent/skills/coordination-fold/references/cutting-the-branch.md)
  — how a coordination branch is named and cut, and why the name has a
  suffix.

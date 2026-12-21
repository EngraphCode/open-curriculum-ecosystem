---
id: earlier-checkout-unlanded-work
node_type: delivery
name: "The earlier checkout's unlanded work"
overview: "Derive from git and GitHub the state of every piece of the earlier checkout's work and bring each below a draft pull request to one on the Engraph fork, or name it to the owner."
status: archived
ratified_by: null
ratified_date: null
ratified_where: null
serves: outcome-informed-practice-learning
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-21
---

# The earlier checkout's unlanded work

Disposition: archived, complete. All 28 local branches of the earlier checkout are landed on the
fork's `main`, and every loose item is settled (design §5); the pre-deletion check derives the
state again (design §8).

Order 1 of §7 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md), first because losing work is worse than losing a lesson. Approved by the owner on 2026-12-21 as part of the first of the three approved steps, within their cap of about 2M tokens in all.

## Goal

No work of the earlier checkout is uncommitted, committed but not pushed, or pushed but not in a
pull request, unless the owner has been told of it by name.

## User groups and value

- The owner: the checkout can be deleted without losing work.

## Mechanism

1. A script derives the state of every branch, stash and worktree of the earlier checkout from
   git and GitHub (uncommitted; committed but not pushed; pushed but not in a pull request; in a
   draft pull request; in an open pull request), and lists every `.diff` and patch file in its
   state and worktrees. Nothing is asserted by hand.
2. Each item in the first three states is carried to a draft pull request on the Engraph fork,
   never Oak's, or named to the owner when it is not the seat's to carry. The items the extraction
   nodes report as `unlanded-work` join the list as they arrive.
3. The script runs again at the pre-deletion check.

## Acceptance criteria (each with a proof — required)

1. The script's state table (item hash, state, pull request number, named-to-owner flag) is carried in
   the description of the node's pull request and shows no item in the first three states that is not named to
   the owner. Proof: `repo-safe`, the table and the script's pass line.
2. Every carried item is in at least a draft pull request. Proof: `repo-safe`, the pull requests'
   numbers in the script's output.

## Todos (optional; proofs on todos optional)

- The script and its first run: 60k tokens, tripwire 120k; each carrying pull request priced by
  count.

## Out of scope

- The 25 local commits already in draft pull requests, recorded only.
- Any remote of the earlier checkout, whose origin is Oak's: never touched.

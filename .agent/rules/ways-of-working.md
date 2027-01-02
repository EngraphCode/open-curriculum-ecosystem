---
classification: core
description: "How everyone handles work on its way to being delivered: what is pushed, how pull requests, branches and worktrees are kept, and how the feedback of agent reviewers is treated."
---

# Ways of Working Rules

These rules say how we handle work, whatever the work is.
What work is for, when it starts and when it counts as delivered is in `.agent/rules/planning-and-delivery.md`, and is not repeated here.

Every rule must have two ids, and a new rule gets both when it is written. The six random hex characters in code type are its canonical id: no two rules share one, it never changes, and it is the one to cite. The one in square brackets is for reading, and says which file the rule came into. Numbers are not an order, and none is used twice. A rule that moves to another file keeps both, and gets one more in brackets from that file.

## Pushes and pull requests

- [wow-001] `94fad5` Do not push any work that is not intended to be merged into the default branch. Record the results and conclusions of a trial in version control; its raw data need not be.
- [wow-002] `44950f` Pushed work must be in a draft or open PR.
- [wow-003] `887ecd` Do not close a PR that holds work we intend to keep. Closing it to get under the WIP limit is a dodge, not a solution.

## Branches and worktrees

- [wow-004] `1d5fd9` Delete a branch once it has merged, locally and on GitHub.
- [wow-005] `7255be` Delete a worktree once we are finished with it.
- [wow-006] `eda90e` Put every worktree under `.<vendor name>/worktrees`, for example `.claude/worktrees`.

## Feedback from agent reviewers

- [wow-007] `d1c030` Reviewers are sources of information to be critically assessed, in our context, against our goals. They are not authorities.
- [wow-008] `a547d7` Assess each finding by itself: is it true, does it matter to our goals, and is acting on it worth the cost? Open the thing it speaks of before you answer. Several reviewers saying the same does not make it true.
- [wow-009] `b90ca6` Whoever is responsible for the work decides what happens to each finding. A reviewer's verdict neither stops a merge nor permits one.
- [wow-010] `ddd188` Write on the PR what was decided about each finding that matters, and why. Do not ignore one in silence, and do not ask a reviewer to change a verdict so that the work can go on.
- [wow-011] `0f77f7` Never weaken or narrow what the human engineer asked for because a reviewer suggests it.

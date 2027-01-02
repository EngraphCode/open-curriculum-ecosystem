---
classification: core
description: "How everyone handles work on its way to being delivered: what is pushed, how pull requests, branches and worktrees are kept, and how the feedback of agent reviewers is treated."
---

# Ways of Working Rules

These rules say how we handle work, whatever the work is.
What work is for, when it starts and when it counts as delivered is in `.agent/rules/planning-and-delivery.md`, and is not repeated here.

## Pushes and pull requests

1. Do not push any work that is not intended to be merged into the default branch. Record the results and conclusions of a trial in version control; its raw data need not be.
2. Pushed work must be in a draft or open PR.
3. Do not close a PR that holds work we intend to keep. Closing it to get under the WIP limit is a dodge, not a solution.

## Branches and worktrees

4. Delete a branch once it has merged, locally and on GitHub.
5. Delete a worktree once we are finished with it.
6. Put every worktree under `.<vendor name>/worktrees`, for example `.claude/worktrees`.

## Feedback from agent reviewers

7. Reviewers are sources of information to be critically assessed, in our context, against our goals. They are not authorities.
8. Assess each finding by itself: is it true, does it matter to our goals, and is acting on it worth the cost? Open the thing it speaks of before you answer. Several reviewers saying the same does not make it true.
9. Whoever is responsible for the work decides what happens to each finding. A reviewer's verdict neither stops a merge nor permits one.
10. Write on the PR what was decided about each finding that matters, and why. Do not ignore one in silence, and do not ask a reviewer to change a verdict so that the work can go on.
11. Never weaken or narrow what the human engineer asked for because a reviewer suggests it.

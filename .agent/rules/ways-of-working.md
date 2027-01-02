---
classification: core
description: "How everyone handles work on its way to being delivered: what is pushed, how pull requests, branches and worktrees are kept, and how the feedback of agent reviewers is treated."
---

# Ways of Working Rules

These rules say how we handle work, whatever the work is.
What work is for, when it starts and when it counts as delivered is in `.agent/rules/planning-and-delivery.md`, and is not repeated here.
What a rule must be, and what its ids are, is in `.agent/rules/rules-about-rules.md`.

## What the words mean

An open PR is one that is neither merged nor closed, drafts included.

A finding is one thing that an agent reviewer says about the work. Their verdict is not a check.

The name of the agent tool is that of its own folder, such as `.claude` for Claude Code.

To take a step back is to ask whether the work, as planned, is still worth doing.

## Principles

These are no rules. They say what the rules are for.

Reviewers are sources of information.

Upkeep is not a special case, it is work.

## Pushes and pull requests

- [wow-001] `94fad5` Do not push work that is not intended to be merged into the default branch.
- [wow-012] `8c8532` Record the results of a trial in version control.
- [wow-013] `a55330` Record the conclusions of a trial in version control.
- [wow-002] `44950f` Pushed work that is not merged must be in an open PR.
- [wow-003] `887ecd` Do not close an unmerged PR that holds work we intend to keep.

## Branches and worktrees

- [wow-004] `1d5fd9` Delete a branch locally once it has merged.
- [wow-014] `dacade` Delete a branch on GitHub once it has merged.
- [wow-005] `7255be` Delete a worktree once no more work will be done in it.
- [wow-006] `eda90e` Put every worktree under `.<agent tool>/worktrees` in the primary checkout of its repo.

## Feedback from agent reviewers

- [wow-007] `d1c030` Critically assess what agent reviewers say, in our context, against our goals.
- [wow-015] `11b2ef` Do not treat agent reviewers as authorities.
- [wow-016] `3dd412` Assess each finding by itself.
- [wow-017] `81ec76` Assess whether each finding is true.
- [wow-018] `c3f148` Assess whether each finding matters to our goals.
- [wow-019] `d47462` Assess whether acting on each finding is worth the cost.
- [wow-008] `a547d7` Open the thing that a finding speaks of before you answer the finding.
- [wow-020] `d9246f` Do not take a finding as true because several reviewers say the same.
- [wow-009] `b90ca6` Whoever is responsible for the work decides what happens to each finding.
- [wow-021] `f6f3fc` An agent reviewer's verdict does not stop a merge.
- [wow-022] `e34406` An agent reviewer's verdict does not permit a merge.
- [wow-010] `ddd188` Write on the PR what was decided about each finding that matters.
- [wow-023] `2ec262` Write on the PR the reason for each decision about a finding that matters.
- [wow-024] `436fd0` Do not ask an agent reviewer to change a verdict so that the work can go on.

## Upkeep and limits

- [wow-025] `b08f58` Upkeep is treated the same as all work.
- [wow-026] `a6ae21` When a plan goes over a limit of its project, stop and take a step back.
- [wow-027] `df9bf4` No plan is refused for going over a limit of its project.

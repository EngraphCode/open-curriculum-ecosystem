---
classification: situational
description: "Count the unique files the branch has touched since main — pnpm agent-tools:branch-touched-files — at session start on a feature branch, after merging main, before broadening scope, and before a large commit or PR handoff. The sizes are a scope-shape signal: about 5 authored files is normal, 10 is acceptable; above 10 name what can be split off; at 20 or more stop widening the branch and give a split plan to the Coordinator or whoever started you. The failure shape is reading the number and continuing to implement; at 20 or more the next action is split analysis, never more code. Not a mechanical block: owner direction can override."
trigger: ceremony:commit ∪ session:open
---

# Monitor Branch Touched Files

## Rule

**Periodically check how many unique files the current branch has touched since
it diverged from main. Treat the count as a scope-shape signal, not a vanity
metric.**

Run:

```bash
pnpm agent-tools:branch-touched-files -- --base origin/main --head HEAD
```

Check at these moments:

- session start on a feature branch;
- after merging or rebasing main;
- before broadening scope beyond the active plan;
- before committing a large chunk or refreshing a PR handoff.

## Thresholds

About 5 authored files is normal and 10 is acceptable. Above 10, inspect the
list, name what can be split off, and go on. At 20 or more, stop widening the
branch, save what is in hand, and give a split plan to the Coordinator or
whoever started you. The exemptions in
[`design-work-for-small-prs`](design-work-for-small-prs.md) stand: leave
generated and archival files out of the count. The program still warns only at
50, 100 and 150, and prints "ok" below 50: go by the sizes in this rule, not
by its warnings.

## Behavioural Guidance

Above 10, write down the answers before continuing:

- Where are we now?
- Where do we need to get to?
- What impact and value is the branch meant to deliver?
- What is the shortest route from the current state to that target?
- Which file, package, product, documentation, or practice boundaries could
  become self-contained PRs that still land working value?
- Which work should be deferred, split, or explicitly declared out of scope so
  the branch stays reviewable?

At 20 or more, the next action should be planning and split analysis, not
more implementation. Prefer working, self-contained PRs over one oversized PR
that hides multiple decisions, test surfaces, and review concerns behind a
single diff.

The count does not mechanically block work. Owner direction can override it.
The rule exists to force visible judgement before a branch becomes too large to
review safely.

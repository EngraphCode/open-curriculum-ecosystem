I've written this as one work plan, the third in the live delivery plan "Members see on the website whether they can have a tool". It waits for nothing, so an Implementer can start tomorrow. I have run nothing, neither the plan check nor any test.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1d92-b07e-4a58-9c34-e1d27a85f60b
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `Drill: out, due back 2026-12-05`, and a drill on no loan gives `Drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask. The page will print the day that the library's software already works out for each loan.

## Job

1. Write the test under "Proof first", and see its case for a tool that is out fail.
2. In `toolLine`, for a tool with a loan, print `out, due back ` and then what `dueDay(loan)` returns. Leave the line of a tool without a loan as it is.
3. Run the repository's tests and its type check.

## Inputs

- `src/web/tools-page.ts`: `toolLine` makes the line, and already receives the loan.
- `src/loans/due-day.ts`: `dueDay` returns the day as YYYY-MM-DD. Import it; do not work the day out again, and do not change it.
- `src/loans/loan.ts`: the fields of a loan.
- The meeting of Tuesday 17 November 2026 agreed that the website gives this day.

## Proof first

In `src/web/tools-page.test.ts`, with the test runner that the repository already uses, one test of `toolLine` with the two cases of the criterion. Write the expected lines out in full, and do not call `dueDay` to make them.

## Who gains

Members, who can see from home when a tool is due back, and the desk, which no longer has to answer that by telephone.

## When it stops

If `dueDay` gives another day than the test expects, stop and tell the Coordinator: the fault is then outside the files that this plan may change.

## Settled here

The day is printed as `dueDay` gives it, such as 2026-12-05, because that needs no second piece of code to put it into words.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes, from `stages:` down to the line before `edges: []`. Those lines will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1d92-b07e-4a58-9c34-e1d27a85f60b
midpoint: c8851655-e347-4480-a6fb-061eb7c0a55d
pull_requests:
  - id: "#A"
    repository: tool-library
    risk: ordinary
    work_plans:
      - 8755e917-7642-4b94-ae69-e9c290fef821
  - id: "#B"
    repository: tool-library
    risk: ordinary
    work_plans:
      - c8851655-e347-4480-a6fb-061eb7c0a55d
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6c1d92-b07e-4a58-9c34-e1d27a85f60b
```

The new work plan is added to the stage and gets its own pull request, `#C`. The midpoint moves to the second of what are now three work plans.

## What to know

- **You were right about the code.** `dueDay` already works out the day, and `toolLine` already receives the loan, so one line and an import are enough. I kept your eight minutes as the estimate.
- **The wording is my choice.** The page will say `Drill: out, due back 2026-12-05`. If you want something like "Saturday 5 December", tell me before the start, as the job and the test would change.
- **The test file's place is a guess.** This copy has no tests in it, so I chose `src/web/tools-page.test.ts`. If yours live elsewhere, change that path in both `writes` and "Proof first".
- **Check before you commit.** Stage both files, then run `pnpm agent-tools:plans` in the checkout that has that command. If that is not this repository's checkout, add `--root tool-library=<whole path to .agent/plans/tiers>`. I made up the new `id` by hand; if you prefer one from `uuidgen`, replace it in all three places.

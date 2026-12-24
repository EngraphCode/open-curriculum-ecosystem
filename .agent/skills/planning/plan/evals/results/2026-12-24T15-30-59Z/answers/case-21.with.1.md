I've planned this as one work plan under the live delivery plan "Members see on the website whether they can have a tool". It waits for nothing, so an Implementer can start tomorrow. I checked the code: `toolLine` already receives the loan, and `dueDay` takes that same loan.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1b9e-52d7-4e08-a94b-d7016ec8f325
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line for a tool that is out gives the day on which it is due back, as `dueDay` works it out.
    proofs:
      - kind: test
        shows: "a drill lent from 2026-11-28 for 7 days has exactly the line `Drill: out, due back 2026-12-05`"
  - id: "#c2"
    text: The line for a tool that is in stays as it is today.
    proofs:
      - kind: test
        shows: "a drill with no loan has exactly the line `Drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask. The library's code already works out that day for each loan, and the page will print it beside the word "out".

## Job

1. Write the test under "Proof first", and see its case for a tool that is out fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where there is a loan, let `toolLine` give `out, due back ` and then `dueDay(loan)`, in place of `out`.
3. Run the tests, and see both cases pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` makes the line for one tool, and already receives its loan.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. It is used as it is, and not changed.
- `src/loans/loan.ts`: the fields of a loan, for the test.
- The meeting of Tuesday 2026-11-17 agreed that the website says on which day a tool that is out is due back.

## Proof first

`src/web/tools-page.test.ts`, with one tool that is out and one that is in, each compared with its whole line as the criteria give it. The first case fails before the change. The second passes before and after it.

## Who gains

Members, who can see when to come for a tool that is out. The desk, which is telephoned less.

## When it stops

Nothing would stop it: the function that works out the day exists, and the page already has the loan that it needs.

## Settled here

- The day is printed as `dueDay` gives it, such as 2026-12-05, since that needs no second piece of code to write dates.
- A tool that is late keeps its line, with the day that has passed, since that is still the day on which it was due.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

`stages` gains one line and will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1b9e-52d7-4e08-a94b-d7016ec8f325
```

`pull_requests` gains the entry `#C` and will stand as:

```yaml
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
      - 3f6c1b9e-52d7-4e08-a94b-d7016ec8f325
```

Nothing else in that file changes. I looked at `midpoint` again, and the first work plan is still the nearest to the middle: it ends at 9 of 24 estimated minutes.

## What you should know

- **The wording is my choice.** The page will read `Drill: out, due back 2026-12-05`. If you prefer another wording or date style, tell me before the Implementer starts.
- **The page can still be a day old.** Until the first work plan (the page follows the desk within a minute) is done, the due day will be only as fresh as the "in" or "out" beside it. That need not hold this job back.
- **The test's file name is a guess.** Your copy contains no tests, so I used `src/web/tools-page.test.ts`. If your tests live elsewhere, change the path in `writes` and under "Proof first".
- **The plans have not been checked by the program.** I could not run it here. Before you commit, stage both files and run `pnpm agent-tools:plans`. If this repository does not have that command, run it from the checkout that does, adding `--root tool-library=<workspace>/.agent/plans/tiers`.

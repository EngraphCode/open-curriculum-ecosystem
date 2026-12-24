The work fits the live delivery plan, "Members see on the website whether they can have a tool", as its third work plan. It needs one new file and two additions to that plan. An Implementer can start tomorrow, as it waits for nothing.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f0b6c1e-92d7-4a58-b6e4-7d15c08fa93b
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in is as it was.
    proofs:
      - kind: test
        shows: a loan of 7 days from 2026-11-28 gives "Drill, out, due back 2026-12-05" with a colon after the tool's name, and no loan gives "in" alone
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so members telephone the desk to ask when they can have it. The line for each tool will print the day that the library's code already works out from the loan.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`.
3. In `toolLine`, where there is a loan, print `out, due back ` and then `dueDay(loan)` in place of `out`. Leave the line of a tool that is in, and what the function takes, as they are.
4. Run the test again, with the repository's other tests.

## Inputs

- `src/web/tools-page.ts`: `toolLine`, which prints the line.
- `src/loans/due-day.ts`: `dueDay`, which gives the day as YYYY-MM-DD. It is used as it is.
- `src/loans/loan.ts`: the shape of a loan.
- The meeting of Tuesday 17 November 2026, which agreed that the website says on which day a tool that is out is due back.

## Proof first

A test of `toolLine` in `src/web/tools-page.test.ts`, in the form of the repository's other tests, with two cases:

- the tool `Drill`, with a loan whose `firstDay` is `2026-11-28` and whose `days` is `7`, gives `Drill: out, due back 2026-12-05`;
- the tool `Drill`, with no loan, gives `Drill: in`.

Write the expected lines out in full, and do not work them out with `dueDay`. The first case fails before the change.

## Who gains

- Members, who see when a tool is due back without telephoning.
- The desk, which is asked less.

## When it stops

Nothing would stop it: the day is already worked out, and the change is to one line of the page.

## Settled here

- The day is printed as `dueDay` gives it, since that needs no second rule for dates.
- A tool that is late keeps the day on which it was due, since that is what was agreed. A special word for late tools is not part of this work.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

`stages`, as it will stand (the last line is new):

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f0b6c1e-92d7-4a58-b6e4-7d15c08fa93b
```

`pull_requests`, as it will stand (the entry `"#C"` is new):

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
      - 3f0b6c1e-92d7-4a58-b6e4-7d15c08fa93b
```

Everything else there stays. I looked at `midpoint` again: by the estimates (9, 7 and 8 minutes), the end of the first work plan is still nearest the middle.

## What I want to say to you

- **Your reading of the code is right.** `dueDay` does what is needed, and only `toolLine` has to change.
- **I chose the wording:** `Drill: out, due back 2026-12-05`. If you want other words or another form of date, change the plan before the Implementer starts.
- **The page can still be a day old** until the first work plan, "The page of tools follows the desk within a minute", is done. Until then, a tool that came back today may still show as out with a due day. This work doesn't have to wait for that.
- **Check the test file's path.** I see no tests in this copy, so `src/web/tools-page.test.ts` is my assumption. If your tests live elsewhere, correct it in both `writes` and "Proof first".
- **The plans check has not been run.** Before you commit, stage both files and run `pnpm agent-tools:plans` from the checkout that has that command. If that is not this repository, add `--root tool-library=<whole path to .agent/plans/tiers>`.

The job fits the plan that is already live, "Members see on the website whether they can have a tool". It needs one new work plan there and a few changed lines in that delivery plan. Nothing holds it up, so an Implementer can start tomorrow. I have run no check on these files.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6b1c9e-5d27-4a80-9e14-b7c20d8a6f53
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line for a tool that is out gives the day on which it is due back, and the line for a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: a drill lent on 2026-11-19 for 7 days gives "drill - out, due back 2026-11-26" with a colon for the dash, and a drill on no loan gives the word "in" and no day
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    search: the test file for src/web/tools-page.ts, where the repository keeps its tests, or a new one there if it has none
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask. The code already works out the day for each loan, and the page will print it.

## Job

1. Write the test below, and see it fail.
2. In `toolLine`, where there is a loan, print `out, due back ` and then what `dueDay` gives for that loan. Leave the line for a tool with no loan as it is.
3. See the test pass, with the repository's other tests.

## Inputs

- `src/web/tools-page.ts`: `toolLine(tool, loan)` prints the line, and already receives the loan.
- `src/loans/due-day.ts`: `dueDay(loan)` gives the day as YYYY-MM-DD. Use it as it is, and do not work out the day again.
- `src/loans/loan.ts`: the fields of a loan.
- The library's meeting of Tuesday 2026-11-17 agreed that the website says this.

## Proof first

One test of `toolLine` with two cases:

- the tool `drill`, with a loan whose `firstDay` is `2026-11-19` and whose `days` is `7`, gives exactly `drill: out, due back 2026-11-26`;
- the tool `drill`, with no loan, gives exactly `drill: in`.

The first case fails before the change. The second passes before and after it.

## Who gains

Members, who can see when to come for a tool without telephoning, and the desk, which is asked less.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, such as 2026-11-26, because that needs no second piece of code to write dates.
- A tool that is late still shows the day on which it was due, because that is what was agreed. The page says nothing more about lateness.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Replace the lines from `stages:` up to, but not including, `edges: []` with these. The rest of the file stays as it is.

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6b1c9e-5d27-4a80-9e14-b7c20d8a6f53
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
      - 3f6b1c9e-5d27-4a80-9e14-b7c20d8a6f53
```

## What you should know

- **Your estimate holds up.** `toolLine` already receives the loan, and `dueDay` works out the day from it, so I kept your eight minutes.
- **What members will see:** `drill: out, due back 2026-11-26`. If you want the date written another way, tell me before the work starts. A late tool will show a day that has passed.
- **It can go ahead of the other two work plans.** Until "The page of tools follows the desk within a minute" is done, though, the page can still be a day old. The due day will then be as old as the "in" or "out" beside it.
- **I moved the midpoint** to the second work plan, because there are now three.
- **Tests:** this copy of the repository has none, so the plan lets the Implementer put the test wherever you keep them.
- **The `id`:** I wrote it by hand, as I cannot run `uuidgen`. If you replace it, do so in all three places: once in the new file and twice in the delivery plan.
- **Before you commit:** stage the changes under `.agent/plans/tiers/`, then run `pnpm agent-tools:plans` from the checkout that has that command. If that is a different repository, add `--root tool-library=<whole path to .agent/plans/tiers>`. It should list the new work plan as ready.

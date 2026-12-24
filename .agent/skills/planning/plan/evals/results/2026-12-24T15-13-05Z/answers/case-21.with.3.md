I've written one new work plan, number 3, under the live delivery plan "Members see on the website whether they can have a tool". That plan already takes on what the page says of each tool. The code bears you out: `toolLine` already receives the loan, so it only has to call `dueDay`. The work waits for nothing, so an Implementer can start tomorrow.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 5d0c7e92-3b1f-4a68-9e47-c2f86a1b7d35
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in is as before.
    proofs:
      - kind: test
        shows: a tool on loan has the day that the loan is due in its line, and a tool with no loan has only the word "in"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask. The code already works out the day that a loan is due, and the page will print it.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/web/tools-page.ts`, have `toolLine` print `<tool>: out, due back <day>` for a tool with a loan. Take the day from `dueDay`, as it returns it.
3. Leave the line of a tool with no loan as it is, `<tool>: in`.
4. See the test pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine`, which already receives the loan.
- `src/loans/due-day.ts`: `dueDay`, which gives the day as YYYY-MM-DD. Use it unchanged.
- `src/loans/loan.ts`: the fields of a loan.
- The library's meeting of 17 November 2026 agreed that the website says this.

## Proof first

`src/web/tools-page.test.ts`, with two cases:

- A drill lent from 2026-11-28 for 7 days gives `drill: out, due back 2026-12-05`. This fails before the change.
- A drill with no loan gives `drill: in`. This passes before the change and after it.

## Who gains

Members, who can see when to come for a tool, and the desk, which is telephoned less.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, since that needs no second format.
- A tool that is late keeps the day on which it was due, since that is what was agreed. The page does not mark it as late.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only `stages` and `pull_requests` change, by one added line and one added entry. The lines from `stages:` to `edges: []` will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 5d0c7e92-3b1f-4a68-9e47-c2f86a1b7d35
midpoint: 8755e917-7642-4b94-ae69-e9c290fef821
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
      - 5d0c7e92-3b1f-4a68-9e47-c2f86a1b7d35
edges: []
```

I looked at the midpoint again and kept it: the first work plan's 9 minutes is still the end nearest the middle of the 24 now planned.

## What you should know

- **Check before you commit:** I have run nothing. Stage both files, then run `pnpm agent-tools:plans` in the checkout that has that command, and mend any error it prints. If that is not this repository's checkout, add `--root tool-library=<whole path to .agent/plans/tiers>`.
- **Test file:** this copy of the repository contains no tests, so `src/web/tools-page.test.ts` is my choice of place. If yours are kept elsewhere, change that path in `writes` and under "Proof first" before you save.
- **Wording:** members will read `drill: out, due back 2026-12-05`. If you want the day written another way, such as "5 December", tell me before the work starts, because the job and the test would both change.
- **Late tools:** a tool that is late will show a due day that has passed, so some members may still telephone about those.
- **Old list:** until work plan 1 is done, the page may still be a day old. A tool returned today could then still show as out, with a due day.

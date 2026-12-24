The job fits the live delivery plan, "Members see on the website whether they can have a tool", as its third work plan. That means one new file and one changed file. It waits for nothing, so an Implementer can start tomorrow.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6b1c92-5d0e-4a7b-9c48-e1a27d86f35b
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says on which day it is due back.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives exactly `drill: out, due back on 2026-12-05`"
  - id: "#c2"
    text: The line of a tool that is in stays as it was, with no day.
    proofs:
      - kind: test
        shows: "a drill with no loan gives exactly `drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. Today it says only "out", so people telephone the desk to ask. The code that works out the day is already there, and the page will use it.

## Job

1. Write the two tests under "Proof first", and see the first one fail.
2. In `toolLine`, for a tool with a loan, print `<tool>: out, due back on <day>`, where the day is what `dueDay(loan)` returns. Leave the line of a tool with no loan as it is.
3. Run both tests, and see them pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` prints the line, and already receives the loan.
- `src/loans/due-day.ts`: `dueDay` returns the day as YYYY-MM-DD. Use it as it is, and do not work out the day again.
- `src/loans/loan.ts`: the fields of a loan. The page does not print the member.
- The meeting of Tuesday 2026-11-17 agreed that the website says this day.

## Proof first

In `src/web/tools-page.test.ts`, one test for each criterion, with the values given there. The first fails before the change. The second passes before and after it.

## Who gains

Members, who can see at home when to come for a tool that is out. The desk, which is telephoned less.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, since nothing more was asked for.
- A tool that is late still shows the day on which it was due, since that is what was agreed.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes. These lines, from `stages:` up to `edges: []`, will stand like this:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6b1c92-5d0e-4a7b-9c48-e1a27d86f35b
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
      - 3f6b1c92-5d0e-4a7b-9c48-e1a27d86f35b
edges: []
```

I moved `midpoint` to the second work plan, because there are now three.

## What to know

- **You were right about the code.** `dueDay` gives the day, and `toolLine` already receives the loan. I kept your eight minutes, which is within the ten-minute limit for a work plan.
- **Please check the test's path.** This copy of the repository holds no tests, so `src/web/tools-page.test.ts` is my assumption. If yours live elsewhere, change the path under `writes` and under "Proof first" before you save.
- **I chose the wording.** The line will read `drill: out, due back on 2026-12-05`. If you want the date written another way, tell me before work starts, because the test expects that exact text.
- **The page can still be a day old.** Until the first work plan is done, a tool that has just come back may still show as out, now with a day. That is no reason to wait.
- **The plans are not checked yet.** I could not run anything here. Stage both files, then run `pnpm agent-tools:plans` from the checkout that has that command, before you commit. If that is a different checkout, add `--root tool-library=<whole path to .agent/plans/tiers>`.

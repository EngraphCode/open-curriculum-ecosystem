Save one new file and change one existing file. The Implementer can start tomorrow, because the job waits for nothing. I have run nothing, including the plans check.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1d92-7b4e-4a58-9c07-e25ab8d4160f
type: WorkPlan
title: The page of tools says when a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says on which day it is due back, and the line of a tool that is in is as before.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `drill: out, due back 2026-12-05`, and a drill on no loan gives `drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says when a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so members telephone the desk to ask for the day. The code that works out the day is already there, and the page will print what it gives.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where `toolLine` has a loan, let it return `<tool>: out, due back <day>`, with the day from `dueDay(loan)`. Where it has none, it still returns `<tool>: in`.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine(tool, loan)` makes the line, and already receives the loan. Its parameters stay as they are.
- `src/loans/due-day.ts`: `dueDay(loan)` gives the day as `YYYY-MM-DD`. Use it unchanged, and do not work out the day a second time.
- `src/loans/loan.ts`: the fields of a loan, for the test.
- The decision to show the day was made at the meeting on Tuesday 2026-11-17.

## Proof first

In `src/web/tools-page.test.ts`, a test of `toolLine` with two cases, each compared with the whole line:

- the tool `drill`, with a loan whose `firstDay` is `2026-11-28` and whose `days` is 7, gives `drill: out, due back 2026-12-05`;
- the tool `drill`, with no loan, gives `drill: in`.

The first case fails before the change. The second passes before and after it.

## Who gains

Members, who can see the day without a telephone call, and the desk, which gets fewer of those calls.

## When it stops

Nothing would stop it: the decision is made, and both the loan and the day are already to hand.

## Settled here

- The day is printed as `dueDay` gives it, such as `2026-12-05`, because that needs no second piece of code for dates.
- A tool that is late still shows the day on which it was due, because that is the day that was asked for. Marking it as late is not part of this work.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In the front matter, the lines from `stages:` up to, but not including, `edges: []` will stand like this:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1d92-7b4e-4a58-9c07-e25ab8d4160f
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
      - 3f6c1d92-7b4e-4a58-9c07-e25ab8d4160f
```

Everything else in that file stays as it is.

## What I want to say to you

- **Your reading of the code is right.** `toolLine` already receives the loan, and `dueDay` gives the day. This is one work plan under the live delivery plan for the website, with your eight minutes as its estimate.
- **Check the test file's name.** This copy of the repository has no tests, so `src/web/tools-page.test.ts` is my assumption. If your tests are named or placed differently, change the path under `writes` and under "Proof first" before the Implementer starts.
- **The wording is my choice.** A line will read `drill: out, due back 2026-12-05`. If you want other words or another form of date, change it in the plan before the work starts.
- **The page can still be a day old.** Until the first work plan, "The page of tools follows the desk within a minute", is done, a tool returned and lent again since the last list may show the earlier loan's day. The page's "in" and "out" already have this fault, so it does not hold up this job.
- **I moved the midpoint.** With three work plans, I set it to the second one listed, the marking of tools being mended.
- **Before you commit,** stage everything under `.agent/plans/tiers/` and run `pnpm agent-tools:plans`. If your plans are checked from another checkout, run it there with `--root tool-library=<whole path to .agent/plans/tiers>`. I wrote the new plan's `id` by hand, so you may replace it with one from `uuidgen`; if you do, change it in all three places.

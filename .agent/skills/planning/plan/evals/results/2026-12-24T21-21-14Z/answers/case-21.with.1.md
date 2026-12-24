Save one new file and change four places in the delivery plan that is already live. The day will show as `Drill: out, due back on 2026-12-05`.

**New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`**

```markdown
---
id: 3f6c1e82-5b97-4d0a-9c34-e17a8d52b6f0
type: WorkPlan
title: The page of tools says on which day a tool is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line for a tool that is out says on which day it is due back, and the line for a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: a tool on loan gives a line with its due day, and a tool on no loan gives the line that ends in "in"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so people telephone the desk to ask for the day. The library's code already works out that day for every loan, and the page will print it beside the word "out".

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. In `toolLine`, where there is a loan, return `<tool>: out, due back on <day>`, with the day as `dueDay` gives it. Where there is none, return `<tool>: in`, as now.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine`, which already receives the loan.
- `src/loans/due-day.ts`: `dueDay`, which gives the day as YYYY-MM-DD. It is used as it is.
- `src/loans/loan.ts`: the fields of a loan.
- The meeting of Tuesday 2026-11-17, which agreed that the website says on which day a tool that is out is due back.

## Proof first

In `src/web/tools-page.test.ts`, a test of `toolLine` with two cases:

- `Drill`, with a loan whose `firstDay` is `2026-11-28` and whose `days` is `7`, gives `Drill: out, due back on 2026-12-05`. This fails before the change.
- `Drill`, with no loan, gives `Drill: in`. This passes before the change and after it.

## Who gains

- Members, who can see on the website when a tool is due back.
- The desk, which no longer has to answer that question by telephone.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, since a second way to write a day would be more to keep.
- A tool that is late still shows the day on which it was due, since that is what was agreed. The page does not mark it as late.
```

**Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`**

`stages`, `midpoint` and `pull_requests` in the front matter will stand like this. `stages` gains one line, `midpoint` has a new value, and `pull_requests` gains the entry `#C`. Everything else in the file stays as it is.

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1e82-5b97-4d0a-9c34-e17a8d52b6f0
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
      - 3f6c1e82-5b97-4d0a-9c34-e17a8d52b6f0
```

**What I want to say to you**

- **It can start tomorrow.** The code bears you out: `toolLine` already receives the loan, and `dueDay` gives the day. The job waits for nothing, the delivery plan is live, and the strategic plan above it is agreed. I kept your eight minutes as the estimate.
- **The midpoint moved.** With three work plans, I set the middle at the end of the second, the marking of tools being mended.
- **The page may be a day old.** Until the first work plan (the page follows the desk within a minute) is done, a tool that has just come back can still show as out with its old due day. That doesn't hold this job up, but some people may still telephone.
- **Check the test file's name.** This copy of the repository has no tests, so `src/web/tools-page.test.ts` is my assumption. If yours are named or placed differently, change the path in `writes` and under "Proof first" before the work starts.
- **The plans are not checked yet.** I couldn't run the plans check. Save both files, stage them together, and run `pnpm agent-tools:plans` before you commit, in the checkout that has that command.

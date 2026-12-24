The work fits the live delivery plan "Members see on the website whether they can have a tool", which takes on what the page says of each tool. I have made it one work plan, the third there. It waits for nothing, so an Implementer can start tomorrow. I have not run anything, including the plans check.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6b1c92-5d0e-4a7b-9e48-c17a20d5b6e3
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says on which day it is due back.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives the line `drill: out, due back 2026-12-05`"
  - id: "#c2"
    text: The line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: "a drill with no loan gives the line `drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask. The library's software already works out the day from the loan, and the page will print it.

## Job

1. Write the two tests under "Proof first", and see the first one fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where there is a loan, let `toolLine` return the tool's name, then `: out, due back `, then `dueDay(loan)`. Where there is none, it returns what it returns now.
3. Run the tests, and see both pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan, or `undefined` for a tool that is in.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the fields of a loan, for the tests.
- The meeting of Tuesday 2026-11-17 agreed that the website says this.

## Proof first

Two tests of `toolLine` in `src/web/tools-page.test.ts`, one for each criterion, with the values given there. The first fails until the page is changed. The second passes before and after.

## Who gains

Members, who can see from home when a tool is due back, and the desk, which is telephoned less.

## When it stops

It stops, and goes back to the Coordinator, if other code reads the words of this line, since the new words could break it. Search for uses of `toolLine` before the change.

## Settled here

- The day is printed as `dueDay` gives it, such as 2026-12-05, so that nothing new is needed to format it.
- A tool that is late still shows the day on which it was due, since that is what was agreed. The page does not mark it as late.
- This does not wait for [the work that keeps the page up to date](before-they-come-1-01.md). Until that is done, the day can be as old as the "in" or "out" beside it.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes. The lines from `stages:` to just before `edges: []` will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6b1c92-5d0e-4a7b-9e48-c17a20d5b6e3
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
      - 3f6b1c92-5d0e-4a7b-9e48-c17a20d5b6e3
```

This adds the new work plan and its own pull request. The midpoint moves from the first work plan to the second, because there are now three.

## What to know

- **The code bears you out.** `toolLine` already receives the loan and `dueDay` takes exactly that, so I kept your eight minutes.
- **The wording is mine.** The line will read `drill: out, due back 2026-12-05`. If you want other words or another form of date, change them before the Implementer starts: in criterion 1's proof, in Job step 2 and, for the date, under "Settled here".
- **The page can be a day old.** Until the first work plan is done, a tool just lent may still show as "in", with no day. The new line is still useful before then, so I did not make it wait.
- **The test file is my assumption.** Your copy has no tests in it. If yours live elsewhere, change that path under `writes` and "Proof first".

Before you commit, save and stage both files together, then run `pnpm agent-tools:plans` in the checkout that has your planning tools. If that is not this repository, add `--root tool-library=<full path to its .agent/plans/tiers>`. It should list the new work plan as ready.

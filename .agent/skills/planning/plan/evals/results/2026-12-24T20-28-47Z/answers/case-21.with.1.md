The job fits under the live delivery plan, `before-they-come-1`, which already says the page will "say more of each tool". The strategic plan above it was agreed in September and covers it, so it needs no further agreement. There is one new file, and one file changes.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 4d7b1e52-93c6-4f0a-8b2d-6ea17c35f908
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

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask. The function that writes a tool's line already has the loan, and will add the day that `dueDay` works out from it.

## Job

1. Search the repository for what uses `toolLine` or reads the text it returns.
2. Write the test below, and see it fail for the tool that is out.
3. In `toolLine`, where there is a loan, return `<tool>: out, due back <day>`, with the day from `dueDay(loan)`. Where there is none, still return `<tool>: in`.
4. Run the tests and the type check.

## Inputs

- `src/web/tools-page.ts`: `toolLine(tool, loan)`, where a loan that is `undefined` means that the tool is in.
- `src/loans/due-day.ts`: `dueDay(loan)` returns the day as `YYYY-MM-DD`. Use it as it is, and work out no day in the page.
- `src/loans/loan.ts`: the fields of a loan.
- The meeting of Tuesday 2026-11-17 agreed that the website says on which day a tool that is out is due back.

## Proof first

`src/web/tools-page.test.ts`, with the repository's own test runner and the two cases of `#c1`. If the page already has a test file, add them there instead.

## Who gains

- Members and other visitors to the website, who see when a tool is due back without telephoning.
- The desk, which is asked less.

## When it stops

If step 1 finds something other than the page that relies on the line ending in `out`, stop before changing it and tell the Coordinator.

## Settled here

- The day is shown as `dueDay` gives it, such as `2026-12-05`: it can be read in only one way, and needs no new code.
- A tool that is late keeps the same words with its past day: that is still the day on which it was due.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Replace everything from `stages:` up to, but not including, `edges: []` with this:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 4d7b1e52-93c6-4f0a-8b2d-6ea17c35f908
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
      - 4d7b1e52-93c6-4f0a-8b2d-6ea17c35f908
```

This adds the new plan to the stage, gives it its own pull request, `#C`, and moves the midpoint to the second of what are now three work plans.

## What to know

- **It can start tomorrow.** Commit both files together first. The job waits for neither of the other two work plans and changes none of the files they name.
- **Your eight minutes look right.** `toolLine` already receives the loan, and `dueDay` does work out the day, so it is a small change and a test.
- **I chose the wording:** `Drill: out, due back 2026-12-05`. If you want another form, such as "5 December", tell me before the start, because the test and the job both change.
- **The day is only as fresh as the page.** The delivery plan says that the page is often a day old. Until work plan 1 is done, a tool lent today may still show as "in", and one just returned may still show a due day.
- **I could not check everything.** This copy holds only part of the repository, with no tests and nothing that calls `toolLine`. That is why the job begins with a search, and why the test file's name follows a common pattern that I could not confirm here.
- **The plans check has not been run.** I also wrote the new `id` by hand, since I cannot run `uuidgen`. If you replace it, do so in all three places: once in the new file and twice in the delivery plan.

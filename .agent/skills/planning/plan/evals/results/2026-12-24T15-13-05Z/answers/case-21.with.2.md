I've written one new work plan, the third under the live delivery plan "Members see on the website whether they can have a tool". That delivery plan needs a few changed lines to list it. The new work plan waits for nothing, so an Implementer can start tomorrow. I haven't run any check on these files.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6b1c92-5d0e-4a87-b3c4-e91a7d28f560
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says on which day it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: a drill lent on 2026-11-17 for 7 days gives "Drill, out, due back 2026-11-24" with a colon after "Drill", and a drill with no loan gives "in" and no day
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The website will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask. The page will print the day that the library's software already works out from the loan.

## Job

1. Write the test under "Proof first", and see its first case fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where there is a loan, let `toolLine` return `<tool>: out, due back <day>`, with the day from `dueDay(loan)`. Where there is none, it still returns `<tool>: in`.
3. Run the test again, and see both cases pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan, or `undefined` for a tool that is in.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the fields of a loan.
- The meeting of Tuesday 17 November 2026 agreed that the website says this.

## Proof first

`src/web/tools-page.test.ts`, with two cases for `toolLine`:

- "Drill", with a loan whose `firstDay` is `2026-11-17` and whose `days` is 7, gives exactly `Drill: out, due back 2026-11-24`.
- "Drill", with `undefined`, gives exactly `Drill: in`.

## Who gains

Members, who can see when to come for a tool without telephoning, and the desk, which is asked less.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, so that the page needs no second way to write a date.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Replace lines 28 to 42, from `stages:` to the line before `edges: []`, with:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6b1c92-5d0e-4a87-b3c4-e91a7d28f560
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
      - 3f6b1c92-5d0e-4a87-b3c4-e91a7d28f560
```

This adds the new plan to the stage, gives it its own pull request, `#C`, and moves the midpoint to the second of the three work plans.

## What to know

- **Your estimate holds up:** the page already receives the loan and `dueDay` does the calculation, so I kept your eight minutes.
- **Wording:** a line will read `Drill: out, due back 2026-11-24`. If you want another date style, such as "Tuesday 24 November", tell me before the start, because the test checks the exact text.
- **Overdue tools:** the page will show the day the tool was due, even when that day has passed.
- **Stale list:** the page is often a day old until the first work plan, "The page of tools follows the desk within a minute", is done. Until then, a tool returned today may still show as out with a due day. This job doesn't need to wait for that, since the page already has the same fault with "out".
- **Test file:** I saw no tests in this copy, so `src/web/tools-page.test.ts` is my choice of place. If your tests live elsewhere, change that path in both `writes` and "Proof first" before you hand it over.

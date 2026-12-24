I've written this as one work plan under the live delivery plan "Members see on the website whether they can have a tool", which already covers what the page says of each tool. An Implementer can start tomorrow, as it waits for nothing. I have run neither the plan check nor any code.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 4f1c7a92-3b6e-4d58-9e07-c25ab81f6d34
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line for a tool that is out gives the day on which it is due back, and the line for a tool that is in is as before.
    proofs:
      - kind: test
        shows: a drill lent on 2026-11-28 for 7 days gives "Drill: out, due back 2026-12-05", and a drill on no loan gives "Drill: in"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

For each tool that is out, the page of tools on the website will also say on which day it is due back. Today the page says only that the tool is out, so members telephone the desk to ask when they can have it. The day is already worked out from the loan elsewhere in the code, so the page only has to print it.

## Job

1. Write the test under "Proof first", and see it fail for the tool that is out.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`.
3. In `toolLine`, where there is a loan, print `out, due back ` and then `dueDay(loan)` in place of `out`. Leave `in` as it is.
4. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` makes the line for one tool, and already receives its whole loan.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the fields of a loan, for the test.
- The library's meeting on Tuesday 2026-11-17 agreed that the website gives this day.

## Proof first

A test of `toolLine` in `src/web/tools-page.test.ts`, with the two cases of criterion 1, on the lines for a tool that is out and one that is in. The loan in it runs over the end of a month.

## Who gains

- Members, who can see from home when to come for a tool that is out.
- The desk, which no longer has to answer that question by telephone.

## When it stops

It stops if other code is found to rely on the line ending in "out". The Implementer then tells the Coordinator before changing the line.

## Settled here

- The day is printed as `dueDay` returns it, such as 2026-12-05, since nobody has asked for another form.
- Of the loan, the line gives only the day. The member's name stays off the website, since the page is public.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In the front matter, replace everything from `stages:` down to the line before `edges: []` with this:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 4f1c7a92-3b6e-4d58-9e07-c25ab81f6d34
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
      - 4f1c7a92-3b6e-4d58-9e07-c25ab81f6d34
```

This adds the new work plan and its own pull request, `#C`. It also moves the midpoint to the second of what are now three work plans.

## What to know

- **Your reading of the code is right.** `dueDay` works out the day, and `toolLine` already receives the loan it needs. I kept your eight minutes, which is within the ten-minute limit for a work plan.
- **Check the test's path.** I saw no tests in this copy of the repository, so `src/web/tools-page.test.ts` is my assumption. If yours live elsewhere, change the path in `writes` and under "Proof first" before the start.
- **The page can still be a day old.** Until "The page of tools follows the desk within a minute" is done, a tool lent today may still show as in, with no day. The new work doesn't need to wait for that.
- **Before you commit,** stage both files and run `pnpm agent-tools:plans` from the checkout that has that command. It should report no errors and list the new work plan as ready.

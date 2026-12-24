I've set this up as one work plan, the third under the live delivery plan "Members see on the website whether they can have a tool". That plan already covers what the page says of each tool. An Implementer can start tomorrow, as nothing has to finish first.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f9c27ae-51d8-4b06-9e73-c84a1d6f20b5
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line for a tool that is out gives the day on which it is due back, and the line for a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: a tool lent on 2026-11-26 for 7 days reads "out, due back 2026-12-03", and a tool with no loan reads "in"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask. The page will print the day that the library's code already works out from the loan.

## Job

1. Write the test below, and see it fail.
2. In `toolLine`, where there is a loan, print `<tool>: out, due back <day>`, with the day from `dueDay(loan)`. Leave the line for a tool that is in as it is.
3. Run the test again, with the type check and the other tests.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan, or `undefined` for a tool that is in.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it unchanged.
- The meeting of Tuesday 17 November 2026 agreed that the website gives this day.

## Proof first

In `src/web/tools-page.test.ts`, one test with two cases:

- `Drill`, with a loan whose `firstDay` is `2026-11-26` and `days` is 7, gives `Drill: out, due back 2026-12-03`.
- `Drill`, with no loan, gives `Drill: in`.

## Who gains

Members, who can see when to come for a tool without telephoning, and the desk, which is asked less.

## When it stops

It stops if the code that calls `toolLine` does not pass it the real loan: the Implementer then tells the Coordinator, and does not widen the work.

## Settled here

The day is printed as `dueDay` gives it, also when it has passed, since it is still the day on which the tool was due.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes. From `stages:` down to `edges: []`, it will stand like this:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f9c27ae-51d8-4b06-9e73-c84a1d6f20b5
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
      - 3f9c27ae-51d8-4b06-9e73-c84a1d6f20b5
edges: []
```

This adds the new plan to the stage and gives it its own pull request, `#C`. The midpoint moves to the second of the three work plans.

## What you should know

- **Your estimate holds.** `toolLine` already receives the loan, and `dueDay` needs only that. I kept your eight minutes.
- **The page may be a day old.** The delivery plan says so, and work plan 1 fixes it. Until that is merged, a tool lent or returned today may show the wrong state, and so a wrong or missing day. `#C` is therefore last in the merging order, though its work can start before the others are done.
- **The wording is my choice:** `Drill: out, due back 2026-12-03`. If you want another wording or date style, change it before the start in the criterion's proof, the Job and the Proof first sections.
- **Two things I could not see in this partial copy:**
  - There are no tests here, so `src/web/tools-page.test.ts` is my assumption. If your tests live elsewhere, correct that path in `writes` and in Proof first.
  - The code that calls `toolLine` is not here either, so the plan tells the Implementer to stop if it does not pass the real loan.
- **Nothing has been checked by a program.** If you have the plans check (`pnpm agent-tools:plans`), stage both files and run it before you commit.

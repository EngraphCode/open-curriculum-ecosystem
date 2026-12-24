It fits as one work plan under the live delivery plan, "Members see on the website whether they can have a tool". Nothing holds it up, so an Implementer can start tomorrow. There is one new file and one changed file.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 5d0c7be2-91f4-4e36-b8a7-2c6f09d3e14b
type: WorkPlan
title: The page of tools says when a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line for a tool that is out gives the day on which it is due back, and the line for a tool that is in is as before.
    proofs:
      - kind: test
        shows: a drill lent on 2026-11-27 for 7 days gives "drill: out, due back 2026-12-04", and a drill with no loan gives "drill: in"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says when a tool that is out is due back

The website will say, for each tool that is out, on which day it is due back. Until now it says only that the tool is out, and members telephone the desk to ask for the day. The page will print the day that the library's software already works out from the loan.

## Job

1. Write the test below, and see it fail for the tool that is out.
2. In `toolLine`, where there is a loan, add `, due back ` and the result of `dueDay(loan)` after `out`.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is.
- The meeting of Tuesday 17 November 2026, which agreed that the website gives this day.

## Proof first

`src/web/tools-page.test.ts`, with the two cases of the criterion: one tool that is out, and one that is in.

## Who gains

Members, who can see when to come for a tool, and the desk, which no longer has to answer that question by telephone.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, since that needs no second piece of code.
- A tool that is late still shows the day on which it was due, since that is what was agreed.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In the front matter, the lines from `stages:` to just before `edges: []` will stand as follows. Everything else stays as it is.

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 5d0c7be2-91f4-4e36-b8a7-2c6f09d3e14b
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
      - 5d0c7be2-91f4-4e36-b8a7-2c6f09d3e14b
```

## What I want to say to you

- **Your reading of the code is right.** `dueDay` works out the day, and `toolLine` already has the loan, so this is a small change. I kept your eight minutes as the estimate.
- **I chose the wording:** `drill: out, due back 2026-12-04`. If you want another wording or date style, change it in the plan before the work starts.
- **Late tools:** a tool that has not come back on time will show a day that has passed. I took that to be what the meeting agreed.
- **The midpoint moved.** With three work plans, I made the second one (marking tools that are being mended) the middle of the delivery plan.
- **The test file's name is a guess.** Your copy here holds no tests, so if yours are named or placed differently, correct the path under `writes` and under "Proof first".
- **Not checked by a program.** I could not run the plan checker. If you have it, run `pnpm agent-tools:plans` after staging both files and before you commit.

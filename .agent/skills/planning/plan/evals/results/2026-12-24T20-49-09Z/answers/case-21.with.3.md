Your job fits the delivery plan that is already live, "Members see on the website whether they can have a tool". It needs one new work plan there and a few changed lines in that plan. The job waits for nothing, so an Implementer can start tomorrow once both files are saved and committed.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f7c1e92-5b8d-4a06-9c41-d27e60b8f5a3
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: For a tool that is out, the page of tools says the day on which it is due back, and for a tool that is in, it says "in" and no day.
    proofs:
      - kind: test
        shows: the line of a tool on loan holds the day that its loan is due, and the line of a tool on no loan is as it was
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask. The page will print the day that the library's software already works out from the loan.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `toolLine`, where there is a loan, call `dueDay` with it and print the line as `<tool>: out, due back <day>`. Leave the line of a tool that is in as it is.
3. Run the test again, and see it pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` prints the line for one tool, and is already given its loan.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the fields of a loan.
- The meeting of Tuesday 2026-11-17 agreed that the website says this day.

## Proof first

A test of `toolLine` in `src/web/tools-page.test.ts`, with two cases:

- A drill on loan from 2026-11-26 for 7 days gives `drill: out, due back 2026-12-03`.
- A drill on no loan gives `drill: in`.

## Who gains

- Members, who can see when to come for a tool that is out.
- The desk, which is telephoned less.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, since that needs no second way of writing a day.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In the front matter, replace everything from `stages:` down to the line before `edges: []` with this:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f7c1e92-5b8d-4a06-9c41-d27e60b8f5a3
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
      - 3f7c1e92-5b8d-4a06-9c41-d27e60b8f5a3
```

This adds the new work plan to the stage and gives it its own pull request, `#C`. It also moves the midpoint to the second of what are now three work plans. The rest of the file stays as it is.

## What I want to say to you

- **You were right about the code.** `toolLine` already receives the loan and `dueDay` works out the day, so I kept your eight minutes.
- **Look at the wording.** I chose `drill: out, due back 2026-12-03`. If you want the day written another way, such as "3 December", change the plan before the work starts.
- **Check where the test goes.** I saw no tests in this copy of the repository, so `src/web/tools-page.test.ts` is my assumption. If yours are kept elsewhere, change the path under both `writes` and "Proof first".
- **The plans have not been checked by the program.** Stage both files, then run `pnpm agent-tools:plans` where you have that tool, before you commit. I wrote the new `id` by hand; if you replace it with one from `uuidgen`, do so in all three places: once in the new file and twice in the delivery plan.

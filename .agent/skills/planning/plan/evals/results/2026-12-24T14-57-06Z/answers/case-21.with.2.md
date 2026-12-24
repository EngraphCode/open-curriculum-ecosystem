I've added the job as the third work plan of "Members see on the website whether they can have a tool", which already covers what the page says of each tool. It waits for nothing, so an Implementer can start tomorrow. It needs one new file and three changes to the delivery plan.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1d8e-52b7-4a09-9e34-c7d10b86fa25
type: WorkPlan
title: The page of tools says when a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says on which day it is due back, and the line of a tool that is in is as before.
    proofs:
      - kind: test
        shows: a drill lent on 2026-11-28 for 7 days gives "drill: out, due back 2026-12-05", and a drill with no loan gives "drill: in"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says when a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask. The line for each tool will print the day that the library's software already works out for a loan.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `toolLine`, where there is a loan, print `<tool>: out, due back <day>`, with the day from `dueDay(loan)`. Where there is none, leave the line as it is.
3. See the test pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is, and do not work the day out again.
- `src/loans/loan.ts`: a loan also names the member, who must not appear on the page.
- The meeting of Tuesday 2026-11-17 agreed that the website says on which day a tool that is out is due back.

## Proof first

A test of `toolLine` in `src/web/tools-page.test.ts`, with the two cases of the criterion. Write the expected lines out in full, and do not call `dueDay` to make them. The case with a loan fails before the change. If the file is already there, add the cases to it.

## Who gains

Members, who see when to come without telephoning, and the desk, which is asked less.

## When it stops

Nothing would stop it: all that it needs is there.

## Settled here

The day is printed as `dueDay` gives it, since that needs no new code.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes. `stages` and `midpoint` will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1d8e-52b7-4a09-9e34-c7d10b86fa25
midpoint: c8851655-e347-4480-a6fb-061eb7c0a55d
```

At the end of `pull_requests`, after the entry `"#B"` and before `edges: []`, add:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6c1d8e-52b7-4a09-9e34-c7d10b86fa25
```

## What you should know

- **The wording is mine:** a line will read `drill: out, due back 2026-12-05`. If you want other words or another form of date, change them in the plan before the start: in the criterion's proof, in Job step 2 and, for the date, under "Settled here".
- **The page can still be a day old:** until the first work plan, "The page of tools follows the desk within a minute", is done, the due day is only as fresh as the page's list. This job need not wait for it, but some members may still telephone.
- **The midpoint has moved:** with three work plans, I made the second one listed the middle, "The desk marks a tool that is being mended".
- **Check the test's path:** I saw no tests in this copy, so `src/web/tools-page.test.ts` is my assumption. If your tests live elsewhere, change it under `writes` and "Proof first".
- **The estimate is yours:** I kept your eight minutes, and what I read of the code gives no reason to raise it.
- **Nothing has been run:** before you commit, stage both files. Then run the plan check from the checkout that has the planning tools: `pnpm agent-tools:plans --root tool-library=<whole path to .agent/plans/tiers>`.

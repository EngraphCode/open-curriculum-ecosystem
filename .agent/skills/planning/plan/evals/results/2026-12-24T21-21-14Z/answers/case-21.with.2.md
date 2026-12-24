I've written this as one new work plan in the live delivery plan about the website, which already takes on what the page says of each tool. It waits for nothing, so an Implementer can start tomorrow. I have run nothing: neither the plans check nor any test.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 4e7b1c92-d35a-4f08-9b6e-a17c50e28d43
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in is as before.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `drill: out, due back 2026-12-05`, and a drill on no loan gives `drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    search: the test of `toolLine`, where the repository keeps its tests, or a new `src/web/tools-page.test.ts` if it has no place for them
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so people telephone the desk to ask when it will return. The code that works out the day is already there, and the page will print its answer.

## Job

1. Write the test below, and see it fail for the tool that is out.
2. In `src/web/tools-page.ts`, import `dueDay` and make `toolLine` return `<tool>: out, due back <day>` when there is a loan. Leave `<tool>: in` as it is.
3. Run the test again, with the repository's other checks.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan.
- `src/loans/due-day.ts`: `dueDay(loan)` gives the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the fields of a loan.
- The decision to show the day, made at the meeting of Tuesday 2026-11-17.

## Proof first

A test of `toolLine` with the two cases of criterion 1, one tool out and one in. The loan in it runs over the end of a month.

## Who gains

Members, who can see from home when a tool is due back, and the desk, which is telephoned less.

## When it stops

It stops if `toolLine` no longer receives the loan when the work starts, since the job would then be a different one.

## Settled here

- The day is printed as `dueDay` gives it, because no other form was asked for.
- A tool that is late still shows the day on which it was due, because that is what `dueDay` gives. A special word for late tools is not part of this work.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes. These lines, from `stages:` to just before `edges: []`, will stand as follows:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 4e7b1c92-d35a-4f08-9b6e-a17c50e28d43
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
      - 4e7b1c92-d35a-4f08-9b6e-a17c50e28d43
```

I moved the midpoint to the second work plan because there are now three.

## What to know

- **You were right about the code.** `dueDay` works out the day, and `toolLine` already receives the loan, so this is one small change. I kept your eight minutes as the estimate.
- **Wording:** the line will read `drill: out, due back 2026-12-05`. If you want other words or another form of date, change them in the plan before the start: in the proof, in step 2 of the Job and, for the date, under "Settled here".
- **Late tools:** a tool that has not come back in time will show a day that has passed. People may still telephone about those.
- **Tests:** your copy here has no tests, so the plan has the Implementer use the place where the repository keeps them.
- **Before you commit:** stage both files, then run `pnpm agent-tools:plans` in the checkout that has that command. If that is not this repository, add `--root tool-library=<whole path to .agent/plans/tiers>`. It should list the new work plan as ready.

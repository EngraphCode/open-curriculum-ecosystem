I checked the code and the plans. This is one work plan under the live delivery plan, "Members see on the website whether they can have a tool". Nothing holds it up, so an Implementer can start tomorrow.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f9c1d62-5b7e-4a08-9d34-c26e81f0a75b
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line for a tool that is out gives the day on which it is due back.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-26 for 7 days gives the line `Drill: out, due back 2026-12-03`"
  - id: "#c2"
    text: The line for a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: "a drill with no loan gives the line `Drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so members telephone the desk to ask for the day. The library's code already works out that day for each loan, and the page will print it beside the word "out".

## Job

1. Write the two tests under "Proof first", and see the first one fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. In `toolLine`, where there is a loan, print `out, due back ` and then `dueDay(loan)` in place of `out`.
3. Run both tests, and see them pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine` is already given the loan of a tool that is out.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is, and do not work out the day a second time.
- `src/loans/loan.ts`: the fields of a loan, for the tests.
- The decision of the meeting on Tuesday 2026-11-17: the website also says, for a tool that is out, on which day it is due back.

## Proof first

In `src/web/tools-page.test.ts`, with the test runner that the repository already uses, one test for each criterion, with the values given there. The loan in the first test runs past the end of a month.

## Who gains

- Members, who see on the website when a tool is due back.
- The desk, which is no longer telephoned for the day.

## When it stops

Nothing would stop it: the page already has the loan, and the day is already worked out.

## Settled here

- The day is printed as `dueDay` gives it, such as 2026-12-03, since that needs no new code.
- A tool that is late keeps the same words with its past day, since that is still the day on which it was due.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

`stages`, as it will stand (the last line is new):

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f9c1d62-5b7e-4a08-9d34-c26e81f0a75b
```

`pull_requests`, as it will stand (the entry `"#C"` is new):

```yaml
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
      - 3f9c1d62-5b7e-4a08-9d34-c26e81f0a75b
```

Nothing else in that file changes. I looked at `midpoint` again and left it: the first work plan is 9 of the 24 estimated minutes, which is nearer the middle than the first two together (16).

## What you should know

- **Your view of the job holds.** `toolLine` already receives the loan, and `dueDay` does the rest. I kept your eight minutes, which is under the ten-minute limit.
- **How it will read:** `Drill: out, due back 2026-12-03`. The wording and date style are my choice. If you want something like "3 December", tell me before the start, because the test and the job would change.
- **How fresh the page is:** the delivery plan says the page is often a day old, and work plan 1 mends that. This job need not wait for it, but until then a new loan or return can still show late, and its day with it.
- **The test file:** this copy holds no tests, so `src/web/tools-page.test.ts` is my assumed name. If your tests are kept or named differently, change the path in `writes` and in "Proof first".
- **Not checked by program:** I could not run the plan checker. Before you commit, stage both files and run `pnpm agent-tools:plans` from the checkout that has the agent tools. If that is not this repository, add `--root tool-library=<whole path to .agent/plans/tiers>`. I also wrote the `id` by hand. If you replace it with one from `uuidgen`, put it in lower case and change it in all three places.

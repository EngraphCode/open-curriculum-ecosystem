Save one new work plan, and change two places in the delivery plan it belongs to. I have run nothing, neither the plan check nor any test.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1d9e-52ab-4c87-9e14-b07d8a63f25c
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-19 for 7 days gives `Drill: out, due back 2026-11-26`, and a drill with no loan gives `Drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so people telephone the desk to ask. The library's software already works out that day for each loan, and the page will print it after the word "out".

## Job

1. Write the test below, and see it fail on the tool that is out.
2. In `toolLine`, where there is a loan, print `out, due back ` and then what `dueDay(loan)` returns. Where there is none, print `in`, as now.
3. Run the new test and the tests that the repository already has.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan.
- `src/loans/due-day.ts`: `dueDay` returns the day as YYYY-MM-DD. Use it as it is, and work out no day in the page.
- `src/loans/loan.ts`: the fields of a loan. The page never prints `member`.
- The meeting of Tuesday 17 November 2026 agreed that the website says this.

## Proof first

A test of `toolLine` in `src/web/tools-page.test.ts`, with the two cases of the criterion: one tool that is out and one that is in. Use the test runner that the repository already has.

## Who gains

Members, who can see from home when to come for a tool that is out, and the desk, which is telephoned less.

## When it stops

It stops, and goes back to the Coordinator, if other code depends on the line ending in `out`, since that code is outside this job.

## Settled here

- The day is printed as `dueDay` gives it, so that the page needs no second way to write a day.
- A tool that is late keeps the day on which it was due. The meeting asked for that day, and no other wording for late tools.
- This waits for no other work plan. Until [the page follows the desk](before-they-come-1-01.md), its list can be a day old, and the day printed is that of the loan in the list.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

`stages` gets a third line, and will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1d9e-52ab-4c87-9e14-b07d8a63f25c
```

`pull_requests` gets a third entry, after `"#B"` and before `edges: []`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6c1d9e-52ab-4c87-9e14-b07d8a63f25c
```

Everything else in that file stays. I looked at `midpoint` again and kept it: if this job is done first, "The page of tools follows the desk within a minute" can be the second of three to end.

## What I want to say to you

- **It is ready for tomorrow.** It is one small job, as you said, and I kept your eight minutes. It fits the live delivery plan, which already covers what the page says of each tool, and it waits for nothing.
- **The page can still be a day old.** Until the first work plan is done, a tool lent today may still show as "in", and one returned today may still show a due day. Some calls to the desk may therefore continue until then.
- **I chose the wording.** The line will read `Drill: out, due back 2026-11-26`. A late tool shows the day that has passed. If you want other words, change them in the criterion's proof and in step 2 of the Job before work starts.
- **I saw only part of the repository.** It has no tests and no code that calls `toolLine`. I assumed that the test goes beside the page, as `src/web/tools-page.test.ts`. If your tests live elsewhere, change that path under `writes` and under "Proof first".
- **Check before you commit.** Stage both files, then run `pnpm agent-tools:plans` from the checkout that has your planning tools. If that is not the tool library's own checkout, add `--root tool-library=<whole path to its .agent/plans/tiers>`.

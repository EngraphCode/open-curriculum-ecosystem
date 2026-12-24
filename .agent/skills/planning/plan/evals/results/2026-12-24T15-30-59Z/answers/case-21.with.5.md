I've written one work plan in the live delivery plan "Members see on the website whether they can have a tool". `dueDay` does already work out the day, and `toolLine` already receives the loan, so the job waits for nothing and can start tomorrow. I kept your estimate of eight minutes.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 4f7c2b9e-1d63-4a85-b0e7-93c5d8216fa4
type: WorkPlan
title: The website says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says on which day the tool is due back.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-19 for 7 days gives exactly `Drill: out, due back 2026-11-26`"
  - id: "#c2"
    text: The line of a tool that is in is the same as before.
    proofs:
      - kind: test
        shows: "a drill with no loan gives exactly `Drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    path: src/web/tools-page.test.ts
estimate_minutes: 8
---

# The website says on which day a tool that is out is due back

The website will say, for each tool that is out, on which day it is due back. It now says only that the tool is out, so people telephone the desk to ask. The page will print the day that the library's software already works out from the loan.

## Job

1. Write the test under "Proof first", and see its first case fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`.
3. In `toolLine`, return `<tool>: out, due back <day>` when there is a loan, where `<day>` is what `dueDay(loan)` returns. Leave the line for a tool with no loan as it is.
4. Run the test again, and see both cases pass.

## Inputs

- `src/web/tools-page.ts`: `toolLine(tool, loan)` writes the line for one tool, and already receives the loan.
- `src/loans/due-day.ts`: `dueDay(loan)` returns the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the fields of a loan, for the test. The page does not show the member.
- The library's meeting of Tuesday 17 November 2026 agreed that the website says this.

## Proof first

`src/web/tools-page.test.ts`, with two cases, each comparing the whole line:

- Tool `Drill`, with a loan whose `firstDay` is `2026-11-19` and whose `days` is `7`: `Drill: out, due back 2026-11-26`.
- Tool `Drill`, with no loan: `Drill: in`.

## Who gains

- Members, who can see when to come for a tool that is out.
- The desk, which is telephoned less.

## When it stops

It stops, and goes back to the Coordinator, if the page does not get its lines from `toolLine`, or does not give it the loan. The work is then larger than this plan.

## Settled here

- The day is printed as `dueDay` returns it, such as 2026-11-26, since that needs no second piece of code to format it.
- A tool that is late keeps its line, with the day that has passed. That is still the day on which it was due.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

Only the front matter changes. `stages` and `midpoint`, as they will stand:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 4f7c2b9e-1d63-4a85-b0e7-93c5d8216fa4
midpoint: c8851655-e347-4480-a6fb-061eb7c0a55d
```

At the end of `pull_requests`, after the entry `"#B"` and before `edges: []`, add:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 4f7c2b9e-1d63-4a85-b0e7-93c5d8216fa4
```

The midpoint moves because there are now three work plans, and the second in the list is the middle one.

## Before you hand it over

- **Test file:** your copy here has no tests, so `src/web/tools-page.test.ts` is my choice of name. If your tests live elsewhere, change the path under `writes` and under "Proof first".
- **The rest of the page:** the code that calls `toolLine` is not in this copy either. I took it that the page passes the loan, as the function's signature says. The plan tells the Implementer to stop if it does not.
- **Wording:** members will read `Drill: out, due back 2026-11-26`. If you want something like "26 November", tell me before the start, because the test and the job both change.
- **Check:** I have run nothing. Before you commit, stage everything under `.agent/plans/tiers/`. Then run `pnpm agent-tools:plans` from the checkout that has that command, adding `--root tool-library=<whole path to .agent/plans/tiers>` if that is a different repository. It should show the new plan as ready.

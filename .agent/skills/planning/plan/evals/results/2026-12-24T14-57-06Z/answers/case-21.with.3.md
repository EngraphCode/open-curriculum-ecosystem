I've put this in the live delivery plan, "Members see on the website whether they can have a tool", as its third work plan. That plan already covers what the page says of each tool. The code bears you out: `dueDay` works out the day, and `toolLine` already receives the loan. The work waits for nothing, so an Implementer can start tomorrow.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c2b9e-51d7-4a08-9c4e-b27d80e6a913
type: WorkPlan
title: The page of tools says when a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back, and the line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: with the loan given under Proof first, the line is "Drill, out, due back 2026-12-05" with a colon after the tool's name, and with no loan it still says only that the drill is in
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    search: the tests that call `toolLine`; where there are none, a new `src/web/tools-page.test.ts`
estimate_minutes: 8
---

# The page of tools says when a tool that is out is due back

The page of tools will say, for each tool that is out, on which day it is due back. It now says only "out", so people telephone the desk to ask. The page will print the day that the library's software already works out for each loan.

## Job

1. Write the test under Proof first, and see it fail.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where there is a loan, let `toolLine` return `${tool}: out, due back ${dueDay(loan)}`. Where there is none, it returns `${tool}: in`, as now.
3. Mend any older test that expects a line to end in `out`, and run the tests.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan, or `undefined` for a tool that is in.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is.
- `src/loans/loan.ts`: the fields of a loan.
- The meeting of Tuesday 2026-11-17 agreed that the website gives this day.

## Proof first

A test of `toolLine` with two cases:

- `Drill`, with a loan whose `firstDay` is `2026-11-28` and whose `days` is `7`, gives `Drill: out, due back 2026-12-05`.
- `Drill`, with `undefined`, gives `Drill: in`. This case passes before the change too.

## Who gains

Members, who can see at home when to come for a tool. The desk, which is telephoned less.

## When it stops

Nothing would stop it: the day is already worked out, and the page already has the loan.

## Settled here

- The day is printed as `dueDay` gives it, so that the page needs no second way of writing dates.
- A tool that is late keeps the day on which it was due. The meeting asked for the due day, and no separate word for late tools.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

`stages` gains its last line, and will stand as:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c2b9e-51d7-4a08-9c4e-b27d80e6a913
```

`pull_requests` gains a third entry. Put it directly after the entry `"#B"` and before `edges: []`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6c2b9e-51d7-4a08-9c4e-b27d80e6a913
```

Everything else in that file stays. I looked at `midpoint` again with three work plans, and the present one still fits best.

## For you to know

- **Wording:** the line will read `Drill: out, due back 2026-12-05`. If you want another form of date, tell me before the Implementer starts.
- **Late tools:** a tool that is late will show a due day that has passed. I added no "late" label, because the meeting did not ask for one.
- **Freshness:** the plans say the page is often a day old. Until work plan 1 (the page follows the desk within a minute) is done, a due day can be just as old. This work need not wait for it.
- **Tests:** I found none in this copy of the repository, so the plan tells the Implementer to look for them and where to put a new one.
- **Not checked by a program:** I could not run the plans check. If you have `pnpm agent-tools:plans`, stage both files and run it before you commit. I also made up the new `id` by hand. If you replace it with one from `uuidgen`, change it in all three places.

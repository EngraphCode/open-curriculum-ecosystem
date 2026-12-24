It is one work plan, and it fits the live delivery plan "Members see on the website whether they can have a tool". That plan already covers what the page says of each tool. The new plan waits for nothing, so an Implementer can start tomorrow. I kept your eight minutes: `toolLine` already receives the loan, and `dueDay` works out the day from it.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f6c1d92-7b4e-4a58-9c03-e1d7520ab86f
type: WorkPlan
title: The page of tools says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out gives the day on which it is due back.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-26 for 7 days gives the line `Drill: out, due back 2026-12-03`"
  - id: "#c2"
    text: The line of a tool that is in stays as it is now.
    proofs:
      - kind: test
        shows: "a drill with no loan gives the line `Drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    search: the test file of `src/web/tools-page.ts`; if there is none, a new one, named and placed as the repository's other tests are
estimate_minutes: 8
---

# The page of tools says on which day a tool that is out is due back

The page of tools on the website will say, for each tool that is out, on which day it is due back. Until now it says only that the tool is out, and members telephone the desk to ask when it will return. The library's software already works out that day for every loan, so the page has only to print it.

## Job

1. Write the two tests under "Proof first". Run them: the one for a tool that is out fails, and the one for a tool that is in passes.
2. In `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where there is a loan, make `toolLine` return the tool, `: out, due back ` and `dueDay(loan)`. Leave the line of a tool that is in, and the parameters of `toolLine`, as they are.
3. Run both tests again: both pass. Run the repository's other tests and its type check.

## Inputs

- `src/web/tools-page.ts`: `toolLine(tool, loan)` already receives the loan, or `undefined` for a tool that is in.
- `src/loans/due-day.ts`: `dueDay(loan)` gives the day as YYYY-MM-DD. Use it as it is, and work out no day in the page.
- `src/loans/loan.ts`: the fields of a loan, for the tests.
- The decision that the website says the day: the meeting of Tuesday 2026-11-17.

## Proof first

Two tests of `toolLine`, with the values and the lines that the two criteria give. The loan runs over the end of a month, so that a wrong sum would show.

## Who gains

Members, who see when a tool is due back without a telephone call, and the desk, which is asked less.

## When it stops

Nothing would stop it: all that it needs is already in the code.

## Settled here

- The day is printed as `dueDay` gives it, YYYY-MM-DD, so that the page needs no second way to write a day.
- The line of a tool that is late still gives the day on which it was due. The meeting asked for the due day, and a mark for late tools would be further work.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In the front matter, `stages` and `midpoint` will stand so:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f6c1d92-7b4e-4a58-9c03-e1d7520ab86f
midpoint: c8851655-e347-4480-a6fb-061eb7c0a55d
```

At the end of `pull_requests`, after the entry `"#B"` and before `edges: []`, add:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f6c1d92-7b4e-4a58-9c03-e1d7520ab86f
```

Everything else in that file stays as it is.

## What I want to say to you

- **Wording:** the meeting agreed the day, but you gave me no wording. I chose `Drill: out, due back 2026-12-03`. If you want another form, change it before the start in criterion 1, step 2 of the Job and the first point of "Settled here".
- **Late tools:** a tool that is late will show a day that has passed, with nothing to mark it as late.
- **Old list:** the delivery plan says the page is often a day old. Until work plan 1 is done, a tool lent today may still show as in, with no due day. The new work need not wait for that.
- **Midpoint:** I moved it to work plan 2, because there are now three.
- **Tests:** I found no tests in this copy, so the plan tells the Implementer to follow the full repository's way of naming and placing them.
- **Not checked:** I could not run anything. I wrote the new `id` by hand; if you replace it with one from `uuidgen`, do so in all three places. Before you commit, stage both files and run the plans check, `pnpm agent-tools:plans`, from the checkout that has it. If that is not this repository, add `--root tool-library=<whole path to .agent/plans/tiers>`.

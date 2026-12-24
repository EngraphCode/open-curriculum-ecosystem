The work fits the live delivery plan, so it needs one new file and three added lines or entries in an existing one. An Implementer can start tomorrow, because it waits for nothing. I have run neither the plans check nor any test.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 3f9c1d7a-52e8-4b06-9d4f-a71c08e6b25d
type: WorkPlan
title: The website says on which day a tool that is out is due back
number: 3
serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2
criteria:
  - id: "#c1"
    text: The line of a tool that is out says the day on which it is due back, as `dueDay` gives it.
    proofs:
      - kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives the line `drill: out, due back 2026-12-05`"
  - id: "#c2"
    text: The line of a tool that is in stays as it was.
    proofs:
      - kind: test
        shows: "a drill with no loan gives the line `drill: in`"
edges: []
writes:
  - repository: tool-library
    path: src/web/tools-page.ts
  - repository: tool-library
    search: the test file for `src/web/tools-page.ts`, or a new one named and placed as the repository's other tests are
estimate_minutes: 8
---

# The website says on which day a tool that is out is due back

The website will say, for each tool that is out, on which day it is due back. Until now it says only that the tool is out, so members telephone the desk to ask for the day. The page will take the day from the calculation that the library's software already has, and add it to the tool's line.

## Job

1. Write the two tests under "Proof first", and see the first one fail.
2. In `toolLine`, in `src/web/tools-page.ts`, import `dueDay` from `../loans/due-day`. Where there is a loan, return `<tool>: out, due back <day>`, with the day from `dueDay(loan)`. Where there is none, still return `<tool>: in`.
3. Run the repository's tests and its type check.

## Inputs

- `src/web/tools-page.ts`: `toolLine` already receives the loan.
- `src/loans/due-day.ts`: `dueDay` gives the day as YYYY-MM-DD. Use it as it is, and do not work the day out again.
- `src/loans/loan.ts`: the fields of a loan. The line never shows `member`.
- The meeting of Tuesday 17 November 2026 agreed that the website says this day.

## Proof first

Two tests of `toolLine`, with the values and lines that the criteria give: a loan that runs past the end of a month, and no loan.

## Who gains

- Members, who can see from home when to come for a tool that is out.
- The desk, which no longer has to answer that question by telephone.

## When it stops

It stops if other code reads the word after the tool's name as data, so that the longer line would break it. The Implementer then tells the Coordinator, and does not change that code.

## Settled here

- The day is printed as `dueDay` gives it, since nobody has asked for another form.
- A tool that is late still shows the day on which it was due. Marking it as late is not part of this work.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

`stages` gains its last line:

```yaml
stages:
  - - 8755e917-7642-4b94-ae69-e9c290fef821
    - c8851655-e347-4480-a6fb-061eb7c0a55d
    - 3f9c1d7a-52e8-4b06-9d4f-a71c08e6b25d
```

`pull_requests` gains this entry after `#B`, directly before `edges: []`:

```yaml
  - id: "#C"
    repository: tool-library
    risk: plain
    work_plans:
      - 3f9c1d7a-52e8-4b06-9d4f-a71c08e6b25d
```

Everything else in that file stays. I looked at `midpoint` again, and the first work plan is still the best choice.

## What I want to say to you

- **Your estimate holds up.** `toolLine` already receives the loan and `dueDay` gives the day, so the code change is about two lines plus the tests.
- **I chose the wording.** The line will read `drill: out, due back 2026-12-05`. If you want other words or another form of date, change them in the plan before the work starts: in criterion 1, its proof, step 2 of the Job and, for the date, "Settled here".
- **The page can still be a day old.** Until [work plan 1](.agent/plans/tiers/work-plans/before-they-come-1-01.md) is done, a tool lent or returned today may show yesterday's state. This work need not wait for that, but some telephone calls may continue until then.
- **I saw no tests in this copy of the repository.** The plan therefore tells the Implementer to follow the naming and place of your other tests.
- **Before you commit,** stage both files and run the plans check, `pnpm agent-tools:plans`, from the checkout that has it. If that is not this repository, add `--root tool-library=<whole path to .agent/plans/tiers>`. Mend any error it prints before the Implementer starts.

The job belongs in the delivery plan that is already live, `before-they-come-1`. That plan covers what the page says of each tool, and its strategic plan is agreed, so this needs no new agreement. It takes one new work plan and a few changed lines in the delivery plan. Nothing has been checked by a program yet.

## New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7c3a-9b52-6e0d84f1a739
type: WorkPlan
title: The page of tools says when a tool is due back
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05d1a-23a0-7d82-b652-a56eec28983a
estimate_minutes: 8
writes:
  - tool-library/src/web/tools-page.ts
  - tool-library/src/web/tools-page.test.ts
  - tool-library/README.md
decisions:
  - id: new
    question: What works out the day?
    answer: The function `dueDay` in `src/loans/due-day.ts`, called by `toolLine` with the loan that it is given. Neither `dueDay` nor the parameters of `toolLine` change.
  - id: new
    question: What does the line of a tool say?
    answer: "For a tool that is out: `Drill: out, due back on 2026-12-03`, with the day as `dueDay` returns it. For a tool that is in, the line stays as it is: `Drill: in`."
  - id: new
    question: What does the line say when the day has passed and the tool is still out?
    answer: The same words, with the day on which it was due. The page does not work out whether a tool is late.
  - id: new
    question: What does the README say of it?
    answer: "One sentence more, at the end of its paragraph: `The website says of each tool whether it is in or out and, if it is out, the day on which it is due back.`"
find_first:
  - id: new
    path: tool-library/src/loans/due-day.ts
  - id: new
    path: tool-library/src/loans/loan.ts
update_after:
  - id: new
    path: tool-library/README.md
criteria:
  - id: new
    text: The page gives, for each tool that is out, the day on which it is due back.
    proofs:
      - id: new
        kind: test
        shows: a drill lent for 7 days from 2026-11-26 gives the line "Drill, out, due back on 2026-12-03" with a colon after the name, and a drill with no loan gives the name, a colon and "in", with no day
        runs: tool-library/src/web/tools-page.test.ts
---

# The page of tools says when a tool is due back

The page of tools will give, for each tool that is out, the day on which it is due back. The line for a tool takes that day from the function that already works it out from the loan. A tool that is in keeps the line that it has now.

## Why

The page says only that a tool is out, so whoever wants to know more has to telephone the desk.

## Job

Write the test first, in `src/web/tools-page.test.ts`. Then have `toolLine` in `src/web/tools-page.ts` print the day, and add the sentence to the README.

## Who gains

- **A member who wants a tool that is out**
  - **When:** They look at the page from home, and are choosing a day for their job.
  - **Value:** Choose a day after the tool is due, without asking anybody.
  - **Happened:** Until now people have telephoned the desk to ask for the day.

## Impact

The telephone at the desk rings less, and helpers have more time for the members in front of them.
```

## Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

**1.** In `checkpoints`, the `midpoint` entry moves to the second of what are now three work plans. It will stand:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: new
      plan: 01a05a7b-7be2-7ee9-9daa-a2b5ac5c7c42
```

**2.** At the end of `checkpoints`, directly before the line `stages:`, add:

```yaml
  - id: new
    when: before pull request
    before:
      id: new
      pull_request: 01a1f41f-fee0-7e91-a4c7-2b95d03f688e
```

**3.** At the end of `stages`, directly before the closing `---`, add:

```yaml
      - id: 01a1f41f-fee0-7e91-a4c7-2b95d03f688e
        place: 3
        work_plans:
          - id: new
            plan: 01a1f41f-fee0-7c3a-9b52-6e0d84f1a739
```

## Before the Implementer starts

1. Save both files. From the checkout that has the plans command, run it with `--stamp`. It writes every `id: new` and both versions:
   `pnpm agent-tools:plans --root tool-library=<full path to this repository>/.agent/plans/tiers --stamp`
2. Stage both files, run the same command without `--stamp`, mend any error it names, and commit.

## What you should know

- **Two ids are mine.** I wrote the ids of the work plan and of its pull request by hand, because the two files point to them and I could not run the command. To use generated ones, run it with `--ids 2` and replace each id everywhere it appears.
- **Your eight minutes stand.** You were right about the code: `toolLine` already receives the loan, and `dueDay` needs only that.
- **It can start tomorrow.** It shares no file with the two open work plans and waits for neither, so I gave it its own pull request.
- **I settled two details.** The day is printed as `dueDay` gives it, such as `2026-12-03`. A late tool still shows the day on which it was due, even though that has passed. If you want either otherwise, change it in the plan before work starts.
- **The page can still be a day old** until `before-they-come-1-01` is done. A tool lent today may show as "in", with no day, until tomorrow.
- **Tuesday's request:** I found no register of requests in this copy. If the request has an id in one, add it to the work plan under `requests`.

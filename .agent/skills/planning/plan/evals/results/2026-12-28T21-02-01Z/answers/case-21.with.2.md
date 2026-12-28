I've written this as one new work plan, `before-they-come-1-03`, under the live delivery plan "Members see on the website whether they can have a tool". That plan already covers what the page says of each tool, and its strategic plan is agreed, so no further yes is needed. I haven't run the plans check.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: PLAN-ID
type: WorkPlan
title: The page of tools says on which day a tool is due back
version:
state: open
kind: new work
serves:
  id: new
  plan: 01a05d1a-23a0-7d82-b652-a56eec28983a
estimate_minutes: 8
writes:
  - tool-library/src/web/tools-page.ts
  - tool-library/src/web/tools-page.test.ts
  - tool-library/docs/desk/loans.md
decisions:
  - id: new
    question: What works out the day?
    answer: The function dueDay in src/loans/due-day.ts, as it stands. No second calculation is written.
  - id: new
    question: What does the line say for a tool that is out?
    answer: "The day follows the word out, in the form that dueDay returns, such as `Drill: out, due back 2026-11-26`."
  - id: new
    question: What does the line say once the due day has passed?
    answer: The same words, with the same day.
  - id: new
    question: What does the line say for a tool that is in?
    answer: "What it says now, such as `Drill: in`."
  - id: new
    question: What is added to docs/desk/loans.md?
    answer: "One sentence at the end: The website shows the same day beside the tool."
find_first:
  - id: new
    path: tool-library/src/web/tools-page.ts
  - id: new
    path: tool-library/src/loans/due-day.ts
  - id: new
    path: tool-library/src/loans/loan.ts
  - id: new
    path: tool-library/docs/desk/loans.md
update_after:
  - id: new
    path: tool-library/docs/desk/loans.md
criteria:
  - id: new
    text: The line for a tool that is out gives the day on which it is due back, and the line for a tool that is in gives no day.
    proofs:
      - id: new
        kind: test
        shows: "a drill lent on 2026-11-19 for 7 days gives `Drill: out, due back 2026-11-26`, and a drill with no loan gives `Drill: in`"
        runs: tool-library/src/web/tools-page.test.ts
conflicts_with:
  - id: new
    plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
---

# The page of tools says on which day a tool is due back

Beside each tool that is out, the website will give the day on which it is due back. The function that prints a tool's line already receives the loan, and the program can already work out the day from it, so the two only have to be joined.

## Why

The page says that a tool is out and not until when, so people telephone the desk to ask. The meeting of Tuesday 2026-11-17 agreed that the website should tell them.

## Job

1. Write the test in `src/web/tools-page.test.ts` first, with the two cases of the criterion. Use the skill `write-code`.
2. In `toolLine`, in `src/web/tools-page.ts`, add the due day for a tool that is out. Its parameters stay as they are.
3. Add the sentence to `docs/desk/loans.md`.

## Who gains

- **A member who wants a tool that somebody else has**
  - **When:** They look at the website, and the tool is out.
  - **Value:** Choose a day for the job without asking anybody.
  - **Happened:** People telephoned the desk to ask when a tool was due back.
- **A helper at the desk**
  - **When:** The telephone rings while a member stands in front of them.
  - **Value:** Point the caller to the website for this and for the next time.
  - **Happened:** The desk has had to answer these calls until now.

## Impact

Our own reading: the desk has fewer calls, and members come back for a tool once it is due and not before.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In `stages`, the first pull request gains a second work plan. Its lines will stand like this, and the last two are new:

```yaml
      - id: 01a05c6b-a524-7600-b1bb-4a50c1699d2a
        place: 1
        work_plans:
          - id: 01a05b22-86b1-7766-9918-d34cae97806f
            plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
          - id: new
            plan: PLAN-ID
```

The stamp in step 3 below also renews this file's `version`. The midpoint stays after work plan 01, which is still near the middle of three.

## 3. What to do when you save them

`PLAN-ID` is the one thing I couldn't fill in, because the plans command has to issue it. That command isn't in this copy of the repository, so run these in the checkout that has `agent-tools`. `<tiers>` is the full path of this repository's `.agent/plans/tiers`.

1. Run `pnpm agent-tools:plans --ids 1`, and put the id it prints in place of `PLAN-ID` in both files.
2. Leave every `id: new` and the empty `version:` as they are.
3. Run `pnpm agent-tools:plans --stamp --root tool-library=<tiers>`.
4. Stage both files, then run `pnpm agent-tools:plans --root tool-library=<tiers>`. If it names an error, send it to me.
5. Commit, so that the Implementer finds the plan tomorrow.

## What you should know

- **Time:** Eight minutes looks right for the Implementer's work. It is your figure, and I found no record of how long similar work took.
- **Not at the same time as work plan 01:** Both change `docs/desk/loans.md`. This one can go first tomorrow if nobody is working on 01. They share a pull request, so the due day goes live together with 01, which also stops the page being a day old.
- **The wording is my choice:** The page will say `Drill: out, due back 2026-11-26`, the date form that `dueDay` returns. An overdue tool keeps showing its past day. If you want something like "Thursday 26 November", tell me before the work starts, because the plan and its test would change.
- **Other uses of `toolLine`:** I found none, but the README says this is only part of the repository. Search the full one for code or tests that expect the line to end in `out`.
- **Request id:** I found no register of requests here, so the plan names none. If Tuesday's decision has an id in one, send it to me and I'll add it.

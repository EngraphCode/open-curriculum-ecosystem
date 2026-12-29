I've planned this as one work plan under the live delivery plan, "Members see on the website whether they can have a tool". That plan already covers what the page says of each tool, and the strategic plan above it is agreed, so it needs no further yes. I have run nothing.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: 01a1f41f-fee0-7b3c-9d52-6e08c4a71f95
type: WorkPlan
title: The page of tools says on which day a tool is due back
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
decisions:
  - id: new
    question: What does the line say for a tool that is out?
    answer: "The tool, then `: out, due back `, then the day as `dueDay` returns it, such as `Drill: out, due back 2026-12-03`."
  - id: new
    question: What does the line say once the due day has passed and the tool is still out?
    answer: The same words, with the same day.
  - id: new
    question: Where does the day come from?
    answer: From `dueDay` in `src/loans/due-day.ts`, which exists already and is not changed.
find_first:
  - id: new
    path: tool-library/src/loans/due-day.ts
  - id: new
    path: tool-library/src/loans/loan.ts
update_after:
  - id: new
    path: tool-library/src/web/tools-page.ts
criteria:
  - id: new
    text: The line for a tool that is out says on which day it is due back.
    proofs:
      - id: new
        kind: test
        shows: "for `Drill`, on a loan with `firstDay` 2026-11-26 and `days` 7, `toolLine` returns exactly `Drill: out, due back 2026-12-03`"
        runs: tool-library/src/web/tools-page.test.ts
  - id: new
    text: The line for a tool that is in stays as it was.
    proofs:
      - id: new
        kind: test
        shows: "for `Drill` with no loan, `toolLine` returns exactly `Drill: in`"
        runs: tool-library/src/web/tools-page.test.ts
---

# The page of tools says on which day a tool is due back

For a tool that is out, the page of tools will also give the day on which it is due back. The function that writes the line for each tool will take that day from the function that already works it out.

## Why

The page says only that a tool is out. Whoever wants to know when it is due back has to telephone the desk. The meeting of Tuesday 2026-11-17 agreed that the website will say it.

## Job

1. Write the two tests in `src/web/tools-page.test.ts`. The first fails until step 2 is done.
2. In `src/web/tools-page.ts`, have `toolLine` call `dueDay` for a tool with a loan, and return the line as decided above.
3. Bring the comment above `toolLine` up to date: it says that the line of a tool that is out gives the day on which it is due back.

## Who gains

- **A member who wants a tool that is out**
  - **When:** They look at the website, and the tool is with somebody else.
  - **Value:** Read when it is due back, and choose a day to come.
  - **Happened:** People telephone the desk to ask for the day.
- **A helper at the desk**
  - **When:** The telephone rings while a member stands at the desk.
  - **Value:** Point callers to the website for the day.
  - **Happened:** They have had to answer these calls until now.

## Impact

Our own reading: fewer calls reach the desk, and fewer members come for a tool before it is due back.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

The midpoint checkpoint (lines 36–40) moves to the second of what are now three work plans. Only its last line changes:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: 01a05c92-c32f-72fb-867f-e7e4194485bc
      plan: 01a1f41f-fee0-7b3c-9d52-6e08c4a71f95
```

The first pull request (lines 55–59) gains the last two lines here:

```yaml
      - id: 01a05c6b-a524-7600-b1bb-4a50c1699d2a
        place: 1
        work_plans:
          - id: 01a05b22-86b1-7766-9918-d34cae97806f
            plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
          - id: new
            plan: 01a1f41f-fee0-7b3c-9d52-6e08c4a71f95
```

## 3. What to do, and what to know

**Before you commit:**
1. Save both files.
2. Run `pnpm agent-tools:plans --stamp`, which fills in each `new` and both versions.
3. Stage both files, then run `pnpm agent-tools:plans` and mend any error it names.
4. Commit them together.

If you run the command from another repository's checkout, add `--root tool-library=<whole path of the tiers folder>` both times.

- **One id is handmade.** The new plan's own id must be the same in both files, and I could not run the command that prints ids. To use a printed one, run `pnpm agent-tools:plans --ids 1` and replace it in all three places.
- **I chose the wording.** The line will read `Drill: out, due back 2026-12-03`, in the form `dueDay` already returns. An overdue tool keeps showing its past day. If you want other words, change the decision and the test before the Implementer starts.
- **The job can start tomorrow, but goes live with work plan 01.** They share a pull request because the page can be a day old until 01 is done, and so could the due day. Give the Implementer this file by name, since the command may list 01 first.
- **Work plan 01 must keep the loan's data.** The list it writes for the page has to include each loan's `firstDay` and `days`, or there is no day to print. Tell whoever takes 01.
- **Eight minutes is your figure.** It looks reasonable for one function and one test file, but I found no recorded times to compare it with.
- **Your copy has no register of requests,** so the plan names none. If Tuesday's decision has an id in one, send it to me and I'll give you the lines to add.

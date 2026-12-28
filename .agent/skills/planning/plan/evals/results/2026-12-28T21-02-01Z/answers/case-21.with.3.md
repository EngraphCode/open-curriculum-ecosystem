I've planned this as one new work plan, plus a small change to the delivery plan it serves. No new agreement is needed: "Members see on the website whether they can have a tool" is live, and its strategic plan is agreed and already promises to tell members "what is due". I couldn't run the plans check.

## 1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`

```markdown
---
id: WORK-PLAN-ID
type: WorkPlan
title: The page of tools says when a tool is due back
version: new
state: open
kind: new work
serves:
  id: new
  plan: 01a05d1a-23a0-7d82-b652-a56eec28983a
estimate_minutes: 3
writes:
  - tool-library/src/web/tools-page.ts
  - tool-library/src/web/tools-page.test.ts
  - tool-library/docs/desk/loans.md
decisions:
  - id: new
    question: What does the line say for a tool that is out?
    answer: "The tool, then `: out, due back `, then the day, such as `Drill: out, due back 2026-12-05`."
  - id: new
    question: Where does the day come from, and in what form is it printed?
    answer: From `dueDay` in `src/loans/due-day.ts`, which exists already and is not changed. The day is printed as it returns it, YYYY-MM-DD.
  - id: new
    question: What does the line say when the day has passed and the tool is still out?
    answer: The same as for any tool that is out, with the day on which it was due.
  - id: new
    question: What does the line say for a tool that is in?
    answer: "What it says now, such as `Drill: in`."
find_first:
  - id: new
    path: tool-library/src/loans/due-day.ts
  - id: new
    path: tool-library/src/loans/loan.ts
update_after:
  - id: new
    path: tool-library/docs/desk/loans.md
criteria:
  - id: new
    text: The line for a tool that is out gives the day on which it is due back.
    proofs:
      - id: new
        kind: test
        shows: "a drill lent on 2026-11-28 for 7 days gives `Drill: out, due back 2026-12-05`"
        runs: tool-library/src/web/tools-page.test.ts
  - id: new
    text: The line for a tool that is in gives no day.
    proofs:
      - id: new
        kind: test
        shows: "a drill with no loan gives `Drill: in`"
        runs: tool-library/src/web/tools-page.test.ts
conflicts_with:
  - id: new
    plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
---

# The page of tools says when a tool is due back

For a tool that is out, the page of tools will also give the day on which it is due back. The function that writes the line for each tool will take that day from the one that already works it out for a loan.

## Why

The page does not say when a tool that is out will return, so people telephone the desk to ask. Until it does, they have no other way to find out.

## Job

1. Use the skill `write-code`. Write the two tests first, in `src/web/tools-page.test.ts`.
2. Change `toolLine` in `src/web/tools-page.ts` as decided above. Search for whatever else uses `toolLine` or expects its old text. If another file has to change, add it to `writes`.
3. Add to `docs/desk/loans.md`: "The website shows this day too, for as long as the tool is out."

## Who gains

- **A member who wants a tool that somebody else has**
  - **When:** They read on the website that the tool is out.
  - **Value:** Choose a day for the job without ringing anybody.
  - **Happened:** People telephoned the desk to ask when a tool was due back.
- **A helper at the desk**
  - **When:** The telephone rings while they are serving somebody.
  - **Value:** Point callers to the website for the day.
  - **Happened:** Helpers have had to answer this question by telephone until now.

## Impact

Our own reading: the desk is interrupted less often, and more members come once the tool is likely to be back.
```

## 2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`

In `checkpoints`, the `midpoint` entry will stand as:

```yaml
  - id: 01a05d68-359a-7f12-bb52-c9223fe24850
    when: midpoint
    after:
      id: new
      plan: WORK-PLAN-ID
```

In `stages`, the first pull request will stand as:

```yaml
      - id: 01a05c6b-a524-7600-b1bb-4a50c1699d2a
        place: 1
        work_plans:
          - id: 01a05b22-86b1-7766-9918-d34cae97806f
            plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
          - id: new
            plan: WORK-PLAN-ID
```

## 3. After saving

Ids must come from the plans command, so I left a placeholder. The command isn't in the copy I can see, so run these in the checkout that has it:

1. Run `pnpm agent-tools:plans --ids 1`. Put the id it prints in place of `WORK-PLAN-ID`, which appears **once in the new file and twice in the delivery plan**.
2. Run `pnpm agent-tools:plans --stamp --root tool-library=<whole path of .agent/plans/tiers>`. This fills in every `id: new` and the versions.
3. Stage both files, then run the same command without `--stamp`. If it names no error, commit. Otherwise, send me what it says.

## What to know

- **Order:** do `before-they-come-1-01` first. It makes the page follow the desk within a minute; until then the page can be a day old, and so can what it says about due days. Both jobs edit `docs/desk/loans.md`, so they can't run at the same time. I put them in the same pull request.
- **Time:** I wrote 3 minutes instead of your 8. An agent has one line of code, two short tests and one sentence to write. I had no record of similar work to go by.
- **My choices:** the wording is `out, due back 2026-12-05`, in the form `dueDay` already gives. An overdue tool still shows the day that has passed. If you want either to be different, change the decisions before work starts, and the tests with them for the wording.
- **Midpoint check:** I moved it to follow this job, because with three jobs it would otherwise fall at the same moment as the check after the first one.
- **Request id:** I found no register of requests here. If you keep one and Tuesday's decision is in it, send me its id and I'll give you the lines to add.

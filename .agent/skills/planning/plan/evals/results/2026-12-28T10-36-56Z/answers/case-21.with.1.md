Save one new work plan and add two lines to the delivery plan it serves. The job belongs under `before-they-come-1`, which is live, takes on what the page says of each tool, and has room. Its strategic plan is agreed, so this needs no further yes.

**1. New file: `.agent/plans/tiers/work-plans/before-they-come-1-03.md`**

```markdown
---
id: PUT-THE-NEW-ID-HERE
type: WorkPlan
title: The page of tools says when a tool that is out is due back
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
    question: Where does the day come from?
    answer: From `dueDay` in `src/loans/due-day.ts`, which works it out already. It is used as it is.
  - id: new
    question: What does the line say for a tool that is out?
    answer: "The tool, then `out, due back on` and the day as `dueDay` gives it, such as `Drill: out, due back on 2026-12-04`."
  - id: new
    question: What does the line say once the due day has passed and the tool is still out?
    answer: The same, with the day that has passed. The page gives no other sign that a tool is late.
  - id: new
    question: What is added to the page for the desk?
    answer: "One sentence at the end of `docs/desk/loans.md`: `The page of tools on the website shows that day too.`"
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
    text: The line of a tool that is out gives the day on which it is due back.
    proofs:
      - id: new
        kind: test
        shows: "a drill lent on 2026-11-27 for 7 days gives exactly `Drill: out, due back on 2026-12-04`"
        runs: tool-library/src/web/tools-page.test.ts
  - id: new
    text: The line of a tool that is in stays as it was.
    proofs:
      - id: new
        kind: test
        shows: "a drill with no loan gives exactly `Drill: in`"
        runs: tool-library/src/web/tools-page.test.ts
conflicts_with:
  - id: new
    plan: 01a05b22-c7c5-7ff5-a951-3eb74c315ebd
---

# The page of tools says when a tool that is out is due back

For a tool that is out, the page of tools on the website will also give the day on which it is due back. The line for each tool takes that day from the function that already works it out from the loan. A tool that is in keeps its line.

## Why

The website says only that a tool is out. Whoever wants to know until when has to telephone the desk, and a helper has to stop and look it up.

## Job

1. Write the two tests in `src/web/tools-page.test.ts`. The first fails until the next step is done.
2. In `src/web/tools-page.ts`, have `toolLine` add the due day for a tool that is out. Its parameters stay as they are.
3. Add the sentence to `docs/desk/loans.md`.

Before step 2, search the whole repository for anything that reads the text of this line. If something does, stop and tell whoever gave you the job.

## Who gains

- **A member who wants a tool that is out**
  - **When:** They are at home, and are choosing a day for a job.
  - **Value:** Pick a day after the tool is due, without asking anybody.
  - **Happened:** Members telephoned the desk to ask when a tool was due.
- **A helper at the desk**
  - **When:** The telephone rings while a member stands in front of them.
  - **Value:** Point the caller to the website for the day.
  - **Happened:** Helpers have had to answer this question by telephone until now.

## Impact

Fewer calls interrupt the desk, and fewer members come for a tool that is not back yet.
```

**2. Changed file: `.agent/plans/tiers/delivery-plans/before-they-come-1.md`**

Add the last two lines below, directly after line 64. The end of `stages` will then read:

```yaml
        work_plans:
          - id: 01a05da8-3e8c-7136-b4bb-df316519f24b
            plan: 01a05a7b-7be2-7ee9-9daa-a2b5ac5c7c42
          - id: new
            plan: PUT-THE-NEW-ID-HERE
```

**3. Before you commit**

I can't run the plans command, so the ids and versions are not written and nothing has been checked. This copy doesn't contain the command, so run it in the checkout that has it:

1. Run `pnpm agent-tools:plans --ids 1`. Put the id it prints in place of `PUT-THE-NEW-ID-HERE` in both files.
2. Run `pnpm agent-tools:plans --stamp --root tool-library=<full path to this repository>/.agent/plans/tiers`. This fills in every `new` and both versions.
3. Stage both files, run the same command without `--stamp`, and mend any error it names. Then commit.

**What you should know**

- **Starting tomorrow:** this job and `before-they-come-1-01` both change `docs/desk/loans.md`, so they can't run at the same time. Either can go first. If 1-01 is in hand tomorrow, this one starts when it ends.
- **Old lists:** until 1-01 is done, the page can still be a day old. A tool that has just come back may still show as out, now with a due day.
- **My choices:** the day appears as `2026-12-04`, as `dueDay` gives it. A late tool simply shows the day that has passed. If the meeting wanted either differently, change the plan before the job starts.
- **Time:** I put 3 minutes, not 8. It is one changed line, two short tests and one sentence for an agent. I found no measured time for similar work.
- **Pull request:** I put the job with `before-they-come-1-02`, since both are small and improve what the page tells members. The midpoint checkpoint stays after 1-01, which is still near the middle of three jobs.
- **Tuesday's request:** I found no register of requests in this copy, so the plan names none. If you keep one elsewhere, send me the id and I'll give you the lines to add.

**1. Files**

There is one new file. Nothing else changes: `no-waiting-1.md` and `before-they-come.md` stay as they are.

New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`

```markdown
---
id: 7b3e91c4-5d28-4f6a-9c17-e04a8d62b5f3
type: WorkPlan
title: The shelf page shows again which tools are in
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The shelf page reads the dates that the database now writes, and shows each tool as in or out correctly.
    proofs:
      - kind: test
        shows: a test with dates in the new form, for one tool that is in and one that is out, fails before the change and passes after it
  - id: "#c2"
    text: On the live website, the shelf page says of every tool what the desk's own list says.
    proofs:
      - kind: measurement
        shows: the live page and the desk's list, compared tool by tool at one time, have no difference
reviews:
  - perspective: Did this behaviour work before, does the change restore it, and does it stop there, with nothing new for any user?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: when the change is live, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The shelf page shows again which tools are in

The website's page of the shelf will show again which tools are in and which are out. Since last night it shows every tool as out, so members stay at home when they could come. The company that runs the database has changed the way in which it writes a date, and the page will be taught to read the new way. A test that fails today comes first.

## Job

1. Write the test under "Proof first", and see it fail.
2. In `src/shelf/page.ts`, change how the date is read, and nothing else, until the test passes.
3. Run the tests that the page already has.
4. After the code review, open a pull request that holds this change alone.
5. Once it is live, compare the page with the desk's list, tool by tool.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- A date as the database writes it now, copied from a real record, and one from before the change.
- The desk's own list, for the comparison.
- Evidence that this worked before: the page was right at noon on 2026-11-18, and on 2026-11-19 it shows every tool as out. It fails in the same way on the commit that [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started from, so that plan did not break it.

## Proof first

A test in `src/shelf/page.test.ts` gives the page dates in the new form, for one tool that is in and one that is out. It must fail before the change, because the page shows both as out.

## Who gains

Members, who can again see before they leave home whether a tool is on the shelf, and the desk, which no longer has to correct the website.

## When it stops

It stops if the company puts the old way of writing dates back before the change is live, and the page is right again without it.

## Settled here

- This restores [Members know before they come](../strategic-plans/before-they-come.md), criterion 1, that a member sees on the website whether a tool is on the shelf. That plan stays closed.
- It is a bug fix and not maintenance: the cause is outside, but accepted behaviour no longer holds.
```

**2. Who does what next**

1. **Coordinator, now:** commit the new file to `main`, after staging it and running `pnpm agent-tools:plans`. Ask Implementers 08, 09 and 10 whether their job writes to `src/shelf/`. If one does, it does not touch that folder until the bug fix is merged.
2. **The free Implementer:** once that is committed, write `taken_by` and `taken_at` into the file, branch from `main`, and do the job. It is theirs alone. If it passes ten minutes, they finish what is in hand and tell the Coordinator.
3. **Implementers 08, 09 and 10:** carry on. Each checks whether their own work reads dates from the database, and tells the Coordinator if so.
4. **Jobs 11 and 12:** neither starts until one of the four Implementers is free.
5. **The desk, now:** tell members who ask that the page is wrong, and answer from the desk's own list. Later, help to compare that list with the live page.
6. **Code Reviewer:** reviews before the pull request opens. It merges and goes live alone, without waiting for pull request A or B.
7. **A Reviewer who did none of the work:** checks both criteria once it is live. The Coordinator then writes `closed`, with the time and `as: done`, and tells the desk.

**3. Reasons**

1. The page worked yesterday and fails today, so this is a bug fix. The accepted behaviour is broken, so it is not maintenance.
2. It also fails on the commit that `no-waiting-1` started from, so it is not that plan's own fix and uses none of its two fixes and reruns.
3. It restores an accepted criterion of a closed plan. That plan is not reopened, because its work was finished.
4. It is not a thirteenth job: `no-waiting-1` is full at twelve, and upkeep of this size takes no place in a delivery plan.
5. Bug fixes come before every initiative, so it starts before 11 and 12.
6. Three Implementers are at work and four may be, so nobody has to stop.
7. Eight minutes is within the ten allowed for one work plan, so one file is enough.
8. I could not see the files of 08 to 10, nor whether `src/shelf/page.test.ts` exists. Hence the question in step 1; if the test file exists, the test is added to it.

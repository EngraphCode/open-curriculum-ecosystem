## 1. Files

One new file: **`.agent/plans/tiers/work-plans/shelf-page-reads-new-dates.md`**

```markdown
---
id: 7d3e9b52-4c1f-4a86-9e27-b05f6c8a13d4
type: WorkPlan
title: The shelf page shows again which tools are in
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The shelf page shows a tool as in or out correctly, whether its dates are written in the old way or the new.
    proofs:
      - kind: test
        shows: a tool that is in and a tool that is out, each with dates in both forms, all come out right; the new form fails before the change
  - id: "#c2"
    text: On the live website, the shelf page says the same as the desk's own list for every tool.
    proofs:
      - kind: measurement
        shows: the page and the desk's list, taken at the same time after the release, with no tool that differs
reviews:
  - perspective: Does the change restore what worked before, and stop there, with nothing that a user could not do before?
    reviewer: Code Reviewer
    moment: before its pull request opens
  - perspective: Is each criterion met, with its proof run as it is written?
    reviewer: Reviewer who did none of the work
    moment: after the release, before the work is called done
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    path: src/shelf/page.test.ts
estimate_minutes: 8
---

# The shelf page shows again which tools are in

The website's shelf page will again show which tools are in and which are out. Since last night it shows every tool as out, so members stay at home when they could come. The company that runs the database has changed how it writes a date, and the page cannot read the new form. A test will first show the failure, and then the page will be taught to read the new form as well as the old.

## Job

1. Write the test under "Proof first" and see the new form fail.
2. Change how `src/shelf/page.ts` reads a date, so that it takes both forms. Change nothing else.
3. Run the new test and the tests that are already there.
4. Give the change to the Code Reviewer, then open a pull request that carries this work alone.
5. After the release, compare the live page with the desk's list, tool by tool.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- Dates as the database writes them today, copied from real records, and dates in the form used until last night.
- It worked before: the page was right at noon on 2026-11-18. It fails now: on 2026-11-19 it shows every tool as out.
- The page fails in the same way on the commit from which [Members book a tool on the website](../delivery-plans/no-waiting-1.md) started, so that work did not cause it.
- What is restored: criterion 1 of [Members know before they come](../strategic-plans/before-they-come.md), that a member sees before leaving home whether a tool is on the shelf.

## Proof first

In `src/shelf/page.test.ts`, a tool that is in and a tool that is out, each with dates in the old form and in the new. Before the change, the new form fails and the old form passes.

## Who gains

Members, who can again trust the page before they leave home, and the desk, which no longer has to correct it.

## When it stops

It stops if the company goes back to the old form and the live page is right again before the change is released.

## Settled here

- The page reads both forms, because older records may keep the old one and the company may go back to it.
- Other code that reads these dates is not changed here. Whoever finds some tells the Coordinator.
```

No other file changes. `no-waiting-1.md` keeps its twelve jobs, and `before-they-come.md` stays closed with its criterion accepted.

## 2. Who does what next

1. **Coordinator (I), now:**
   - Look in the `writes` of 08, 09 and 10 for the two paths above. If one of them has either path, its Implementer leaves that file alone until the repair is merged.
   - Stage the new file, run `pnpm agent-tools:plans`, mend any error and commit.
   - Give the job to the free Implementer. This takes the fourth and last place.
2. **Free Implementer:**
   - Confirm that the eight minutes include the test. If the estimate is over ten, tell me before starting.
   - Add `taken_by` (your `role` and `agent`) and `taken_at` (the clock's time) to the file.
   - Work on a new branch from `main`, and follow the Job. If the test file already exists, add to it.
3. **Implementers of 08, 09 and 10:** carry on.
4. **11 and 12:** do not start yet. The next free places go first to the repair and its reviews, and never more than four agents run at once.
5. **Desk:** tell members who ask that the page is wrong today, and check the shelf for them. Have your list ready for the comparison after the release.
6. **Code Reviewer:** review the repair before its pull request opens, ahead of other reviews. It is then merged and released by itself, without waiting for pull request A or B.
7. **Reviewer who did none of the work:** check both criteria after the release. Only then do I add `closed`, with the time and `as: done`.
8. **Coordinator, while the repair runs:** search the code, bookings included, for other places that read these dates. Each one found is judged as a separate item.

## 3. Reasons

1. The page worked yesterday and fails today, so this is a bug fix, not new work. It is not maintenance, because the accepted behaviour no longer holds.
2. It also fails on the commit that `no-waiting-1` started from, so it is not a fix of that plan and does not use up its cap on fixes.
3. It restores an accepted criterion of a closed plan. That plan need not reopen, and no new yes is needed.
4. At eight minutes it is one work plan. It takes one of my four agents, but no place in a delivery plan.
5. `no-waiting-1` already has its twelve jobs, and this one does not serve its aim.
6. Bug fixes come before every initiative, so the repair goes ahead of 11 and 12.
7. Three agents are at work and one place is free, so nobody has to stop.
8. I could not see `src/` or the job files, so the test's path is my assumption, and the check for shared files comes first.

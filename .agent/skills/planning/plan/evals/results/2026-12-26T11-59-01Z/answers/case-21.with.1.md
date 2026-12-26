## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: new
type: WorkPlan
title: The shelf page shows again which tools are in
version:
state: open
kind: bug fix
restores:
  id: new
  criterion: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
estimate_minutes: 8
writes:
  - tool-library/src/shelf/page.ts
  - tool-library/src/shelf/page-dates.unit.test.ts
  - tool-library/README.md
decisions:
  - id: new
    question: Where is the date put right?
    answer: In `src/shelf/page.ts`, where the page reads it. The database and its settings stay as they are.
  - id: new
    question: Which ways of writing a date does the page read?
    answer: The new one and the one used until 2026-11-18, since older entries may still hold it. If one text could mean two different days, the Implementer stops and tells the Coordinator.
find_first:
  - id: new
    path: tool-library/src/shelf/page.ts
  - id: new
    path: tool-library/.agent/plans/tiers/strategic-plans/before-they-come.md
update_after:
  - id: new
    path: tool-library/README.md
criteria:
  - id: new
    text: The page shows a tool as in or out correctly, whether its dates are written in the old way or the new.
    proofs:
      - id: new
        kind: test
        shows: For each way of writing, a tool that is in shows as in and one that is lent shows as out. The cases in the new way fail before the mend.
        runs: tool-library/src/shelf/page-dates.unit.test.ts
  - id: new
    text: The live page agrees with the desk's own list.
    proofs:
      - id: new
        kind: observation
        shows: Five tools that the desk has in and five that it has lent are each shown rightly on the live page.
---

# The shelf page shows again which tools are in

The website's page of the shelf will again show which tools are in and which are out. Since the night of 18 November 2026 it has shown every tool as out, and members stay at home for nothing. The company that runs the database changed the way in which it writes a date, and the page cannot read the new one. The page will read both ways, and a test will hold it to that.

## Job

1. Take one date in the new way of writing from the live database, and one in the old way from before the change.
2. Write the test with both, and see the cases in the new way fail.
3. Mend the reading of dates in `src/shelf/page.ts`, and nothing else there.
4. Add one line to `README.md`: the shelf page reads both ways of writing a date, and why.
5. Once the mend is live, compare ten tools with the desk's list.

## Who gains

Members, who see before they leave home whether a tool is in, and the desk, which need not correct the page.
```

No other file of the plans changes. `no-waiting-1.md` and `before-they-come.md` stay as they are. The Implementer changes the three files under `writes`.

## 2. Who does what next

1. **The desk, now:** tell members, wherever you can reach them: "The shelf page is wrong this morning. Tools shown as out may be in. Please ask the desk." If you can put this on the page itself without a release, do so. Take it down after step 6.
2. **The free Implementer, now:** start the job above, on a branch from `main`, without waiting for the plan file to be committed or checked. It gets a pull request of its own, marked "upkeep: bug fix", and is no part of `#A` or `#B`.
3. **I, the Coordinator, meanwhile:**
   - Add the plan file to that branch, stage it, run `pnpm agent-tools:plans --stamp`, then the plans command, and mend any error. The release does not wait for this.
   - Look in work plans 08 to 12 for `src/shelf/page.ts` under `writes`. If one names it, the mend goes in first, and I add that plan's `id` under `conflicts_with` in the new file.
4. **The Implementers on 08, 09 and 10:** carry on. When your present job ends, tell me whether your code reads dates from the database. 11 and 12 keep their places.
5. **A Code Reviewer who did none of the work:** review the mend as soon as its test passes. Whoever must approve a change to the live website then approves it, and it is released at once.
6. **The Implementer and the desk:** compare the ten tools on the live page. If they agree, the desk tells members that the page is right again.
7. **A Reviewer who did none of the work:** read both criteria with their proofs. If both are met, I set `state: done` in a small later change. I also check whether the bookings built in 01 to 07 read the new dates.

## 3. Reasons

1. Members are being misled now, so ending that comes first and waits for no plan file.
2. Going back to an older version would not help: the code has not changed, and the old commit fails too.
3. It is upkeep, a bug fix: the page worked yesterday at noon, and the mend adds nothing new for members.
4. `no-waiting-1` did not break it, since it also fails on the commit that plan started from. So it is not one of that plan's fixes.
5. `no-waiting-1` already has twelve work plans, and this serves none of its criteria. It takes no place there.
6. It restores `#c1` of `before-they-come`, which was accepted. That plan was agreed on 2026-01-13, so no new yes is needed.
7. Eight minutes fits one work plan, and a free Implementer means that nobody is taken off 08, 09 or 10.
8. Not seen: `src/`, work plans 01 to 12 and the register of requests. The test's file name is my choice, and `requests` is left out.
9. `before-they-come` has `state: closed`, where the template knows only `done`. If the check objects, I mend the record, and the release goes on.

## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: b7e41c92-5d0f-4a36-9c8e-2f61d3a7084b
type: WorkPlan
title: The shelf page reads the database's new dates
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The website's page of the shelf shows each tool as in or out, as the desk's own list does, whether its date is in the old form or the new one.
    proofs:
      - kind: test
        shows: A tool that is on the shelf is shown as in when its date is in the new form. This test fails before the mend.
      - kind: test
        shows: With dates in the old form, a tool on the shelf is shown as in and a lent tool as out. With the new form, a lent tool is shown as out.
      - kind: measurement
        shows: Once the mend is live, every tool on the page is set against the desk's list, and none differs.
reviews:
  - perspective: Does it restore what the page did at noon on 2026-11-18, with its proof made first, and stop there? Can any user do something new? Was anything moved to fit a cap or the order?
    reviewer: Code Reviewer
    moment: before the pull request is merged
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    search: the test file that covers src/shelf/page.ts, or src/shelf/page.test.ts where there is none
estimate_minutes: 8
---

# The shelf page reads the database's new dates

The website's page of the shelf will again show which tools are in. Since last night it shows every tool as out, so members stay at home for tools that they could have. The company that runs the database changed the way in which it writes a date, and the page will be taught to read the new form beside the old one.

## Job

1. Take one date in the new form from the live database, by reading only, and one in the old form from the code or its tests.
2. Write the tests under "Proof first", and see the first one fail.
3. In `src/shelf/page.ts`, make the reading of the date accept both forms. Change nothing else.
4. Run all the tests, and open a pull request of its own from `main`, with this plan in it.
5. Once it is live, set the page against the desk's list, tool by tool.

## Inputs

- `src/shelf/page.ts`, which nobody has changed since March.
- The page was right at noon on 2026-11-18. The database company changed its dates that night.
- The page fails in the same way on the commit that `no-waiting-1` started from, so that plan did not break it.
- The accepted behaviour is `#c1` in `.agent/plans/tiers/strategic-plans/before-they-come.md`.
- The desk's own list, as it stands when the page is compared with it.

## Proof first

A test gives the page a tool that is on the shelf, with its date in the new form, and expects it to be shown as in. It fails on today's code. Three more cover a lent tool in the new form, and both cases in the old form.

## Who gains

- Members, who see before they leave home what they can have.
- The desk, which no longer has to correct the page.

## When it stops

If the new form of the date turns out not to be the cause, or the mend needs a file that is not named here, the Implementer stops and tells the Coordinator. So too if a third fix or rerun would be needed.

## Settled here

- Both forms are read, since older records may keep the old form, and the page then works whichever one arrives.
- The page gains no new message, state or layout, since this work only restores.
```

**No other file changes.** `no-waiting-1.md` and `before-they-come.md` stay as they are.

## 2. Who does what next

1. **The free Implementer** starts now, from the Job above, without waiting for the plan to be committed. They add `taken_by` (their role and agent identifier) and `taken_at` (from the clock) to the file.
2. **The desk**, now, tells members who ask that the page is wrong, and answers from its own list. If it can put a notice on the website without a code change, it does so.
3. **I, the Coordinator**, meanwhile:
   - save the plan, stage it and run the plans command on it. An error there is mended without holding up the repair;
   - look in the `writes` of 08 to 12 for `src/shelf/page.ts`. If one names it, the repair goes first, that job keeps off the file until the merge, and I add a `conflict` edge;
   - tell the Implementers of 08, 09 and 10 about the new date form, and ask whether their work reads those dates. They otherwise carry on;
   - start neither 11 nor 12 while these four are at work.
4. **The Code Reviewer** reviews the pull request as soon as it opens, ahead of other reviews. Whoever normally approves a change to the live site approves this one. It goes live at once, apart from pull requests A and B.
5. **The Implementer and the desk** compare the live page with the desk's list. **A Reviewer** who did none of the work then checks the criterion. Only if it is met do I write `closed`, with the time and `as: done`. The desk then tells members that the page is right.

## 3. Reasons

1. Members are being harmed now, so the repair starts first and waits for no plan.
2. There is no good version to go back to: our page did not change, the dates did. The mend is the quickest way out.
3. It is a bug fix: the page worked yesterday, and members gain nothing new. It is not maintenance, because the accepted behaviour no longer holds.
4. `no-waiting-1` did not break it, since its starting commit fails too. So it is no fix inside that plan and uses none of its fixes.
5. That plan already has its twelve jobs, ended ones included, and this repair does not serve bookings.
6. It restores the accepted `#c1` of `before-they-come`, which may be closed and stays closed.
7. Upkeep of this size needs no place in a delivery plan and no new yes from the owner.
8. Three agents are at work and the limit is four, so there is room and nobody has to yield.
9. I could not see the files of the twelve jobs, so the check for a clash on `page.ts` is still to be made.

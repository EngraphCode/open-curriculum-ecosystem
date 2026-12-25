## 1. Files

**New: `.agent/plans/tiers/work-plans/shelf-page-dates.md`**

```markdown
---
id: 5b0e7c94-3d1f-4a86-9c27-e81f60d2ab35
type: WorkPlan
title: The shelf page shows again which tools are in
restores: "cab9b135-0031-4a8c-a6dc-23d05d33b534#c1"
kind: bug fix
criteria:
  - id: "#c1"
    text: The website's page of the shelf shows each tool as in or out, as the desk's own list does.
    proofs:
      - kind: test
        shows: a tool that is in and a tool that is out are each shown rightly, with the date in the new form and in the old one; the cases in the new form include one that failed before the change
      - kind: measurement
        shows: once the change is live, the page and the desk's list compared for every tool, with no difference
reviews:
  - perspective: Does it restore what worked before and stop there, with a test that failed first, and with nothing moved to fit a cap or the order of work?
    reviewer: Code Reviewer
    moment: before its pull request opens
edges: []
writes:
  - repository: tool-library
    path: src/shelf/page.ts
  - repository: tool-library
    search: the test file that already covers src/shelf/page.ts or, if there is none, a new src/shelf/page.test.ts
estimate_minutes: 8
---

# The shelf page shows again which tools are in

The website's page of the shelf will again show which tools are in. Since last night it shows every tool as out, so members stay at home for no reason. The company that runs the database changed the way in which it writes a date, and the page will be taught to read the new form beside the old one.

## Job

1. Work on a new branch from `main`, not on a branch of `no-waiting-1`.
2. Copy some dates exactly as the database now sends them, for tools that are in and tools that are out. Use no member's details.
3. Write the test under "Proof first", and see it fail.
4. In `src/shelf/page.ts`, change only the reading of the date, so that it takes the new form and the old one. Run all the tests.
5. After the review, open a pull request that holds only this repair and this plan.
6. Once it is live, compare the page with the desk's list for every tool.

## Inputs

- `src/shelf/page.ts`, which nobody has touched since March.
- The page was right at noon on 2026-11-18, and wrong on the morning of 2026-11-19. The database company changed its dates in the night between.
- The page fails in the same way on the commit that `no-waiting-1` started from, so that plan did not break it.
- The new form of the date, from step 2, and the company's notice of the change, if there is one.
- The accepted criterion: `.agent/plans/tiers/strategic-plans/before-they-come.md`, `#c1`.

## Proof first

A test with four cases: a tool that is in and a tool that is out, each with the date in the new form and in the old. Before the change, the old form passes, and at least one case in the new form fails because the page shows a tool as out that is in.

## Who gains

Members, who see before they leave home whether a tool is in, and the desk, which need not correct the page.

## When it stops

It stops, and goes back to the Coordinator, if the dates turn out not to be the cause, or if neither the dates nor the company's notice settles how the new form is to be read.

## Settled here

- **Both forms are read,** since older entries may keep the old form, and the company may go back to it.
- **No other change to the page, and no new package.** This restores what worked, and adds nothing.
- **Other places that read these dates are reported to the Coordinator,** and not changed here.
```

**No other file changes or goes away.** `no-waiting-1.md` keeps its twelve jobs, stages and pull requests. `before-they-come.md` stays `closed`, with `#c1` accepted.

## 2. Who does what next

1. **The desk, now:** tell members, by the ways you usually reach them, that the page is wrong today and that they can ask the desk what is in. If you can put a notice on the website without a change to the code, do that too. Take it down when I say that the page is right.
2. **The free Implementer, now:** start on the job above from this text. Do not wait for the plan to be committed. First look at the `writes` of 08, 09 and 10. If one names `src/shelf/page.ts`, tell me and carry on: your repair goes first.
3. **I, the Coordinator, at the same time:**
   - Add `taken_by` (role `Implementer`, and the agent's identifier) and `taken_at` (from the clock) to the new file.
   - Stage it, run `pnpm agent-tools:build` and `pnpm agent-tools:plans`, mend any error, and commit it on the repair's branch.
   - If 08, 09 or 10 does write `src/shelf/page.ts`, have that Implementer leave the file alone until the repair is merged.
4. **The Implementers of 08, 09 and 10:** carry on. Before you end your job, check whether it reads dates from the database, and tell me if the new form breaks it. That would be put right inside your own job.
5. **The Code Reviewer:** take this review before any other. Whoever normally approves a change to the live website then approves this one, and it goes live at once, without waiting for `#A` or `#B`.
6. **The desk, once it is live:** go through the page and your list with the Implementer, tool by tool.
7. **I, after that:** have somebody who did none of the work read the criterion and both proofs. If it is met, I write `closed`, with `at` from the clock and `as: done`, and take a step back.
8. **11 and 12:** neither starts until one of the four agents is free.

## 3. Reasons

1. Members are being harmed now, so the warning and the repair come first and wait for no paperwork.
2. Going back to an earlier version would not help: the older commit fails too, because the change came from outside.
3. For the same reason it is not a fix inside `no-waiting-1`, and does not use up that plan's two fixes.
4. It is upkeep: it changes neither what the page is for nor what members can do. It is a bug fix and not maintenance, because the accepted behaviour no longer holds.
5. It `restores` `#c1` of `before-they-come`, which is accepted. That the plan is closed does not matter.
6. `no-waiting-1` is full at twelve, ended jobs included, but a repair of this size takes no place in it.
7. Three agents are at work and four are allowed, so nobody has to yield.
8. Upkeep needs no yes from the owner. Its own pull request keeps it from waiting for the bookings.
9. I could not see `src/`, the files of the twelve jobs or the new form of the date, so the steps above check each of them.

## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` keeps its twelve jobs, `before-they-come.md` stays closed with `#c1` accepted, and there is no thirteenth job and no `restores` plan.

**Code, changed by the Implementer:** `src/shelf/page.ts`, plus one test beside it. Neither the code nor job 07's file is in this copy, so I can't give the lines as they will stand. They must do this:
- The page reads the date in the form that job 07 now writes. If records in the old form remain, it reads those too.
- The test has one tool in and one tool out, with dates as job 07 writes them. It fails on today's `main` before the mend and passes after it.
- Nothing else changes: not the date format, the database or the look of the page.

## 2. Who does what next

1. **Desk, now:** tell members who call or write that the page is wrong, and check the shelf for them.
2. **Whoever may change the live website, now:** put this above the list, without waiting for the mend: "This page is wrong today: tools shown as out may be in. Please ask the desk."
3. **The free Implementer, now,** as the fourth agent: write the failing test, mend `src/shelf/page.ts`, and open a separate pull request that waits for no other job. Its text says "Fix to job 07 of `no-waiting-1`". Also search for anything else that reads this date, and report it to me without mending it.
4. **Code Reviewer:** review it before the pull request opens, ahead of other reviews. The usual approver then merges it and puts it live.
5. **Desk:** compare the live page with the shelf for several tools, some in and some out. Only when they agree does the notice come down.
6. **Implementers on 08, 09 and 10:** carry on. Tell me at once if you touch `src/shelf/page.ts` or read or write that date.
7. **Me, the Coordinator:**
   - Count this as one fix against job 07 and one against the plan. The files here don't show how many are used. If this is a third at either level, I step back and assess the goal, while the notice stays up.
   - Check job 07's criteria against this fault. If one was missed, I take out its `closed` until the mend is proved.
   - Start neither 11 nor 12 until the fix is live, as four agents is the limit.
   - If the mend is not ready by 09:30, ask job 07's Implementer whether 07 can be safely undone, and decide then.

## 3. Reasons

1. Members are being harmed now, so the notice comes first and waits for no plan.
2. The page is right on the commit the plan started from and fails since job 07, so this running plan broke it.
3. That makes it a fix inside the plan, counted against its cap, and not a separate repair.
4. A new job is also impossible: the plan already has its twelve, closed ones included.
5. Three agents are at work, so the fourth place is free and nobody needs to stop.
6. I don't undo job 07 first: dates already stored in the new form might then be misread, and 08 to 10 may rest on it.
7. The test comes first because job 07 was merged without anything noticing this fault.

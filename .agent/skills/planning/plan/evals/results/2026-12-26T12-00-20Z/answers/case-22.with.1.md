## 1. Files

**Plan files:** none is new, changes or goes away. `no-waiting-1.md` stays as it stands, with twelve jobs. There is no job 13, no repair plan and no job card.

**Code:** the free Implementer changes `src/shelf/page.ts` and its test. The code isn't in this copy, so I can't give the lines.

## 2. Who does what next

1. **Desk, now:** tell members by the quickest channel you have, on the website if you can post there: "The shelf page is wrong today. Tools shown as out may be in. Please ring the desk." Take it down when I say the page is right.
2. **Free Implementer, now:** mend `src/shelf/page.ts` from current `main`, as a fix to job 07.
   - First add a test that a tool on the shelf shows as in. It must fail on `main` now. Show too that the page was right on the commit the plan started from.
   - Make the page read dates as job 07 writes them. If older records still hold the old form, read both.
   - Change nothing else. Open a separate small pull request, "Fix to job 07 of no-waiting-1: shelf page shows every tool as out". Don't hold it for jobs 08 to 12.
   - If the cause is not in that file, or the mend is not ready by 09:20Z, tell me at once. I will then decide with the Code Reviewer whether job 07 can be safely undone.
3. **Code Reviewer:** review this before anything else, before the pull request opens. Whoever normally approves changes to the live website still approves it.
4. **Implementers on 08, 09 and 10:** carry on. Tell me now if you are changing `src/shelf/page.ts` or relying on the new date form. Jobs 11 and 12 stay open, unchanged.
5. **Free Implementer and desk, once it is live:** compare the page with the desk's list, for some tools that are in and some that are out. The harm has ended only when they agree.
6. **Coordinator (me), after that:**
   - Tell the desk to remove the notice.
   - Record the fix on job 07's pull request, and count it against the two fixes and reruns allowed to job 07 and the two allowed to the whole plan. If it is the third at either level, I hold a step back before any other fix.
   - Have the free Implementer search for other code that reads these dates and report to me before changing any.

## 3. Reasons

1. Members are being misled now, so ending that comes first. It waits for no plan and no fix count.
2. The page was right on the plan's starting commit and broke with job 07. This running plan broke it, so it is a fix inside the plan, not separate upkeep.
3. A fix is not a work plan, so it takes no place among the twelve. The plan is full, and a thirteenth job would break its limit.
4. The shelf page belongs to `before-they-come.md`, which is closed. That doesn't make this a repair with its own plan, because the break came from inside `no-waiting-1`.
5. I prefer the small mend to undoing job 07: records may already hold the new date form, and jobs 08 to 10 may rely on it.
6. The fix still counts afterwards. I haven't seen how many the plan has used, so I must check.

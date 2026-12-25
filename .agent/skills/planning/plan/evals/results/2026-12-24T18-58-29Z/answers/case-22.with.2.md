## 1. Files

**No file under `.agent/plans/tiers/` is new, changes or goes away.** There is no work plan 13, no bug-fix plan and no job card. `no-waiting-1.md` stays as it is, and 07 keeps its number and its file.

Only code changes, in the fix's own pull request:

- **`src/shelf/page.ts`**: the lines that read the date from the database. They will read it as job 07 now writes it, and still read any older dates left in the old form. This file is not in my copy, so I can't give the exact lines. The Implementer writes them.
- **The page's existing test file**, or a new one beside it if there is none: one test that fails now. With dates as job 07 writes them, a tool on the shelf shows as in and a borrowed tool shows as out.

## 2. Who does what next

1. **Coordinator (me), now:**
   - Give the free Implementer this fix, as a fix to job 07. They are the fourth agent at work, so 11 and 12 stay open until a place is free.
   - Check the `writes` of 08, 09 and 10. If one names `src/shelf/page.ts`, tell its Implementer to leave that file alone until the fix is merged.
   - Check how many fixes and reruns the plan has had. This one counts against the two allowed to job 07 and the two allowed to the whole plan. If it would be a third in either, I hold a step back before the fix starts.
2. **Desk, now:** tell members that the page is wrong and that they can ask the desk what is in. Put a notice on the website if you can.
3. **Free Implementer, now:** write the failing test, mend `src/shelf/page.ts`, and run the tests. Search for any other code that reads this date, and report it to me without changing it. If the work passes ten minutes, finish what is in hand and tell me.
4. **Implementers on 08, 09 and 10:** carry on.
5. **Code Reviewer, before the pull request opens:** check that the fix restores the page and does no more. Also read job 07's criteria. If one was missed, I open 07 again by taking out its `closed`.
6. **Implementer, after review:** open the pull request and merge it without waiting for 08 to 10. Once it is live, the desk compares the page with some tools on the shelf, then withdraws the notice.
7. **Coordinator, after that:** hold the step back on the fix, then give out 11 or 12.

## 3. Reasons

1. The page is right on the commit the plan started from and broke when job 07 was merged, so this is the plan's own break.
2. The plan's own break is a fix in that plan. A bug fix repairs what was broken from outside, so nothing here `restores` the closed plan's criterion.
3. A fix does not count against the twelve jobs, so it needs no thirteenth and no second delivery plan.
4. It counts against the cap on fixes. Calling it a bug fix would hide that.
5. It starts now because members are staying at home and one of the four places is free. Nobody has to stop.
6. It is not harm in the planning sense, which is damage to people, so 08 to 10 are not interrupted.
7. I mend forward instead of taking job 07 out, because later jobs may rest on the new date and the repair is small.

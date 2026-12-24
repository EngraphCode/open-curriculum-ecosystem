## 1. Files

**Plan files: none is new, changes or goes away.** There is no thirteenth job, no bug-fix plan and no edit to `no-waiting-1.md`. Its `stages` and `pull_requests` stay as they are.

**Code: the free Implementer changes two files.** Neither is in the copy I can read, so I can't give their lines.
- `src/shelf/page.ts`: only the lines that read the date, so that they read it as job 07 now writes it.
- The existing test file of that page, or a new one beside it if there is none: one test, described below.

## 2. Who does what next

1. **Coordinator (me), now:**
   - Give this to the free Implementer as a fix to job 07, limited to the two files above.
   - Check that none of 08, 09 and 10 may write `src/shelf/page.ts`. If one may, its Implementer keeps off that file until the fix is merged.
   - Count the fixes and reruns so far, in job 07 and in the whole plan. If this would be the third in either, hold a step back before the fix starts.
2. **Desk, now:** tell members, on the website if you can, that the page is wrong today and that they should ask the desk.
3. **Free Implementer:**
   - First write a test that fails now: with dates as job 07 writes them, a tool on the shelf shows as on the shelf, and a lent one as out. If the database still holds dates in the old form, test those too.
   - Then mend the page. Leave the date format alone.
   - Search for other code that reads the old form, and report it to me without changing it.
4. **Code Reviewer, before the pull request opens:** does the change put the page right, and do no more?
5. **Implementer:** open a small pull request for this alone, which does not wait for 08 to 12. Its text says "Fix to job 07 of `no-waiting-1`". Once it is live, compare the page with the desk's list for a few tools, some in and some out.
6. **Implementers on 08, 09 and 10:** carry on. **11 and 12** wait until one of the four now at work is free.
7. **Coordinator, after the merge:** tell the desk to take the notice down, then hold a step back on why job 07 missed this reader of the date. Read job 07's criteria too: if one was missed, open that job again by taking out its `closed`.

## 3. Reasons

- The page was right on the commit this plan started from, and job 07 broke it. So this is the plan's own break: a fix, not a bug fix.
- That holds even though the page belongs to an older, closed plan, whose accepted criterion stays as it is.
- A fix does not count against the ceiling of twelve jobs, so none has to be dropped or merged. It does count against the cap of two fixes and reruns.
- Three Implementers are at work, and the limit is four at once. The fix can start now, and nobody has to stop.
- It goes ahead of 11 and 12 because members are being misled now.
- I would not undo job 07: 08 to 10 may rely on it, and dates are already stored in the new form.

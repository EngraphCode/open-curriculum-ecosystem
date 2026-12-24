## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` stays as it is: no thirteenth work plan, no `restores` plan, no change to `stages`, `pull_requests` or the ceiling.

**Two code files change, both written by the Implementer.** `src/` is not in the copy I can read, so I give no lines for them:
- `src/shelf/page.ts`: only the lines that read the date, so that they read it as job 07 now writes it.
- The shelf page's test (the existing file, or a new one beside `page.ts`): one tool on the shelf and one out, with dates as the database now holds them.

## 2. Who does what next

1. **Coordinator (me), now:** look up how many fixes and reruns job 07 and the whole plan have had. The files here don't show it.
   - **Fewer than two in each:** give the fix to the free Implementer at once, as a fix to job 07.
   - **Two already in either:** this would be the third. Hold a step back at once and assess the goal before anyone starts the fix.
2. **Coordinator, in the same brief:** ask the Implementers on 08, 09 and 10 whether they are changing `src/shelf/page.ts`. If one is, that Implementer finishes the job in hand, and we agree who edits the file first. Otherwise 08, 09 and 10 carry on.
3. **Free Implementer:**
   - Write the test and see it fail on `main`.
   - Mend `page.ts` and see the test pass. Do not undo job 07 or add anything else.
   - Search for other code that reads this date, and report it to me without changing it.
   - Commit as "Fix to job 07 of no-waiting-1: shelf page reads the new date form".
4. **Code Reviewer:** review the fix before its pull request opens. It gets a small pull request of its own and does not wait for 08 to 12.
5. **Implementer, after the merge:** check the live page against the desk's list, for tools in and tools out, and tell me and the desk.
6. **Desk, now:** tell members who ask that the page is wrong and that the desk's own list is right. Tell them again once step 5 is done.
7. **Jobs 11 and 12:** neither starts until one of the four agents at work has finished.
8. **Coordinator, after the fix:** count it against job 07 and the plan, and read 07's criteria. If the break shows that one was missed, open 07 again until it is met.

## 3. Reasons

1. The page is right on the commit the plan started from and fails since job 07, so this is the plan's own break.
2. That makes it a fix, not a bug fix, although the page was accepted under an earlier plan, "Members know before they come".
3. A fix does not count against the ceiling of twelve, so the full plan is no obstacle and needs no new file.
4. It does count against the cap of two fixes and reruns, for the job and for the plan. A third means a step back.
5. Three agents are at work and the limit is four, so the fix takes the last place and nobody has to stop.
6. It goes ahead of 11 and 12 because members are staying at home now.
7. Undoing job 07 could break 08, 09 and 10, which may rely on the new date form.
8. The test comes first because job 07 was merged without anything catching this.

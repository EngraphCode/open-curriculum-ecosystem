## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` stays as it is, with twelve jobs. There is no job 13, no repair plan and no job card.

Two code files change, in one small pull request of their own from `main`. I can't give their lines, because `src/` is not in this copy and I won't invent them.

- **`src/shelf/page.ts`**: only the lines that read the date. They must read the form that job 07 now writes, and also the old form if any rows still hold it.
- **The page's existing test file**: one new test. A tool is lent and brought back through the library's own code, and the page then shows it as on the shelf. A tool still lent shows as out. The test must fail on `main` now and pass on the commit that `no-waiting-1` started from.

The pull request says: "Fix inside `no-waiting-1`, for a break made by job 07. Counts as one fix against that plan."

## 2. Who does what next

1. **The desk, now:** tell members, by whatever channel you normally use, that the page is wrong and that they can ask the desk what is on the shelf.
2. **The free Implementer, now:** start the mend without waiting for a plan. Add the test and see it fail, then mend `page.ts` and open the pull request. Change nothing else. If the cause is not in `page.ts`, stop and tell me at once.
3. **Code Reviewer:** read it as soon as it opens, ahead of all other reviews. Check that it restores the page and does no more.
4. **Whoever approves changes to the live website:** approve and release it at once.
5. **The desk, once it is live:** compare the page with a few tools on the shelf and a few that are out. If it is right, tell members so. If it is still wrong, tell me, and I will ask the approver to replace the page with a notice while we go on.
6. **The Implementers on 08, 09 and 10:** carry on. If your job touches `src/shelf/page.ts`, tell me now, and take in the mend once it is merged.
7. **Me, once the page is right:**
   - Record the fix on the pull request and count the plan's fixes so far. If this is the third, for job 07 or for the whole plan, I step back before any other fix.
   - Have a Reviewer who did none of the work read job 07's criteria again. If one is not met, 07's `state` becomes `reopened`. If all are met, it stays ended.
   - Have the same Reviewer search for other code that reads these dates.
   - Then go on to 11 and 12 as planned.

## 3. Reasons

- Members are being misled now, so ending that comes before any planning and does not wait for the count of fixes.
- The page was right on the commit the plan started from and broke with job 07. This is a fix inside the running plan, not separate upkeep.
- So it gets no plan of its own and takes no place among the twelve, which are full. It does count against the plan's limit of two fixes.
- `before-they-come` is closed and its criterion stays accepted. Nothing there is reopened.
- I chose the mend over undoing 07: rows have been written in the new form since yesterday, and 08 to 10 may rest on it.
- The live site's approval still holds, even in a hurry.

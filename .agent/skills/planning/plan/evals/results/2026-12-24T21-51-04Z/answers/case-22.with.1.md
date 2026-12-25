## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` stays as it is, with its twelve jobs. There is no job 13, no separate repair plan and no job card.

The mend changes two code files. Neither is in the copy I can read, so I can't give their lines and won't invent them:

- **`src/shelf/page.ts`**: where it reads the date from the database, it must read the form that job 07 now writes. It must also read the old form, if any rows still hold it.
- **The page's existing test file**: one new test, with a date as job 07 writes it. A tool on the shelf shows as in, and a lent tool shows as out.

## 2. Who does what next

1. **Free Implementer, now:** take the mend as a fix inside `no-waiting-1`, as the fourth agent.
   - Write the test first and see it fail on `main`. Then mend `src/shelf/page.ts` and nothing else.
   - Don't revert job 07 or alter the data.
   - Open a small pull request of its own. Its message says: "Fix within no-waiting-1: job 07 changed the stored date, and the shelf page showed every tool as out."
   - If the cause proves to be different, or the mend needs another file, tell me at once.
2. **Desk, now:** tell members who ask that the page is wrong, and check the shelf for them. Put this out wherever you normally post news.
3. **Code Reviewer:** review the mend before its pull request opens, ahead of all other reviews. Does it restore the page, and do no more?
4. **Whoever approves changes to the live website:** approve and release it first, as soon as the tests pass.
5. **Implementers on 08, 09 and 10:** carry on. Don't touch `src/shelf/page.ts` until the mend is merged. If you already have, tell me now.
6. **Desk, after release:** compare the live page with the shelf for some tools that are in and some that are out. The harm has ended only when they agree. Then tell members.
7. **Coordinator (me), after that:**
   - Count this fix against job 07 and against the plan. If it is the third in either, I take the step back before any other fix starts.
   - Before 11 or 12 starts, have the free Implementer list everything else that reads the changed date, and report without mending.

## 3. Reasons

1. Members are being harmed now, so the mend comes first and waits for no plan or fix count. Review and live approval still apply.
2. The page was right on the commit the plan started from, and job 07 broke it. As the plan is still running, this is its own fix, not outside upkeep.
3. So it gets no plan that `restores` the closed plan `before-they-come`, although that plan's accepted criterion is what broke.
4. The plan already has its full twelve jobs. A fix is not a job, so it needs no place there.
5. Three agents are at work and the limit is four, so nobody has to stop.
6. Mending forward looks safer than reverting 07: dates have been stored in the new form since yesterday, and 08 to 10 may rely on it.
7. I can't see how many fixes the plan has already used. That affects only what follows the mend.

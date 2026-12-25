## 1. Files

**Plan files: none is new, none changes, none goes away.** `no-waiting-1.md` stays as it is: no thirteenth work plan, and no new line in `stages` or `pull_requests`. `before-they-come.md` stays closed.

**Code: two changes, both made by the free Implementer.** The copy I can read has no `src/`, so I can't give their lines.
- `src/shelf/page.ts`: the lines that read a date from the database change to read the form that job 07 writes. Nothing else changes.
- The page's existing test file, or a new one beside it if there is none: one test, with a tool on the shelf and a tool that is out, both with dates as job 07 writes them.

## 2. Who does what next

1. **The desk, now:** tell members, by whatever reaches them fastest, that the page is wrong and that they should ask the desk whether a tool is in. Withdraw this once step 5 is confirmed.
2. **The free Implementer, now, as the fourth agent:** mend the page as a fix inside `no-waiting-1`, arising from job 07.
   - Branch from the current `main`. Write the test first and see it fail, then mend `src/shelf/page.ts` and see it pass.
   - If old dates are still in the database, the page must read both forms.
   - Do not change the database or job 07's date form.
   - If the cause is not in that file, or the mend is not ready by 09:20Z, tell me at once. I then decide whether to go back to the version before job 07, once we know what that does to dates already written.
3. **Implementers on 08, 09 and 10:** carry on. If you are changing `src/shelf/page.ts`, tell me now and leave that file alone until the mend is merged.
4. **Code Reviewer, as soon as the Implementer hands over and stops:** ask whether the change makes the page right, and does no more. This goes before any other review. The mend then gets its own pull request, which does not wait for `#B`.
5. **Whoever approves changes to the live website:** approve and release it at once. The Implementer then compares the live page with the desk's list, for tools that are in and tools that are out, and tells the desk and me.
6. **I, the Coordinator:** start neither 11 nor 12 while the mend is in hand. Once the page is right:
   - Count this as one fix against job 07 and against the whole plan. If it is a third in either, I take a step back before any other fix.
   - Read job 07's criteria again, and open it again if one is not met.
   - Have everything else that reads these dates checked. Anything found comes to me before it is mended.

## 3. Reasons

1. Members are being harmed now, so ending that comes first and waits for no plan or count of fixes.
2. The page is right on the commit that `no-waiting-1` started from, and job 07 broke it. The plan is still running, so this is a fix inside it, not upkeep with a plan of its own.
3. That the page was delivered under `before-they-come` does not change this: what matters is what broke it.
4. The plan already has twelve jobs, and a fix is not counted among them.
5. Three agents are at work, so a fourth is within the limit and nobody has to stop.
6. I mend forward because going back would not by itself restore dates already written, and could disturb 08 to 10.
7. The eight minutes are the Implementer's estimate, which I have not checked; hence the 09:20Z limit.
8. I don't know how many fixes the plan has used, so I count after the mend.

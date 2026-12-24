## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` stays as it is, with twelve jobs, and there is no `no-waiting-1-13.md` and no separate bug-fix plan.

**`src/shelf/page.ts` changes.** It isn't in this copy, so I can't quote its lines. Once changed, the page reads the date as job 07 now writes it, and nothing else about it changes.

**One test changes or is new**, beside the page's existing tests; the Implementer reports its path. With dates as the database now holds them, a tool on the shelf shows as in and a lent tool shows as out.

## 2. Who does what next

1. **Coordinator, now:**
   - Tell the desk that the page is wrong and is being mended, and that members should ask the desk until it is right.
   - Count the fixes and reruns so far, in job 07 and in the whole plan. If either count is already two, this would be the third: step back and assess the goal before step 2.
   - Check that none of 08, 09 and 10 is changing `src/shelf/page.ts`. If one is, its Implementer pauses work on that file until the fix is merged.
   - Give the fix to the free Implementer as **a fix of job 07**.
2. **Free Implementer:** Write the test and see it fail, then mend the page and see it pass. Report any other code that reads this date, but do not change it. If the work passes ten minutes, finish what is in hand and tell the Coordinator.
3. **Implementers on 08, 09 and 10:** Carry on.
4. **Jobs 11 and 12:** Do not start. Four agents are now at work, which is the limit.
5. **Code Reviewer, when the Implementer hands back and that place is free:**
   - Review the fix before its pull request opens. Does it put the page right, and do no more?
   - Read job 07's criteria. If one was missed, the Coordinator takes `closed` out of 07's file, and 07 stays open until it is met.
6. **Implementer:** Open a pull request for this fix alone, saying "fix of job 07, `no-waiting-1`", and merge it once its checks pass. It does not wait for jobs 08 to 12.
7. **Desk, once it is live:** Compare the page with the shelf for a few tools, some in and some out, and tell the Coordinator. If it is right, tell members.
8. **Coordinator:** Record the fix in both counts and step back: why did job 07 not catch this? Then give out 11 or 12 as places come free.

## 3. Reasons

1. The page is right on the commit the plan started from and fails since job 07, so this is the plan's own break: a fix, not a bug fix.
2. The closed plan's accepted criterion covers this page, but only a bug fix may `restore` it.
3. A fix does not count against the twelve jobs, so it needs no thirteenth. It counts against the caps of two per job and two per plan.
4. It goes now because members are staying at home, and an Implementer and the fourth place are both free.
5. I did not choose to undo job 07, because later jobs may rely on the new date.
6. I have not seen job 07's file or the count of earlier fixes, so steps 1 and 5 check them.

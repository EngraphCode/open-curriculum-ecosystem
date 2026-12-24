**1. Files**

- **New or removed:** none. This needs no work plan, job card or bug-fix plan.
- **Plan files:** none change. `no-waiting-1.md` keeps its twelve jobs, stages and pull requests, and `before-they-come.md` stays closed with its criterion accepted.
- **Changed:** `src/shelf/page.ts`, and the test that covers it. Neither is in this copy, so I can't give their lines; the Implementer writes them. When done, the page reads dates as job 07 now writes them, and shows a tool as out only when the desk's list does.

**2. Who does what next**

1. **Coordinator (me), now:** I give the free Implementer this repair as a fix to job 07. They are the fourth agent at work, so 11 and 12 wait for a free place.
2. **Coordinator, at the same time:**
   - I ask the desk to tell members that the page is wrong and to phone about a tool until it is right.
   - I count the fixes and reruns so far. If this would be the third for job 07 or for the whole plan, I step back and assess the goal before the fix goes on.
   - I read job 07's criteria. If this break misses one, I take `closed` out of its file until that criterion is met.
3. **Implementer of the fix:**
   - First write a test that fails now: a tool on the shelf, with its date in the new form, must show as on the shelf.
   - Then mend `src/shelf/page.ts` and nothing else. Do not undo job 07.
   - Report to me any other place that still reads the old form. If the work passes ten minutes, finish what is in hand and tell me.
4. **Implementers of 08, 09 and 10:** carry on. Anyone who is changing `src/shelf/page.ts` tells me at once, so that two agents do not change it together.
5. **Code Reviewer:** reviews the fix before its pull request opens. It is merged on its own, without waiting for 08 to 12, and its text says "fix to job 07 of `no-waiting-1`".
6. **Desk, once it is live:** compares the page with its own list. If they agree, it tells members that the page is right again.

**3. Reasons**

- The page is right on the commit the plan started from and fails since job 07, so the plan broke it.
- That makes it a fix in this plan, not a bug fix, although members see it as one.
- A fix does not count towards the twelve jobs, so it needs no thirteenth. It counts towards the cap of two fixes and reruns, per job and for the plan.
- A separate plan that `restores` the old criterion would hide the break from that cap.
- Three agents are at work and four are allowed, so the fix starts now and nobody has to stop.
- It goes before 11 and 12 because members are staying at home now.
- I would not undo job 07: later jobs may rely on the new form of the date.

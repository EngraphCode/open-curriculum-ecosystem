## 1. Files

**Plan files:** none is new, changes or goes away. The repair gets no work plan of its own, and `no-waiting-1.md` stays as it is.

**Code:** the Implementer changes two things.
- `src/shelf/page.ts`: the lines that read the date, so that they accept the form job 07 now writes. This copy has no `src/`, so I can't give the lines as they will stand.
- The page's test: one case, described below. The Implementer picks its file, beside the page's existing tests.

## 2. Who does what next

1. **The free Implementer** starts now, as the fourth agent, on a fix to job 07:
   - First write a test, using a date as job 07 writes it, that a tool on the shelf shows as in and a tool on loan shows as out. See it fail on today's `main`.
   - Then mend `src/shelf/page.ts` and nothing else. Do not undo job 07 or change the database.
   - Open a small pull request of its own, not held for jobs 08 to 12. Its commit message begins `Fix to job 07 of no-waiting-1:`, so that the fix can be counted.
   - If it passes ten minutes, finish what is in hand and tell me.
2. **The Code Reviewer** reviews it before the pull request opens, ahead of any other review. It is merged and put live once the review and checks pass.
3. **The Implementers on 08, 09 and 10** carry on. Any of them who is changing `src/shelf/page.ts` tells me at once, and leaves that file alone until the fix is merged.
4. **Jobs 11 and 12** do not start until one of the four agents is free.
5. **The desk** tells members who ask that the page is wrong, and answers from its own list. Once the fix is live, the desk compares the page with that list and tells me. Only then is the fix finished.
6. **I, the Coordinator**, do this while the fix is under way:
   - Count the earlier fixes and reruns. The caps are two for job 07 and two for the whole plan. If this would be a third under either, I step back and assess the goal at once, before it is merged.
   - Read job 07's criteria. If this break misses one, I take `closed` out of its file until the criterion is met.
   - Look for anything else that reads the date in the old form, and ask why job 07's proofs and review missed this page.

## 3. Reasons

1. The page is right on the commit that `no-waiting-1` started from and fails since job 07, so the plan broke it. That makes this a fix, not a bug fix.
2. A separate work plan restoring "Members know before they come" would be for a break from outside. It would also hide this fix from the plan's caps.
3. A thirteenth job would break the limit of twelve. Fixes are not counted in that limit.
4. Three agents are at work and the limit is four, so nobody has to stop.
5. Members are staying at home now, so it goes before 11 and 12 and does not wait for the other jobs' pull request.
6. Mending the page is safer than undoing job 07, since jobs 08 to 10 may already rely on the new date.
7. I have not seen the job files or the count of earlier fixes, so those two checks are steps above, not facts.

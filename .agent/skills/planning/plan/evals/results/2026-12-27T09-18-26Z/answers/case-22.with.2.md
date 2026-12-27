## 1. Files

**Plan files: none is new, changes or goes away.** There is no new work plan and no thirteenth job. `no-waiting-1.md` and `before-they-come.md` stay as they are.

**Code: one mend, on its own branch from `main`.** `src/` is not in this copy, so I can't give the exact lines. The Implementer writes them to do this:

- `src/shelf/page.ts` changes only where it reads the date. It must read the form job 07 now writes, and the older form too if the database still holds rows in it. A tool on the shelf shows as in, and a lent tool shows as out.
- The page's existing test file gains a test for this. If there is none, a new one goes beside the page, named as the repository names its tests. It covers one tool in and one lent, with dates as job 07 writes them, and older ones if they remain. It must fail on `main` now and pass with the mend.

## 2. Who does what next

1. **The free Implementer** starts the mend now, before any other job: first the test, seen to fail, then the change. They do nothing else in this branch. If the cause proves to lie outside `page.ts`, they tell me at once.
2. **The desk** now tells members, by its usual means, that the page is wrong and to ask the desk whether a tool is in. It tells them again when the page is right.
3. **The Code Reviewer**, who did none of the mend, reads it as soon as the test passes and before the pull request opens. The pull request says: "Fix inside `no-waiting-1`: job 07 changed the form of dates, and the shelf page could not read it."
4. **Whoever approves changes to the live website** is told now that this is coming, and approves it first. It merges and goes live alone, without waiting for jobs 08 to 12.
5. **The Implementer** then compares several tools on the live page, some in and some lent, with the desk's list. The harm has ended only when they agree.
6. **The Implementers on 08, 09 and 10** carry on. Any of them who is changing `src/shelf/page.ts` tells me now, leaves that file alone until the mend merges, then takes in `main`.
7. **I, the Coordinator**, do this once the page is right:
   - Count the mend as one of the two fixes and reruns allowed in the whole plan, and in job 07. If it is the third in either, I step back and assess the goal before any other fix. The mend itself does not wait for that count.
   - Have a Reviewer read job 07's criteria against the result. If one was missed, its file becomes `state: reopened`. If none was, it stays ended.
   - Have the Reviewer search for anything else that reads those dates. I judge what they find before 11 or 12 starts.

## 3. Reasons

1. Members are being misled now, so ending that comes before any planning.
2. The page was right on the commit the plan started from, and job 07 broke it. That makes it a fix inside this running plan, not a separate repair.
3. So it gets no plan file, and does not `restore` the closed plan's criterion. It counts against this plan's fixes.
4. The plan already has twelve jobs, its limit. A fix is not counted as a job.
5. I chose the mend over undoing job 07: dates have been written in the new form since yesterday, and jobs in hand may rest on it.
6. The work is already agreed, through `no-waiting`, so the owner need not be asked.
7. I can't see how many fixes have been used, so the count is checked afterwards.

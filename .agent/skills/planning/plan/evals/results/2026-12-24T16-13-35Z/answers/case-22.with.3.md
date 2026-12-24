## 1. Files

**Plans:** no file under `.agent/plans/` is new, changes or goes away. There is no job 13, and `no-waiting-1.md` stays as it stands.

**Code:** `src/` is not in this copy, so I can't quote the lines. The Implementer writes them, within these limits:
- **`src/shelf/page.ts` changes:** only the lines that read the date, so that they accept the form job 07 writes. If rows in the old form remain, they must accept that too.
- **The shelf page's existing test file changes, or a new one is made beside the page if there is none:** one test, in which a tool on the shelf, with its date in job 07's form, shows as on the shelf, and one that is out shows as out.

## 2. Who does what next

1. **Me, now:** I count the fixes and reruns already made, which the files here don't show. If job 07 or the whole plan has had two, this is the third: I step back and assess the goal before going on. Otherwise I brief the free Implementer.
2. **Free Implementer, now:**
   - Write the test first and see it fail on `main`, then mend the page and see it pass.
   - Search `src/` for anything else that reads this date. Report what you find, but don't change it.
   - If you pass ten minutes, finish what is in hand and tell me.
3. **Code Reviewer, before the pull request opens:** check that the page is right again and that nothing more was changed. Also read job 07's criteria against this break. If one was missed, I open 07 again.
4. **Implementer, then:** open a small pull request for this alone, and merge it without waiting for 08 to 12. Its message says: "Fix to job 07 of no-waiting-1: the shelf page reads the new date form. Counts against the cap of fixes and reruns."
5. **Desk:** until I say otherwise, tell members who ask that the page is wrong, and answer from the desk's own list. After the release, compare the page with that list and tell me. Only then do I call it mended.
6. **Implementers on 08, 09 and 10:** carry on. Tell me at once if you are changing `src/shelf/page.ts` or reading this date.
7. **Jobs 11 and 12:** neither starts until one of the four Implementers is free.

## 3. Reasons

- The page is right on the commit the plan started from and fails since job 07, so the plan broke it. That makes it a fix in this plan.
- It is not a bug fix with a plan of its own, although the page was accepted under "Members know before they come". That plan stays closed.
- A fix doesn't count towards the ceiling of twelve jobs. It counts towards its own cap: two for each job, and two for the whole plan.
- A thirteenth job would break the ceiling and hide the fix from that cap.
- Three Implementers are at work and the limit is four, so the fix starts now and nobody has to stop.
- It goes ahead of 11 and 12 because members are being misled today.
- The date is read in one known place, so mending the page is safer than undoing 07 under three running jobs.

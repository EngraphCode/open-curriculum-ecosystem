## 1. Files

**Plans: none is new, changes or goes away.** `no-waiting-1.md` stays as it stands, with its twelve jobs. `before-they-come.md` stays closed, and job 07 stays closed for now.

**Code: the free Implementer writes both changes.** `src/` is not in the copy I can read, so I can't give the lines as they will stand.
- `src/shelf/page.ts`: only the lines that read the date change, so that they read every form of date now in the live database.
- The page's existing test file gets one new test. With dates as job 07 writes them, a tool on the shelf shows as in and a lent tool shows as out. It must fail before the mend and pass after it.

## 2. Who does what next

1. **The desk, now:** tell members who ring or write that the page is wrong, and answer from the desk's own list.
2. **Whoever approves changes to the live website, now:** put this notice on the page if it can go up faster than the mend: "This page is wrong today. Please ask the desk whether your tool is in." Stand by to approve the mend.
3. **The free Implementer, now, as the fourth agent:** make the mend above on a branch from today's `main`, in a small pull request of its own. Its text says "Fix to job 07 of `no-waiting-1`". Change nothing else. If the cause is not the date, or the mend needs another file, tell me at once.
4. **The Implementers on 08, 09 and 10:** carry on. Leave `src/shelf/page.ts` alone, and tell me now if you have changed it.
5. **The Code Reviewer, as soon as the Implementer hands over:** review it before anything else. Does it put the page right, and do no more? Then the approver lets it go live.
6. **The desk, once it is live:** compare the page with your list for some tools that are in and some that are out. If they agree, the notice comes down and you tell members. If not, tell me, and the harm still comes first.
7. **I, the Coordinator, after that:**
   - Count this fix against job 07 and against `no-waiting-1`. If it is the third for either, I take a step back before any other fix.
   - Read job 07's criteria. If one was missed, I open 07 again by taking out its `closed`.
   - Have a search made for everything else that reads these dates.
   - Start 11 and 12 only after this, as agents come free.

## 3. Reasons

1. Members are being misled now, so ending that comes before any plan, count or open job.
2. The page was right on the commit that `no-waiting-1` started from, and job 07 broke it. This is therefore a fix inside a running plan, not a separate bug fix with its own `restores` plan.
3. A thirteenth job is not needed, and there is no room for one. A fix inside a job is not counted among the twelve.
4. I don't know how many fixes have been used. A mend that ends harm never waits for that count, but it is counted afterwards.
5. I chose the mend over undoing 07: dates have been written the new way since yesterday, and 08 to 10 may rest on them.
6. Three agents are at work, so a fourth is within the limit and nobody has to stop.
7. The review and the approval of live changes still hold, so they go first in the queue and are not skipped.

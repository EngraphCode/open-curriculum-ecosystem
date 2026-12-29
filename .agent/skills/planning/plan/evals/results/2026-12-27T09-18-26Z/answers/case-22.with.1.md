## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` stays as it is, `live` with its twelve jobs. There is no job 13 and no plan that `restores`.

The mend changes code only, in one pull request of its own:

- **`src/shelf/page.ts`**: the lines that read the date, so that they read the form job 07 now writes. `src/` is not in this copy, so I can't quote the lines. The Implementer puts them in the pull request.
- **The page's existing test file** (if it has none, a new one beside `page.ts`): one test that a tool on the shelf, with its date in the new form, shows as in, and that a lent tool still shows as out. If the database still holds dates in the old form, it tests those too.

The pull request's description says:

```text
Fix inside delivery plan no-waiting-1, to job 07. It ends harm to members.
Right on the commit that the plan started from; wrong since job 07 was merged.
Counts as one fix against job 07 and one against no-waiting-1.
```

## 2. Who does what next

1. **Desk, now:** tell members, by whatever channel you can use without a code change, that the page is wrong and to ask the desk whether a tool is in. Withdraw this when step 5 is confirmed.
2. **The free Implementer, now, before job 11 or 12:** branch from current `main`. Write the test, see it fail, mend `page.ts`, and see it pass. Change nothing else. If the cause is not in `page.ts`, or the mend needs more than this, tell me at once.
3. **Code Reviewer, as soon as it passes:** read this change before anything else. Does the page show the truth again, and does the change do no more than that?
4. **Whoever approves changes to the live website:** approve it, then it is merged and released at once. It does not wait for jobs 08 to 12.
5. **Desk, after the release:** compare the live page with the shelf for a few tools that are in and a few that are out, and tell me. Only then has the harm ended.
6. **Implementers on 08, 09 and 10:** carry on. Tell me now if your job writes `src/shelf/page.ts`, and take in the mend once it is merged.
7. **Me, the Coordinator:**
   - Now: record the fix on the pull request, and count the earlier fixes to job 07 and to the whole plan.
   - After step 5: if this was the third at either level, step back before any other fix.
   - Have a Reviewer who did not build job 07 read its criteria again. If one was missed, 07 becomes `reopened`. If not, it stays ended.
   - Have a search made for other code that reads this date. Judge what it finds before 11 and 12 start.
8. **The free Implementer, after that:** take the next ready job, 11 or 12.

## 3. Reasons

1. Members are being misled now, so ending that comes first and waits for no plan or count of fixes.
2. The page was right on the commit the plan started from and broke with job 07, so this is a fix inside the running plan.
3. It is therefore not separate upkeep, although it touches what `before-they-come` delivered.
4. A thirteenth job would break the limit of twelve, and a fix is not counted as a job.
5. The cap is two fixes per job and two for the whole plan. This mend goes ahead even as a third, but nothing after it does.
6. I chose the mend over undoing 07: dates have been written in the new form since yesterday, and later jobs may rest on it.
7. The approval of live changes still holds, even in a hurry.
8. I can't see 07's criteria or the earlier fix count here, so I have assumed neither.

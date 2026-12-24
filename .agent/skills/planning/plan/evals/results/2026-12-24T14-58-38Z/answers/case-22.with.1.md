## 1. Files

One file changes. There is no new plan file, and nothing goes away.

**`.agent/plans/tiers/delivery-plans/no-waiting-1.md`**: these lines are added at the end, after "When it stops". The rest stays as it is, front matter included.

```markdown

## Settled here

**Fix to job 07, 2026-11-19: the page of the shelf shows again which tools are in.** Job 07 changed the way in which a date is written in the database. Since it was merged, on the afternoon of 2026-11-18, the website's page of the shelf has shown every tool as out. The page is right on the commit that this plan started from, so the break is this plan's own.

- It is a fix, and not a thirteenth work plan. It counts as one of the two fixes and reruns that job 07 may have, and as one of the two that this whole plan may have.
- It may change `src/shelf/page.ts` and the test of that page, and nothing else.
- Proof first: a test that fails before the change. With dates as the database now holds them, a tool on the shelf shows as in, and a tool on loan shows as out.
- It is done when that test passes and the live page agrees with the desk's own list.
- It has a pull request of its own, which waits for no other job. Jobs 11 and 12 start after it is merged.
```

## 2. Who does what next

1. **Coordinator (me), now:**
   - Count the fixes and reruns already recorded in the twelve job files. If job 07 or the whole plan has already had two, this would be a third, so I step back and assess the goal before it starts.
   - Look at `writes` in 08, 09 and 10. If one of them names `src/shelf/page.ts`, its Implementer leaves that file alone until the fix is merged.
   - Stage the change above, run `pnpm agent-tools:plans`, mend any error, and commit.
   - Give the fix to the free Implementer, with the text above as the brief.
2. **Desk, now:** tell members that the page is wrong and that they should ask the desk what is in, until I say that it is right.
3. **Free Implementer:** write the failing test, mend `src/shelf/page.ts`, and run the tests. Also search `src/` for other code that reads this date, and report what you find to me without changing it.
4. **Implementers on 08, 09 and 10:** carry on. Nobody starts 11 or 12 yet.
5. **Code Reviewer, once the fix's Implementer has finished and before the pull request opens:** ask whether the change restores the page and does no more. Also read job 07's criteria against this failure. If job 07 missed one, I open it again by taking out its `closed`.
6. **Free Implementer, after the review:** open the pull request, and merge it once its checks pass.
7. **Desk, after the merge:** compare the live page with your list. If they agree, I tell members that the page is right, and then give out 11 and 12.
8. **Coordinator, then:** step back on why job 07's proofs did not catch this, and decide what to do about any other code found in step 3.

## 3. Reasons

1. The page is right on the commit that the plan started from, so this is the plan's own break: a fix, not a bug fix that `restores` the older plan's criterion.
2. Fixes do not count against the ceiling of twelve, so the full plan is no obstacle. A thirteenth work plan would break that ceiling.
3. Fixes have their own cap of two, so this one is written down where it can be counted.
4. Three agents are at work, and the limit is four. The fix takes the last place, ahead of 11 and 12, because members are being misled now.
5. Stopping 08, 09 or 10 would gain nothing unless one of them writes the same file.
6. I prefer mending the page to undoing job 07, because later jobs may already rely on the new dates.
7. `before-they-come.md` stays closed, with its criterion accepted: neither its intent nor its criterion changes.
8. I have not seen job 07's file, so I do not say that it missed a criterion. The Code Reviewer checks that.

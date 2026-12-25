## 1. Files

No new file, and none goes away. There is no work plan 13, no bug-fix plan and no job card.

**`src/shelf/page.ts`** changes. This copy has no `src/`, so I can't give the exact lines; the Implementer writes them. Only the lines that read a date change, so that they read the form job 07 now writes. The database and what the page offers stay as they are.

**The existing test file for that page** changes. If there is none, it is `src/shelf/page.test.ts`. It gets one test, using dates in the new form: a tool on the shelf shows as on the shelf, and a tool on loan shows as out.

**`.agent/plans/tiers/delivery-plans/no-waiting-1.md`** gains these lines after its last line. Nothing else in it changes:

```markdown

## Settled here

- 2026-11-19: the website's page of the shelf shows every tool as out. It was right on the commit that this plan started from, and has failed since job 07 changed how a date is written. Putting it right is therefore a fix of job 07, inside this plan, and not a bug fix. It counts as one of the two fixes and reruns allowed to job 07, and as one of the two allowed to the whole plan. It takes no work plan of its own.
```

**`.agent/plans/tiers/delivery-plans/../work-plans/no-waiting-1-07.md`** stays closed, unless the Code Reviewer finds that the break means one of its criteria is not met. In that case, take out its `closed` block until the fix is proved.

## 2. Who does what next

1. **Coordinator, now:**
   - Count the fixes and reruns already made, in job 07 and in the whole plan. I can't see that count here. If either is already two, hold a step back on the goal before starting this one.
   - Ask the Implementers on 08, 09 and 10 whether they are changing `src/shelf/page.ts`. If one is, agree who changes it first.
   - Brief the free Implementer.
2. **Free Implementer, next, before 11 or 12:**
   - Write the test, see it fail, mend the page, and see it pass.
   - Check whether any dates in the old form remain. If so, the page must read both.
   - Search for other code that reads these dates. Report what turns up, but do not mend it.
   - Put the fix on its own branch and pull request, so it waits for no other job.
3. **Implementers on 08, 09 and 10:** carry on.
4. **Code Reviewer:** before the pull request opens, check that the change restores the page and does no more. Read job 07's criteria against the break.
5. **Coordinator:**
   - Run `pnpm agent-tools:plans` before committing the plan change. Do not hold the fix for it.
   - Merge and release the fix, then compare the live page with the desk's list for some tools that are in and some that are out.
   - Hold the step back on job 07: why did its proofs and review miss this page?
6. **Desk:** until the page is confirmed right, tell members who ask that it is wrong, and check the shelf for them. The Coordinator tells the desk when it is right.
7. **Jobs 11 and 12:** stay open. One starts when one of the four Implementers is free.

## 3. Reasons

1. The page was right on the plan's starting commit and broke with job 07, so this is the plan's own break: a fix, not a bug fix.
2. "Members know before they come" was accepted and stays closed. Its criterion is not reopened, and nothing `restores` it.
3. The plan already has twelve work plans, so a thirteenth may not be added. A fix does not count against the twelve, but has its own cap of two.
4. The plan file gets a note because the fix has no file of its own, and the cap can't be kept if nobody records it.
5. Three Implementers are at work, so the free one makes four, the most allowed at once. Nobody has to stop.
6. It goes before 11 and 12 because members are losing visits now.
7. I would not undo job 07: 08, 09 and 10 may rely on the new dates, and the mend is estimated at eight minutes.

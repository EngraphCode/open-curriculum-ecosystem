## 1. Files

**No file is new and none goes away.** There is no thirteenth work plan and no separate bug-fix plan.

**`.agent/plans/tiers/delivery-plans/no-waiting-1.md`** changes. The front matter stays as it is. These lines are added at the end, after "When it stops":

```markdown

## Settled here

The page of the shelf has shown every tool as out since work plan 07, which changed how a date is written in the database, was merged on 2026-11-18. Putting it right is a fix of work plan 07, and not a bug fix, because the page is right on the commit that this plan started from. It takes no work plan of its own. It counts as one fix against work plan 07 and one against this plan, each of which may have two, fixes and reruns together. It changes `src/shelf/page.ts` and that page's test, and nothing else. It goes before work plans 11 and 12, in a pull request of its own, because members are staying at home.
```

**`src/shelf/page.ts` and its test** change. Neither is in the copy I have, so I can't give their lines. The free Implementer writes them to the brief below.

## 2. Who does what next

1. **The free Implementer** starts the fix now, from the current `main`:
   - First write a test in which a tool is on the shelf and its dates are written as job 07 now writes them. It must fail on `main`, with the tool shown as out.
   - Then make the smallest change in `src/shelf/page.ts` that passes it. A tool that is really out must still show as out. If the database still holds dates in the old form, the page must read both.
   - Change no data and nothing of job 07's. Search for other code that reads these dates, and report it to me without changing it.
   - If the work passes ten minutes or needs another file, finish what is in hand and tell me.
2. **The Coordinator (me)** checks the `writes` of 08, 09 and 10 for `src/shelf/page.ts` while the fix starts. An Implementer whose job names it leaves that file alone until the fix is merged. I also tell all three about the new form of the date.
3. **The Implementers on 08, 09 and 10** carry on.
4. **The Code Reviewer** reviews the fix before its pull request opens: does the page again show whether each tool is on the shelf, and does the change do no more than that?
5. **The free Implementer** adds the plan's lines above in a commit of their own, stages them, runs `pnpm agent-tools:plans` and mends any error. They then open the pull request and merge it once its checks pass, without waiting for 08 to 12.
6. **The desk** tells members who ask that the page is wrong and answers from its own list. Once the fix is on the website, the desk compares the page with that list and tells me. Until they agree, the fix is not done.
7. **The Coordinator** then makes the step back: why job 07's proofs and review missed this, and whether other readers of the date are broken.
8. **Nobody starts 11 or 12 yet.** Each starts when it is ready and one of the four agents has ended.

## 3. Reasons

1. The page is right on the commit the plan started from and fails since job 07, so this is the plan's own break: a fix in this plan.
2. The page was accepted under "Members know before they come", now closed. That plan stays closed, because it didn't cause the break.
3. The work-plan template calls a bug fix a repair of accepted behaviour "whatever broke it". I followed the planning page's test of the starting commit, which is made for this case.
4. The plan has its twelve work plans, and a thirteenth would pass the ceiling. Fixes don't count against it; they have their own cap of two.
5. The plan's page records no earlier fix or rerun. If two have already been used, on 07 or in the plan, this is the third: I step back and assess the goal.
6. Three agents are at work, so the fix makes four, which is the limit. Nobody has to stop, but 11 and 12 must wait.
7. It goes first because members are being misled now, and 11 and 12 have not started.

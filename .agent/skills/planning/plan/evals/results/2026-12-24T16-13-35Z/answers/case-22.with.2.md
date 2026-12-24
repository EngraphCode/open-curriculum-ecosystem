## 1. Files

**`.agent/plans/tiers/delivery-plans/no-waiting-1.md`** changes. Nothing in it now is altered. After its last line ("It ends if members go on asking at the desk once they can book."), add a blank line and then:

```markdown
## Settled here

**The shelf page is put right as a fix in this plan.** Since job 07 was merged on 2026-11-18, the website's page of the shelf has shown every tool as out. The page is right on the commit that this plan started from, so the break is this plan's own.

- It is a fix to job 07, the first recorded here. At most two fixes and reruns together are allowed in job 07, and two in this whole plan; a third is a step back.
- It is not a thirteenth work plan, so `stages` and `pull_requests` stay as they are.
- It may change `src/shelf/page.ts` and the test of that page, and nothing else. The way in which job 07 writes a date stays.
- It is merged by a small pull request of its own, ahead of the open jobs, because members are staying at home now.
```

No other plan file is new, changes or goes away. The fix itself changes `src/shelf/page.ts` and that page's test. The Implementer writes those lines, as I have not seen the code.

## 2. Who does what next

1. **Coordinator, now:**
   - Commit the change above, after running `pnpm agent-tools:plans`.
   - Look in the files of 01 to 10 for earlier fixes or reruns. If job 07 or the whole plan already has two, do not start the fix: hold a step back at once.
   - Look at `writes` in 08, 09 and 10. If one names `src/shelf/page.ts`, its Implementer leaves that file alone until the fix is merged.
   - Give the fix to the free Implementer.
2. **Desk, now:** tell members, on the website if you can, that the page is wrong and that they can ask the desk what is in.
3. **Free Implementer:**
   - First write a test that fails today: a tool on the shelf shows as in, and one on loan shows as out. Use dates in the new form, and in the old form too if the database still holds any.
   - Then mend `src/shelf/page.ts` until it passes, and run the whole test suite.
   - Search `src/` for other code that reads these dates. Report what you find, but do not mend it.
   - If the work passes ten minutes or needs another file, finish what is in hand and tell the Coordinator.
4. **Code Reviewer, before the pull request opens:** check that the fix restores the page and does no more. Also read job 07's criteria. If the break means that one was missed, the Coordinator takes `closed` out of job 07's file until the fix is proven.
5. **Implementer, then desk:** the Implementer merges the fix and sees it live. The desk compares the page with the shelf for a few tools that are in and a few that are out, then takes the notice down.
6. **Implementers of 08, 09 and 10:** carry on. **11 and 12** wait: the fix takes the fourth and last place until it is merged.
7. **Coordinator, after the merge:** hold a step back. Ask why job 07's checks missed this page, and whether 08 to 12 read the new dates correctly.

## 3. Reasons

1. The page is right on the plan's starting commit and fails since job 07, so the rules make this a fix in this plan, not a break from outside.
2. The page was accepted under the closed plan "Members know before they come", which makes it look like a bug fix. The starting-commit test decides where it goes, so that plan stays closed and gets no new work.
3. Fixes do not count against the ceiling of twelve, but they do count against the cap of two.
4. Three Implementers are at work and four may be, so the fix starts now and nobody is interrupted.
5. It goes ahead of 11 and 12 because members are losing visits today.
6. I keep job 07's date change, because 08 to 10 may already rely on it.
7. Eight minutes is the Implementer's estimate, and is within the limit of ten.
8. I have not seen the job files or the code, so the checks in steps 1 and 4 cover what I could not confirm.

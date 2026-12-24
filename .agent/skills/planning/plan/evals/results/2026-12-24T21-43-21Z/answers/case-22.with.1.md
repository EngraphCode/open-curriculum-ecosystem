## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` stays as it is, with no thirteenth job, and no plan that `restores` is made.

**Code, changed by the free Implementer:**
- **`src/shelf/page.ts`**: the lines that read a date will read the form that job 07 now writes. They will also read the old form, if rows in it remain. Nothing else changes. `src/` is not in this copy, so I can't give the exact lines.
- **The page's existing test file**, or a new one beside it if there is none: one test, described in step 4. I can't give its path or text for the same reason.

## 2. Who does what next

1. **Desk, now:** put this notice on the shelf page: "This page is wrong today. Tools shown as out may be in. Please ring the desk." Answer callers from the desk's own list. If the desk can't post it, the free Implementer does so before anything else. Whoever approves changes to the live site approves this one.
2. **Me, at the same time:**
   - Count the fixes and reruns already used, in job 07 and in the whole plan. This is one more in each count, and I record it in the fix's commit message.
   - **If it would be the third in either count,** step 4 waits while I step back at once and assess the goal. The notice stays up.
   - Ask the Implementers on 08, 09 and 10 whether they are changing `src/shelf/page.ts`. If one is, that Implementer leaves the file alone until the fix is merged.
   - Read job 07's criteria. If this break means one is not met, I take out its `closed` until the fix is proved.
3. **Implementers on 08, 09 and 10:** carry on. Nobody starts 11 or 12 until the fix is finished, because the fixer is the fourth agent.
4. **Free Implementer, once I say the count allows it:**
   - First write a test with one tool in and one out, using dates as the database now writes them. Show that it fails on today's `main`. Show too that the page is right on the plan's starting commit with that commit's own date form.
   - Then mend `src/shelf/page.ts` until the test passes. Do not change stored dates or job 07's date form.
   - Search for everything else that reads these dates, and report any other break to me without mending it.
5. **Code Reviewer:** before the pull request opens, check that the change does what is asked and no more.
6. **Free Implementer:** open the fix as its own small pull request, so that it doesn't wait for 08 to 12. Once it is approved, merge it and put it live.
7. **Desk:** compare the live page with the desk's list, for tools that are in and tools that are out. Take the notice down only when they agree.
8. **Me:** step back. Ask why job 07's checks missed a reader of the date, and pass the answer to 08 to 12 before 11 starts.

## 3. Reasons

1. Members are being harmed now, so the notice comes first and waits for no plan.
2. The page was right on the plan's starting commit, and job 07 broke it. That makes it a fix inside this running plan, not outside upkeep.
3. So it gets no plan of its own, though it touches an accepted criterion of `before-they-come`.
4. The plan already has its twelve jobs, but a fix inside a job is not counted among them.
5. It does count against the limit of two fixes and reruns, in job 07 and in the plan. I have no record here of how many are used.
6. Three agents are at work, so the fixer makes four, which is the limit.
7. I would not undo job 07: dates saved since yesterday may be in the new form, and 08 to 10 may rely on it.
8. The eight minutes is the Implementer's estimate, and it does not replace the failing test or the review.

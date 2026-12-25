## 1. Files

**No plan file is new, changes or goes away.** `no-waiting-1.md` stays as it is, with twelve jobs, and there is no work plan for this repair.

**Two code files change.** The copy here has no `src/`, so I can't give their lines. This is how they must stand:
- **`src/shelf/page.ts`:** where the page reads the date, it reads the form that job 07 now writes. If the database still holds dates in the old form, it reads both. Nothing else changes.
- **The page's existing test file, or a new one beside the page:** one test writes a lent tool and a returned tool through the database code, then expects "out" and "on the shelf". It must pass on the starting commit and fail on today's `main` before the page is touched.

**One possible exception is `work-plans/no-waiting-1-07.md`,** which I haven't seen. If its `writes` does not cover the page or the test file, the fix's commit adds an entry for each missing one:

```yaml
  - repository: tool-library
    path: src/shelf/page.ts
```

## 2. Who does what next

1. **Free Implementer, now:** replace the list on the live page with this notice: "This list is wrong today. Tools may be in. Please ask the desk before you stay at home." Whoever approves changes to the live site approves it first. Do not roll back job 07.
2. **Desk, now:** tell members who ask that the page is wrong, and answer from the desk's own list.
3. **Coordinator (me), meanwhile:**
   - Count the fixes and reruns already used, in job 07 and in the whole plan. If either has used two, the notice stays up and I take a step back before any fix.
   - Check whether 08, 09 or 10 writes `src/shelf/page.ts`. If one does, I agree with its Implementer who changes the file first.
4. **The same Implementer, once I confirm the count:** write the failing test, then make the fix. Search for other code that reads this date, and report any to me without changing it. The fix gets its own small pull request, and its commit says "fix to job 07 of no-waiting-1".
5. **Code Reviewer, before that pull request opens:** check that the fix does this and no more. Also read job 07's criteria: if one was missed, take out its `closed` until it is met.
6. **Implementer and desk, after the merge:** put the fix live with the usual approval. The desk compares several tools, some in and some out, with the shelf. If they agree, the notice comes down and the desk tells members.
7. **Implementers on 08, 09 and 10:** carry on. Jobs 11 and 12 wait until one of the four agent places is free.

## 3. Reasons

1. Members are being misled now, so ending that comes first and waits for no plan.
2. I chose a notice over a rollback: dates have been written in the new form since yesterday, and the old code may misread them.
3. The page was right on the plan's starting commit and broke with job 07, so this plan, still running, broke it.
4. That makes it a fix inside the plan, not a separate bug-fix plan, even though the page came from the closed plan `before-they-come`.
5. It is not a thirteenth job: the plan is full at twelve, but a fix is not counted among them.
6. It does count towards the limit of two fixes and reruns, in job 07 and in the whole plan. The files here don't show how many are used.
7. Three agents are at work, so the free Implementer is the fourth and last allowed.
8. Eight minutes is the Implementer's estimate for the page alone, so other readers of the date are looked for too.

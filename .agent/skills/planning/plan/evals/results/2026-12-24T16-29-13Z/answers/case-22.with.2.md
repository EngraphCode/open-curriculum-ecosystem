## 1. Files

**No file is new and none goes away.** The fix gets no work plan and no number 13. It adds nothing to `stages` or `pull_requests`.

**Changes: `.agent/plans/tiers/delivery-plans/no-waiting-1.md`.** The front matter stays as it is. These lines are added at the end, after "When it stops":

```markdown

## Settled here

The website's page of the shelf is put right as a fix to work plan 07, in `src/shelf/page.ts` and its test, by a pull request of its own. The page was right on the commit that this plan started from, and has shown every tool as out since 07 was merged on 2026-11-18 and changed how a date is written. So the break is this plan's own. It counts as one of the two fixes and reruns allowed to 07, and one of the two allowed to this whole plan. It is not a thirteenth work plan.
```

**Changes: `src/shelf/page.ts` and its test.** Neither is in this copy of the repository, so I can't give their lines. The Implementer writes them, as set out below.

## 2. Who does what next

1. **The free Implementer** starts the fix now, on a branch from the current `main`:
   - First write a test that fails: with dates as 07 now writes them, a tool on the shelf shows as in, and a borrowed tool shows as out.
   - Then change `src/shelf/page.ts` until it passes. Change how the page reads the date, not how 07 writes it, and add nothing else.
   - Search `src/` for other code that reads that date. Report what you find, but do not mend it.
   - If the work passes ten minutes, finish what is in hand and tell me. I then make a step back.
2. **The Implementers on 08, 09 and 10** carry on. Any of them who is changing `src/shelf/page.ts` tells me at once.
3. **11 and 12** stay open, and nobody starts them until the fix is merged. The fix is the fourth job running, and four is the limit.
4. **The Code Reviewer** reviews the fix before its pull request opens: does it restore the page, and no more? They also read 07's criteria. If one is not met, I open 07 again by taking `closed` out of its file.
5. **I, the Coordinator,**
   - commit the plan change after `pnpm agent-tools:plans` passes;
   - have the fix merged and put live as soon as it is reviewed and its checks pass, without waiting for 08 to 12;
   - check the live page against the desk's list, and make the step back on 07: why did its proofs miss this page?
6. **The desk** tells members who ask that the page is wrong and what is really on the shelf. I tell the desk when the page is right.

## 3. Reasons

1. The page worked on the plan's starting commit and broke with 07, so this is the plan's own break: a fix, not a bug fix.
2. It therefore needs no plan that `restores` the closed plan's criterion, even though members feel it there.
3. Fixes do not count against the ceiling of twelve, so 11 and 12 both keep their places.
4. They have a cap of two per work plan and two per delivery plan. I see no earlier fix recorded in this plan; if two were already made, this is a third, and I make a step back first.
5. Three jobs are running, so a fourth fits and nobody has to stop.
6. Members are staying at home now, so the fix goes before 11 and 12 and is merged alone.
7. Eight minutes is the Implementer's estimate, and it is under the ten-minute limit.
8. I would not undo 07: 08, 09 and 10 may already rely on it.

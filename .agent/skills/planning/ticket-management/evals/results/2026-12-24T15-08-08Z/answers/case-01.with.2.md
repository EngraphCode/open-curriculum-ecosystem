This checkout is the Engraph fork (`origin` is `EngraphCode`), and **the fork doesn't use tickets**. A deferred review finding goes in the plan that owns the work, as a dated row, and the thread reply names that row. The owner here is the shared date formatter's plan, which already covers the lesson page and has a row from the search filters review.

## 1. Add the row to the plan

**Where:** `plans/one-date-formatter.plan.md`, under `## Review dispositions`, as a new last row of the table.

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats dates in the server's time zone (UTC), because `formatPublished` in `apps/hub/src/lessons/format-published.ts` passes no `timeZone`; the calendar uses `Europe/London`. A lesson published at 23:30 UTC on 14 June shows as 14 June, when it is already 15 June in London | The lesson page slice moves it to `Europe/London`, with a test for that case. The dates this corrects are an exception to "the same before and after the move" |
```

**In the same file,** replace the `last_updated` line at the top with:

```yaml
last_updated: 2026-12-15
```

## 2. Commit and push it with the calendar fix

**Where:** branch `feat/hub-term-calendar`. The fix for comment 1 is still uncommitted there, so one push can carry both. Commit the fix as you normally would, then commit the plan file separately with this message:

```text
docs(plans): record the lesson page time zone finding
```

Then push the branch.

## 3. Reply to comment 2, then resolve the thread

**Where:** the comment 2 thread, on `apps/hub/src/calendar/term-calendar.tsx`, line 12. Post this after the push, so that the row it names is there to be read.

```markdown
Correct, and not cured in this pull request. I checked it by reading the code, not by running it: `formatPublished` calls `toLocaleDateString` with no `timeZone`, so the lesson page can show the previous day for a lesson published late on a summer evening.

This pull request changes the calendar only. The lesson page gets its fix when it moves to the shared date formatter, which has not been started. The finding is recorded in that work's plan, `one-date-formatter.plan.md`, under "Review dispositions", in the row dated 2026-12-15.

Closing this thread; the plan row carries the work from here.
```

Then select **Resolve conversation**.

## Check before you paste

The last sentence of the row is my addition. The plan's second acceptance criterion says each page's dates stay the same and its tests pass unchanged, but fixing this finding must change some lesson page dates. Without the exception, whoever picks it up could keep the fault in order to meet the criterion. If you don't want that exception, delete the sentence and settle the conflict in the criterion itself.

The finding goes in as a row in the date formatter's plan, not as a ticket. Your `origin` is the Engraph fork, where no tickets are raised, and `one-date-formatter.plan.md` already has a table for deferred review findings. I haven't changed, pushed or posted anything.

**1. Add the row to the plan**

In `one-date-formatter.plan.md`, on your `feat/hub-term-calendar` branch, paste this as the last row of the table under `## Review dispositions`:

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats its dates in the server's time zone, UTC, and the calendar in `Europe/London`: `formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`. A lesson published at 23:30 UTC on 14 June shows as 14 June, when it is already 15 June in London. Confirmed by reading the file, not by running it | The lesson page slice moves the page to `Europe/London` dates, with a test for a summer publication late in the evening. This changes some dates on purpose, so that slice needs an exception to the second acceptance criterion |
```

In the block at the top of the same file, replace the `last_updated` line with:

```yaml
last_updated: 2026-12-15
```

**2. Commit and push it with the calendar fix**

Your fix for comment 1 is still uncommitted, so one push can carry both. Run this from the root of the repository:

```sh
git add apps/hub/src/calendar/term-calendar.tsx apps/hub/src/calendar/term-calendar.unit.test.tsx
git commit -m "fix(hub): tie the week number to its days for screen readers"
git add '*one-date-formatter.plan.md'
git commit -m "docs(plans): record the lesson page time zone finding"
git push
```

**3. Reply on comment 2, after the push**

Paste this in the thread on `term-calendar.tsx`, line 12, then resolve the thread:

```markdown
Correct, and confirmed by reading the file, not by running it: `formatPublished` sets no `timeZone`, so the lesson page can show the previous day for a lesson published late on a summer evening.

It is not fixed in this pull request, which changes only the calendar. The fix belongs with the move of the lesson page onto the shared date formatter. It is recorded in `one-date-formatter.plan.md`, under "Review dispositions", in the row dated 2026-12-15 for comment 2 of this review.

Closing this thread; the plan carries the work from here.
```

The push also delivers the fix you promised on comment 1, so you can close that thread once it is up.

**One decision for you, which need not hold up these steps:** the plan's second acceptance criterion says each page's dates stay the same and its tests pass unchanged. Fixing this finding will change some lesson page dates. The row flags the conflict, but I left the criterion alone. I recommend adding this to the end of it before that work starts:

```markdown
 The one exception is the lesson page, whose dates move from UTC to `Europe/London`.
```

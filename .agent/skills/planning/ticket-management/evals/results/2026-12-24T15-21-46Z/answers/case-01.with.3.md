There should be no ticket for this one: your `origin` is the Engraph fork, which never uses them. The finding goes instead as a dated row in the plan for the shared date formatter, which already covers the lesson page. The reply then names that row.

I haven't changed or posted anything.

**1. Add the row to the plan**

In `plans/one-date-formatter.plan.md`, under `## Review dispositions`, paste this below the 2026-12-08 row:

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats its dates in the server's time zone (UTC), because `formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`; the calendar uses `Europe/London`. In summer a lesson published at 23:30 UTC on 14 June is shown as 14 June, when it is already 15 June in London. Found by reading the code, not by running it | The lesson page slice moves the page to `Europe/London`, with a test for a late-evening summer date. This changes some dates on purpose, so that slice also settles the exception to "the same before and after the move" |
```

In the header of the same file, replace the `last_updated` line:

```yaml
last_updated: 2026-12-15
```

**2. Commit and push it with the comment 1 fix**

That fix is still uncommitted, so one push can carry both. Run this in your checkout, on `feat/hub-term-calendar`:

```sh
git add apps/hub/src/calendar/term-calendar.tsx apps/hub/src/calendar/term-calendar.unit.test.tsx
git commit -m "fix(hub): give the calendar week heading a scope"
git add -u
git status
git commit -m "docs(plans): record the lesson page time zone finding"
git push origin feat/hub-term-calendar
```

At `git status`, the plan should be the only file staged.

**3. Reply on comment 2**

After the push, paste this in the thread on `apps/hub/src/calendar/term-calendar.tsx`, line 12:

```markdown
Correct, and confirmed by reading the code, not by running it: `formatPublished` sets no `timeZone`, so the lesson page can show the previous day for a lesson published late on a summer evening.

It is not fixed here. This pull request changes only the calendar, and the lesson page is due to move to the shared date formatter, which has not been started. The finding is recorded in the plan "One date formatter for every page of the hub" (`one-date-formatter.plan.md`), under "Review dispositions", in the row dated 2026-12-15 for comment 2 of this review. The lesson page slice of that plan carries the fix.

Closing this thread on that basis.
```

**4. Resolve the comment 2 thread**

You can resolve comment 1's thread too, since its fix is now pushed.

**For whoever picks up the formatter:** the plan says each page's dates must be the same before and after the move, with tests unchanged. Fixing this finding breaks that for late-evening summer dates on the lesson page. The row flags the conflict, and I left the criterion itself for you to decide.

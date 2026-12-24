This goes in the date formatter's plan, not a ticket. Your `origin` is the Engraph fork, and the team's ticket rule says no tickets are raised there. Deferred review findings go in the plan that owns the work, as a dated row, and the reply names that row. I haven't changed, pushed or posted anything.

**1. Add the row to the plan**

In `plans/one-date-formatter.plan.md`, paste this as the last row of the table under `## Review dispositions`:

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats dates in the server's time zone (UTC), and the calendar uses `Europe/London`: `formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`. A lesson published at 23:30 UTC on 14 June shows as 14 June, when it is already 15 June in London. Confirmed by reading the code, not by running it | The lesson page slice moves it to the shared `formatDate`, in `Europe/London`, with a test for that late-evening summer case. Some dates will change, so that slice needs an exception to the "same before and after" criterion |
```

In the block at the top of the same file, replace the `last_updated` line with:

```yaml
last_updated: 2026-12-15
```

**2. Commit it on `feat/hub-term-calendar`**

Your fix for comment 1 is still uncommitted, so commit the plan separately and send both in one push. Commit message for the plan:

```text
docs(hub): record the lesson page time zone finding in the date formatter plan
```

**3. Push the branch**

Push before you reply, so that the row is there when someone follows the reply to it.

**4. Reply on comment 2's thread**

This is the thread on `apps/hub/src/calendar/term-calendar.tsx`, line 12:

```markdown
Correct, and confirmed by reading the code: `formatPublished` calls `toLocaleDateString` with no `timeZone`, so the lesson page can show a different day from the calendar.

It is not fixed in this pull request, which changes only the calendar. The fix belongs with the shared date formatter, which has not been started. It is recorded in that plan, `one-date-formatter.plan.md`, under "Review dispositions", in the row dated 2026-12-15. The lesson page will be fixed when it moves to the shared formatter.

Closing this thread; the plan now carries the finding.
```

**5. Resolve the thread**

Posting the reply doesn't close it, so select **Resolve conversation**.

**One decision for you, which doesn't hold up these steps:** the plan's second acceptance criterion says each page's dates stay the same and its tests pass unchanged. Taken literally, that would preserve this fault. The row flags it, but I left the criterion alone. I recommend adding this to the end of it before the lesson page work starts:

```markdown
 The exception is the lesson page, whose dates move from UTC to `Europe/London`.
```

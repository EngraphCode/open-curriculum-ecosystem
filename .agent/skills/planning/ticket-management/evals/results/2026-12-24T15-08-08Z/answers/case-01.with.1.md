**Don't raise a ticket for this one.** Your `origin` is the EngraphCode fork, and work on the fork never uses Linear. A deferred review finding goes in the plan that owns the work, here the shared date formatter's. Its "Review dispositions" table already holds one like it. I haven't changed or posted anything.

## Steps, in order

**1. Add the row to the plan.** In `plans/one-date-formatter.plan.md`, on the `feat/hub-term-calendar` branch, paste this as the last row of the "Review dispositions" table:

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats its dates in the server's time zone, UTC, and the calendar in `Europe/London`. `formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`, so a lesson published at 23:30 UTC on 14 June is shown as 14 June when it is already 15 June in London | The lesson page slice moves it to the shared `formatDate` in `Europe/London`, with a test for this example. Some dates change on purpose, so the "same before and after" criterion needs an exception for this before the slice starts |
```

**2. Update the date at the top of the same file.** Replace the `last_updated` line with:

```yaml
last_updated: 2026-12-15
```

**3. Commit the plan change.** Use this message:

```text
docs(plans): record the lesson page time zone finding for the shared date formatter
```

**4. Push the branch.** Your fix for comment 1 is still uncommitted, so commit that too and send both in the same push.

**5. Reply on comment 2's thread.** Do this after the push, so that the row is there when someone looks for it. The comment is on `apps/hub/src/calendar/term-calendar.tsx`, line 12:

```markdown
Correct, and not fixed in this pull request, which changes the calendar only. The lesson page will get its fix when it moves to the shared date formatter, which has not been started.

The finding is recorded in the plan "One date formatter for every page of the hub" (`one-date-formatter`), under "Review dispositions", in the row dated 2026-12-15. It includes your 14 June example as a test to write. Closing this thread on that basis.
```

**6. Resolve the thread.**

## One decision for later

The formatter plan says that each page's dates stay the same and its tests pass unchanged. Fixing this finding will change some lesson dates, so the two conflict. The row flags that, but I left the criterion itself for you or the plan's owner to change. It doesn't hold up this pull request.

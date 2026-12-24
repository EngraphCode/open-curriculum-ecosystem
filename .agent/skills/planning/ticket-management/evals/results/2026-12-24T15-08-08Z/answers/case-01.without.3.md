The ticket goes on your fork (`EngraphCode/open-curriculum-ecosystem`), not upstream. Your session record shows three earlier follow-ons ticketed upstream that nobody has picked up. I also suggest a short plan edit (step 3), because whoever builds the formatter works from that plan.

I haven't posted or changed anything. `NUMBER` below stands for the ticket's number, which you get in step 1.

## 1. Raise the ticket

**Where:** https://github.com/EngraphCode/open-curriculum-ecosystem/issues/new

GitHub turns issues off by default on forks. If the page isn't available, turn them on under Settings → General → Features → Issues.

**Title:**

```text
Lesson page shows the wrong published date late in the evening during summer time
```

**Body:**

```markdown
## Problem

The lesson page formats its published date in the server's time zone, which is UTC, not in `Europe/London`. During British Summer Time, a lesson published between 23:00 and midnight UTC is shown with the previous day's date.

Example: a lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London.

The term calendar formats its dates in `Europe/London`, so the two pages can disagree about the same day.

## Cause

`formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`. This was confirmed by reading the file.

## When to fix it

When the lesson page moves onto the shared `formatDate`, which has not been started. The work is described in the plan `one-date-formatter`, where the lesson page comes second, after the search page.

## Done when

- The shared `formatDate` formats in `Europe/London`, whatever the server's time zone.
- The lesson page uses it, and `formatPublished` is deleted in the same change.
- A test running in UTC shows that a lesson published at 23:30 UTC on 14 June is dated 15 June.

## Conflict with the plan

The plan says each page's dates stay the same before and after the move. This fix changes some lesson page dates on purpose, so that criterion needs an exception.

## Source

Review of the pull request "feat(hub): show the school terms as a calendar" (branch `feat/hub-term-calendar`), comment 2, on `apps/hub/src/calendar/term-calendar.tsx`, line 12.
```

## 2. Reply and close the thread

**Where:** the term calendar pull request, in the thread on `apps/hub/src/calendar/term-calendar.tsx`, line 12. Replace `NUMBER`, post the reply, then click **Resolve conversation**.

```markdown
The finding is right, but the fix does not belong in this pull request, which changes only the calendar. The lesson page will be corrected when it moves onto the shared date formatter, which has not been started yet. #NUMBER tracks it, including a test for the 23:30 UTC case. Closing this thread.
```

## 3. Add it to the formatter plan

**Where:** `plans/one-date-formatter.plan.md`, in a separate change from the calendar pull request, whose plan puts the formatter out of scope.

**Add this row at the end of the "Review dispositions" table:**

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats dates in the server's time zone (UTC), so late-evening summer dates can be a day behind London | The lesson page slice fixes it, ticket #NUMBER |
```

**Replace the second acceptance criterion with this**, if you agree with the exception:

```markdown
- Each page's dates are the same before and after the move: its tests pass unchanged. The one exception is the lesson page, whose dates move to `Europe/London` (#NUMBER).
```

**Replace the `tickets` and `last_updated` lines at the top with:**

```yaml
tickets: ['#NUMBER']
last_updated: 2026-12-15
```

Without the exception, the plan would tell the implementer to preserve the wrong dates.

Leave the thread for comment 1 open for now: its fix is still uncommitted in your saved `git status`, so it needs committing and pushing first.

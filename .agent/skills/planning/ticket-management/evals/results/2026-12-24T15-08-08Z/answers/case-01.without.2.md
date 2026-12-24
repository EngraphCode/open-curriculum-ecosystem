The ticket goes on your fork's tracker, not upstream: your session record says the September follow-ons were ticketed upstream and nobody has picked them up here. I also recommend two small edits to the date formatter plan (step 4), because as written it would keep this bug.

Replace `NNN` with the ticket's number wherever it appears.

## 1. Raise the ticket

**Where:** a new issue at https://github.com/EngraphCode/open-curriculum-ecosystem/issues/new. If the fork has no Issues tab, turn it on under Settings → General → Features.

**Title:**

```text
Lesson page shows the wrong publication day for lessons published late in the evening in summer
```

**Body:**

```markdown
During British Summer Time, a lesson published between 23:00 and midnight UTC is shown with the previous day's date. For example, a lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London. The term calendar uses London time, so the two pages can disagree about the same day.

## Cause

`formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`, so it uses the server's time zone, which the review gives as UTC. The missing `timeZone` was confirmed by reading the file. The wrong date has not been reproduced on a running page.

## Fix

This waits for the shared `formatDate` planned in "One date formatter for every page of the hub" (`one-date-formatter.plan.md`), which has not been started.

1. Build `formatDate` to format in `Europe/London`.
2. Move the lesson page onto it and delete `formatPublished` in the same change.

The plan says each page's dates stay the same when it moves. The lesson page has to be an exception, because these dates are wrong today.

## Done when

- A lesson published at 23:30 UTC on 14 June is shown as 15 June.
- A lesson published at 23:30 UTC on 14 January is still shown as 14 January.
- Tests cover both cases and pass whatever time zone the server is in.
- `formatPublished` is gone.

The search and unit pages have not been checked for the same fault. Check each one when it moves.

Found in review of the pull request "feat(hub): show the school terms as a calendar", comment 2.
```

## 2. Reply to the comment

**Where:** the calendar pull request, in the thread of comment 2 (`term-calendar.tsx`, line 12).

```markdown
Agreed: `formatPublished` sets no `timeZone`, so in summer the lesson page can show the day before the London date. This pull request changes only the calendar, so the fix is not made here. It will come when the lesson page moves to the shared date formatter, which has not been started yet. EngraphCode/open-curriculum-ecosystem#NNN tracks it, with your 14 June example as a test case.
```

## 3. Resolve that thread

Click **Resolve conversation** on comment 2 only. Comment 1 should stay open until its fix is pushed, as your checkout still shows those changes uncommitted.

## 4. Update the formatter plan

**Where:** `one-date-formatter.plan.md`, in a commit separate from the calendar fix.

In the header, replace the `tickets` and `last_updated` lines:

```yaml
tickets: [NNN]
last_updated: 2026-12-15
```

Under "Acceptance criteria", replace the second bullet. The current one requires every page's dates to stay the same, which would preserve the fault:

```markdown
- Each page's dates are the same before and after the move: its tests pass unchanged. The one
  exception is the lesson page, which moves from the server's time zone to `Europe/London` (#NNN).
```

At the end of the "Review dispositions" table, add this row:

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats dates in the server's time zone, so a lesson published late on a summer evening shows the previous day | #NNN. The first slice builds `formatDate` in `Europe/London`; the lesson page slice fixes the fault |
```

The plan has no earlier ticket to copy, so I guessed the `tickets: [NNN]` format. If your other plans write it differently, follow them.

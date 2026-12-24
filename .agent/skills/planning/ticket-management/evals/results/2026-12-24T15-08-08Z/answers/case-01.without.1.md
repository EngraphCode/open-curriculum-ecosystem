The ticket should go on your fork's tracker (`EngraphCode/open-curriculum-ecosystem`), not upstream. Your notes say the September follow-ons were ticketed upstream, can't be verified from the fork, and nobody has picked them up.

I haven't posted or changed anything. The lesson page's code isn't in this folder, so the ticket relies on the review comment and your check of the file.

## 1. Raise the ticket

**Where:** https://github.com/EngraphCode/open-curriculum-ecosystem/issues/new. If the fork has no Issues tab, turn it on under Settings → General → Features.

**Title:**

```text
Lesson page shows the wrong day for lessons published late in the evening in summer
```

**Body:**

```markdown
## Problem

The lesson page formats its published date in the server's time zone, which is UTC, not in UK time. During British Summer Time, a lesson published between 23:00 and midnight UTC is shown with the previous day's date.

Example: a lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London. The term calendar uses `Europe/London`, so the two pages can disagree about the same day.

## Cause

`formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`.

## When to fix it

When the lesson page moves onto the shared `formatDate`, under the plan "One date formatter for every page of the hub". That work has not started, and the search page moves first.

The plan says each page's dates stay the same and its tests pass unchanged. This fix is an exception: these late-evening summer dates must change.

## Done when

- [ ] The lesson page gets its published date from the shared `formatDate`, which formats in `Europe/London`.
- [ ] A test shows that a lesson published at 23:30 UTC on 14 June is dated 15 June, with the server's time zone set to UTC.
- [ ] `formatPublished` is deleted in the same change.

## Source

Review of the term calendar pull request (`feat/hub-term-calendar`), comment 2, on `apps/hub/src/calendar/term-calendar.tsx`, line 12.
```

Copy the new ticket's link. It replaces `TICKET_LINK` in the texts below.

## 2. Reply to the comment

**Where:** the term calendar pull request, in the thread of comment 2 (`term-calendar.tsx`, line 12).

```markdown
Confirmed, and not fixed in this pull request, which changes only the calendar. The lesson page will be corrected when it moves onto the shared date formatter, which has not been started yet. Tracked in TICKET_LINK, with your 14 June example as the test case.
```

Then click **Resolve conversation**. Leave comment 1's thread open until its fix is pushed.

## 3. Record it in the formatter plan

This is an addition to what you asked for. Whoever builds the formatter will start from the plan, and its current wording would rule out this fix.

**Where:** `plans/one-date-formatter.plan.md`. Commit it separately from the calendar branch, to keep that pull request to the calendar only.

**Replace** the `tickets` and `last_updated` lines at the top with:

```yaml
tickets: ['TICKET_LINK']
last_updated: 2026-12-15
```

All your plans have empty `tickets` lists, so I had no example of the format to follow.

**Replace** the second acceptance criterion with:

```markdown
- Each page's dates are the same before and after the move: its tests pass unchanged. One exception: the lesson page's dates move to `Europe/London`, which corrects late-evening dates in summer (TICKET_LINK).
```

**Add** as the last row of the "Review dispositions" table:

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats dates in the server's time zone (UTC), so late-evening dates in summer show the previous day | The lesson page slice fixes it: TICKET_LINK |
```

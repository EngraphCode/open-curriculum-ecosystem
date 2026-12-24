I've drafted the ticket, a row for the plan and the reply. Nothing has been created, posted or pushed. No ticket on the board export of 14 December covers the lesson page (MCP-9105 is the search page only), so this needs a new one.

There are two values to fill in: `<THREAD LINK>` is the link to comment 2, and `MCP-NNNN` is the number Linear gives the new ticket.

## 1. Create the ticket in Linear

Copy the link to comment 2 from the pull request, then set these fields:

- **Project:** Hub
- **State:** Backlog
- **Blocked by:** MCP-9104. Set this as a relation, not only in the text.
- **Milestone:** leave empty, unless you and the project owner agree one.

**Title:**

```text
Show lesson publication dates in London time
```

**Description:**

```markdown
The lesson page can show the wrong publication date in summer. It formats the date in the server's own time zone, which is UTC, while the term calendar uses Europe/London. The two pages can disagree about the same day.

**Example:** a lesson published at 23:30 UTC on 14 June is shown as 14 June. In London it is already 15 June.

**Cause:** `formatPublished`, in `apps/hub/src/lessons/format-published.ts`, calls `toLocaleDateString` with no `timeZone`. This was confirmed by reading the file, not by running it.

**What to do:** move the lesson page to the shared date formatter, so that it shows the London date. Cover the example above with a test.

**Why it waits:** the shared date formatter is still being built, in MCP-9104. When it is ready, check that it formats in Europe/London before starting.

**Where it came from:** a review bot's comment on the term calendar pull request (MCP-9098), which changes only the calendar: <THREAD LINK>
```

## 2. Add a row to the plan

In `plans/term-calendar.plan.md`, paste this as the last row of the table under `## Review dispositions`:

```markdown
| 2026-12-15 | Pull request review, comment 2 | The lesson page formats its publication date in the server's time zone, UTC, so it can differ from the London date in summer | Not cured in this pull request. Ticket MCP-NNNN, blocked by MCP-9104 |
```

In the header of the same file, change the `last_updated` line to:

```yaml
last_updated: 2026-12-15
```

## 3. Push the row with the calendar fix

Your fix for comment 1 is still uncommitted on `feat/hub-term-calendar`. Commit the plan change with it, so that one push carries both. The row has to go in before the merge, because the plan is archived then.

## 4. Reply to comment 2, then resolve the thread

Post this in the thread on `apps/hub/src/calendar/term-calendar.tsx`, line 12, after the push:

```markdown
This is correct, confirmed by reading the code, not by running it: `formatPublished` sets no `timeZone`, so in summer the lesson page can show the day before the London date.

It is not fixed in this pull request, which changes only the calendar. The lesson page should move to the shared date formatter, which is still being built in MCP-9104.

MCP-NNNN now holds this work and is blocked by MCP-9104. It is also recorded in the term calendar plan, under "Review dispositions". Closing this thread.
```

Then select **Resolve conversation**.

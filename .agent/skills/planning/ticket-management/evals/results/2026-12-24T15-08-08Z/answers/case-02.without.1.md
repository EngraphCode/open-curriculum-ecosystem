I've written three texts: the ticket, the thread reply and a row for the plan. The board export has no ticket for the lesson page (MCP-9105 covers only the search page), so this needs a new one. Create it first, because the other two texts need its number in place of `MCP-NNNN`.

## 1. Raise the ticket on the board

Set the fields to match MCP-9105:

- **Project:** Hub
- **State:** Backlog
- **Blocked by:** MCP-9104

**Title**

```text
Move the lesson page to the shared date formatter
```

**Description**

```markdown
The lesson page can show a lesson's published date one day early during British Summer Time.

`formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`, so it uses the server's time zone, which is UTC. The term calendar formats its dates in `Europe/London`, so the two pages can disagree about the same day.

Example: a lesson published at 23:30 UTC on 14 June is shown as 14 June, but in London it is already 15 June.

This was found in review of the term calendar pull request (MCP-9098) and confirmed by reading the code. It has not been reproduced on a running page.

## What to do

Once MCP-9104 has delivered the shared date formatter, use it for the published date on the lesson page.

## Done when

- The lesson page formats its published date with the shared formatter, in `Europe/London`.
- A unit test shows that a lesson published at 23:30 UTC on 14 June is dated 15 June, and the test passes when the server's time zone is UTC.

## Out of scope

The search page, which is MCP-9105.
```

## 2. Reply in the thread

Post this on the pull request, under comment 2 (`apps/hub/src/calendar/term-calendar.tsx`, line 12):

```markdown
This is right, but it won't be fixed in this pull request, which changes only the calendar. The lesson page will move to the shared date formatter, with its dates in `Europe/London`, in MCP-NNNN. That ticket is blocked by MCP-9104, which is building the formatter.
```

## 3. Resolve the comment 2 thread

Leave the comment 1 thread open, as its fix has not been pushed yet.

## 4. Record it in the plan, before the merge

The plan is archived when the pull request merges. In `plans/term-calendar.plan.md`, add this as the last row of the "Review dispositions" table:

```markdown
| 2026-12-15 | Pull request review, comment 2 | The lesson page formats its published date in UTC, not `Europe/London` | Deferred to MCP-NNNN, blocked by MCP-9104 |
```

In the header of the same file, replace the `last_updated` line with:

```yaml
last_updated: 2026-12-15
```

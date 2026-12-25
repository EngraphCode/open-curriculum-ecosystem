Nothing has been created or posted. The order matters because the reply and the plan row both need the new ticket's number. Replace `MCP-NNNN` with it in steps 2 and 3.

The board export of 14 December has no ticket for this. MCP-9105 is the same kind of move, but only for the search page.

## 1. Create the ticket on the board

| Field | Value |
| --- | --- |
| Project | Hub |
| State | Backlog |
| Blocked by | MCP-9104 |

**Title**

```text
Move the lesson page to the shared date formatter
```

**Description**

```markdown
The lesson page can show the wrong publication date during British Summer Time.

`formatPublished`, in `apps/hub/src/lessons/format-published.ts`, calls `toLocaleDateString` with no `timeZone`, so it uses the server's time zone, which is UTC. A lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London. The term calendar formats its dates in `Europe/London`, so the two pages can disagree about the same day.

This was found in review of the term calendar pull request (MCP-9098) and confirmed by reading the code. It was left out of that pull request because the lesson page is not part of that change.

## What to do

Once the shared date formatter (MCP-9104) is merged, use it for the publication date on the lesson page, in place of the page's own formatting.

## Done when

- The lesson page gets its publication date from the shared formatter, in `Europe/London`.
- A test shows that a lesson published at 23:30 UTC on 14 June is dated 15 June.
- A test shows that a lesson published at 23:30 UTC on 14 January is still dated 14 January.
- Both tests pass whatever time zone the server is in.

## Not included

Building the formatter (MCP-9104) and moving the search page to it (MCP-9105).
```

## 2. Reply to comment 2, then resolve its thread

Post this on the pull request, in the thread on `apps/hub/src/calendar/term-calendar.tsx`, line 12:

```markdown
You're right: `formatPublished` sets no `timeZone`, so in summer the lesson page can show the day before the London date. I'm not changing it in this pull request, which covers only the calendar. The fix is to move the lesson page to the shared date formatter, which is still being built in MCP-9104. MCP-NNNN tracks that move and is blocked by MCP-9104. Resolving this thread on that basis.
```

## 3. Record the decision in the plan

In `plans/term-calendar.plan.md`, add this as the last row of the "Review dispositions" table:

```markdown
| 2026-12-15 | Pull request review, comment 2 | The lesson page formats its dates in the server's time zone, not `Europe/London` | Deferred to MCP-NNNN, blocked by MCP-9104 |
```

In the same file, change `last_updated` to:

```yaml
last_updated: 2026-12-15
```

Do this before the merge, because the plan is archived then.

**Comment 1 stays open for now:** its fix appears to be the uncommitted change in your checkout. Resolve that thread only once the fix is pushed.

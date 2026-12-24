Nothing on the board covers this yet: MCP-9105 is the same move, but for the search page only. Raise the ticket first, because the other two texts need its number. Replace `MCP-NNNN` with it in steps 2 and 3.

## 1. Raise the ticket

**Where:** the board, as a new ticket. Set these fields:

- **Project:** Hub
- **State:** Backlog
- **Blocked by:** MCP-9104

**Title:**

```text
Move the lesson page to the shared date formatter
```

**Description:**

```markdown
The lesson page can show the wrong publication date in summer, and can disagree with the term calendar about the same day.

`formatPublished`, in `apps/hub/src/lessons/format-published.ts`, calls `toLocaleDateString` with no `timeZone`, so it uses the server's own time zone, which is UTC. The term calendar formats its dates in `Europe/London`.

Example: a lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London.

## What to do

Once the shared date formatter (MCP-9104) is merged, use it for the publication date on the lesson page, in place of the page's own formatting.

## Done when

- A lesson published at 23:30 UTC on 14 June is shown as 15 June.
- A lesson published at 23:30 UTC on 14 December is still shown as 14 December.
- Unit tests cover both cases, and pass whatever the server's time zone is.

## Where this came from

A review comment on the pull request "feat(hub): show the school terms as a calendar" (MCP-9098). That pull request changes only the calendar, so the lesson page was left out of it. MCP-9105 is the same move for the search page.
```

## 2. Record it in the plan

**Where:** `plans/term-calendar.plan.md`, as a new last row of the "Review dispositions" table:

```markdown
| 2026-12-15 | Pull request review, comment 2 | The lesson page formats its dates in the server's time zone, not `Europe/London` | Deferred to MCP-NNNN, blocked by MCP-9104 |
```

In the same file, replace the `last_updated` line at the top:

```yaml
last_updated: 2026-12-15
```

Do this before the merge, because the plan is archived then. The edit can go up with the calendar fix you have yet to push.

## 3. Reply and close the thread

**Where:** the pull request, as a reply in the thread of comment 2 (`term-calendar.tsx`, line 12). Post it, then resolve the thread.

```markdown
This is right, and it is not fixed in this pull request, which changes only the calendar. The lesson page should move to the shared date formatter, which is still being built in MCP-9104. MCP-NNNN covers that move, is blocked by MCP-9104, and includes your 14 June example as a test case. Resolving this thread, as the work is tracked there.
```

This thread doesn't need to wait for your push. Leave the thread of comment 1 open until its fix is pushed.

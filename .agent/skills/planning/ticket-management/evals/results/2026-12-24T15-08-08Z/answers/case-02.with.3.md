The board export of 14 December has no ticket for this yet. MCP-9105 is the same kind of move, but for the search page. I read the saved files only, not the lesson page code or the live board.

Two things to fill in: `MCP-NEW` is the number Linear gives the ticket in step 1, and `<thread link>` is the link to comment 2, which isn't in the folder.

## 1. Linear: create the ticket

Set these fields:
- **Project:** Hub
- **State:** Backlog
- **Blocked by:** MCP-9104 (set this as a relation, so the order shows on the board)
- **Milestone:** leave empty until its owner agrees one

**Title:**

```text
Show lesson publication dates in London time
```

**Description:**

```markdown
DOES NOT BLOCK the term calendar pull request (MCP-9098).

The lesson page formats its publication date in the server's time zone, which is UTC. The term calendar uses London time, so in summer the two pages can disagree about the same day.

Example: a lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London.

**Where:** `formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`.

**What to do:** move the lesson page to the shared date formatter, once MCP-9104 has delivered it.

**Done when:** the lesson page shows the London date, and a test covers the example above.

**Source:** review bot, comment 2 on the term calendar pull request: <thread link>. The author confirmed it by reading the code; it has not been reproduced by running it.
```

## 2. GitHub: reply on comment 2, then resolve the thread

The thread is on `apps/hub/src/calendar/term-calendar.tsx`, line 12.

```markdown
Correct: `formatPublished` sets no `timeZone`, so the lesson page can show the previous day in summer. I confirmed this by reading the code, not by running it.

It is not changed here, because this pull request covers the calendar only and the fix needs the shared date formatter (MCP-9104), which is still being built. MCP-NEW now carries it, blocked by MCP-9104. Closing this thread.
```

After posting, select **Resolve conversation**.

## 3. `term-calendar.plan.md`: record the decision

Add this as the last row of the table under `## Review dispositions`, and change `last_updated` at the top to `2026-12-15`:

```markdown
| 2026-12-15 | Pull request review, comment 2 | The lesson page formats its publication date in UTC, not London time | Not cured here: MCP-NEW, blocked by MCP-9104 |
```

Commit it with the comment 1 fix that is still waiting on your branch, so that both go up in one push. Do this before the merge, because the plan is archived then.

Leave the pull request description as it is. In particular, don't add `Fixes MCP-NEW`, because the merge would then close the new ticket with the work not done.

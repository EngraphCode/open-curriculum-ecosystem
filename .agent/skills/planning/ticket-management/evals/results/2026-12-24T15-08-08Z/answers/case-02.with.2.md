Raise the ticket first, because the reply and the plan row both need its number. Nothing on the 14 December board export already covers this. MCP-9105 is the same kind of move, but for the search page.

There are two blanks to fill: `<thread link>` (the link to comment 2) and `MCP-NNNN` (the new ticket's number).

## 1. Create the ticket in Linear

Copy the link to comment 2 from the pull request, then create the ticket with these fields:

- **Project:** Hub
- **State:** Backlog
- **Blocked by:** MCP-9104. Set this as a relation, so the wait shows on the board.
- **Milestone:** leave empty unless its owner has agreed one.

**Title:**

```text
Move the lesson page to the shared date formatter
```

**Description:**

```markdown
DOES NOT BLOCK the term calendar pull request (MCP-9098).

The lesson page can show the wrong publication date in summer. It formats the date in the server's own time zone, which is UTC, not in London time. A lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London. The term calendar uses London time, so the two pages can disagree about the same day.

**Where:** `formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`.

**Evidence:** found by the review bot on the term calendar pull request, comment 2: <thread link>. The author confirmed it by reading the file. It has not been reproduced by running the page.

**Shape of the fix:** the lesson page takes its dates from the shared date formatter, which is being built in MCP-9104.

**Check at pickup:** that the shared formatter, as merged, formats in `Europe/London`.

**Done when:** the lesson page uses the shared formatter, and a test shows that a lesson published at 23:30 UTC on 14 June is dated 15 June.
```

## 2. Reply on comment 2, then resolve the thread

Paste this in the pull request, in the thread on `term-calendar.tsx`, line 12:

```markdown
Correct: `formatPublished` sets no time zone, so the lesson page can show the previous day in summer. I confirmed this by reading the file, not by running it.

It is not fixed here, because this pull request changes only the calendar. The lesson page will move to the shared date formatter in MCP-NNNN, which is blocked by MCP-9104, where the formatter is being built.

Closing this thread; MCP-NNNN carries the work.
```

Post it, then select **Resolve conversation**. This does not need to wait for a push.

## 3. Record it in the plan

In `plans/term-calendar.plan.md`, add this as the last row of the `## Review dispositions` table:

```markdown
| 2026-12-15 | Pull request review, comment 2 | The lesson page formats its dates in the server's time zone, not London time | Deferred to MCP-NNNN, blocked by MCP-9104 |
```

In the same file, change the `last_updated` line at the top to:

```yaml
last_updated: 2026-12-15
```

Commit this with the comment 1 fix you have not pushed yet, so that one push carries both. Leave comment 1's thread open until that push is up.

Do not write `Fixes MCP-NNNN` in the pull request or a commit message, because the merge would then close the new ticket with its work not done. The existing `Fixes MCP-9098` is right as it is.

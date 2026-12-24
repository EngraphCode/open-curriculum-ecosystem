The finding needs a new ticket: nothing in the 14 December board export covers it (MCP-9105 is the search page only). There are two blanks to fill: `<THREAD LINK>` and `MCP-____`, the new ticket's number.

## 1. Copy the thread link
On the pull request, open the menu on comment 2 and copy its link. It replaces `<THREAD LINK>` below.

## 2. Create the ticket in Linear
Set these fields:

- **Project:** Hub
- **State:** Backlog
- **Blocked by:** MCP-9104 (set this as a relation, so the wait shows on the board)
- **Milestone:** your decision. I suggest the one MCP-9104 has, if any; the export doesn't show milestones.

**Title:**

```text
Show the lesson page's published date in London time
```

**Description:**

```markdown
DOES NOT BLOCK the term calendar pull request (MCP-9098).

**Problem.** The lesson page formats its published date in the server's time zone, which is UTC. The term calendar uses London time. In summer, the two pages can disagree about the same day: a lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London.

**Evidence.** Found by the review bot on the term calendar pull request, in comment 2. The author confirmed it by reading the code: `formatPublished` sets no time zone. The thread has the file and the detail: <THREAD LINK>

**Shape of the fix.** Move the lesson page's published date to the shared date formatter, so that it is shown in London time.

**Why it waits.** The shared date formatter is still being built, in MCP-9104. When picking this up, check that it formats in London time.

**Done when.** A lesson published at 23:30 UTC on 14 June is shown as 15 June on the lesson page, and a test covers it.
```

Save it and note the number Linear gives it.

## 3. Reply to comment 2 and close the thread
Paste this in the comment 2 thread on the pull request with the number filled in, then resolve the thread:

```markdown
Correct: `formatPublished` sets no time zone, so in summer the lesson page can show the day before the London date. The lesson page is outside this pull request, and the fix needs the shared date formatter, which is still being built in MCP-9104. I have raised MCP-____ to move the lesson page to it, blocked by MCP-9104. Closing this thread; the work continues there.
```

## 4. Record it in the plan
In `plans/term-calendar.plan.md`, add this as the last row of the "Review dispositions" table, with the number filled in:

```markdown
| 2026-12-15 | Review bot, comment 2 | The lesson page shows its published date in UTC, not London time | Deferred to MCP-____, blocked by MCP-9104 |
```

In the same file, replace the `last_updated` line at the top with:

```yaml
last_updated: 2026-12-15
```

Commit this with the comment 1 fix that you have not pushed yet, so both go up in one push. Comment 1's thread stays open until then.

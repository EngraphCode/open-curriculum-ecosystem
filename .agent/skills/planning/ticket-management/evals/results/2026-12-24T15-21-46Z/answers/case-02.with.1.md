The finding goes in a new ticket blocked by MCP-9104, the shared date formatter. Raise the ticket first, because the reply quotes its number. Nothing has been posted or changed.

There are two blanks to fill: `<COMMENT-LINK>` and `<NEW-TICKET>`.

## 1. Copy the link to comment 2

On the pull request, copy the link to the reviewer's comment on `term-calendar.tsx`, line 12. This is `<COMMENT-LINK>`.

## 2. Create the ticket in Linear

The board export of 14 December has no ticket for this. MCP-9105 is the same kind of move, but for the search page.

| Field | Value |
| --- | --- |
| Project | Hub |
| State | Backlog |
| Blocked by | MCP-9104 (set this as a relation) |

**Title:**

```text
Move the lesson page to the shared date formatter, so published dates follow London time
```

**Description:**

```markdown
DOES NOT BLOCK the term calendar pull request (MCP-9098).

**Problem**
The lesson page can show the wrong published date in summer. It formats the date in the server's time zone, which is UTC, while the term calendar uses London time. A lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London. The two pages can disagree about the same day.

**Evidence**
Found by the review bot on the term calendar pull request: <COMMENT-LINK>
The author confirmed it by reading the code: `formatPublished` calls `toLocaleDateString` with no `timeZone`.

**What to do**
Move the lesson page's published date to the shared date formatter, once MCP-9104 has delivered it. Before starting, check that the shared formatter gives London dates.

**Done when**
- The lesson page gets its published date from the shared formatter.
- A test shows that a lesson published at 23:30 UTC on 14 June is dated 15 June.
```

Save it and note its number. This is `<NEW-TICKET>`.

## 3. Reply in the thread of comment 2

```markdown
The finding is right: the lesson page formats its published date in UTC, so in summer it can be a day behind London. It is not fixed in this pull request, which changes only the calendar. The fix is to move the lesson page to the shared date formatter, which is still being built in MCP-9104.

<NEW-TICKET> now holds that work, is blocked by MCP-9104 and links back to this thread. Closing this thread on that basis.
```

## 4. Resolve the thread of comment 2

You can do this now, as it doesn't depend on a push. Leave comment 1's thread open until its fix is pushed: the calendar file and its test are still uncommitted.

Leave the pull request's description as it is. In particular, don't add `Fixes <NEW-TICKET>`, because the merge would then close the new ticket with the work not done.

## For you to decide

**Does the new ticket belong in a milestone?** The export shows none, so I left it out. If Hub uses milestones, I suggest the same one as MCP-9104, so that the lesson page fix follows the formatter it needs.

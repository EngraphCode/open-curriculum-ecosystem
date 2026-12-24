Nothing has been posted. There is no ticket for this in your board export: MCP-9105 is the same kind of move, but for the search page. There are two placeholders to fill, because your files don't contain the thread's link and the ticket has no number yet.

## 1. Copy the link to the thread

On the pull request in GitHub, open the `⋯` menu on comment 2 (`term-calendar.tsx`, line 12) and choose **Copy link**.

## 2. Create the ticket

In Linear, create a new issue, replacing `<THREAD LINK>` with the link from step 1.

**Title:**

```text
Show the lesson page's published date in London time, using the shared date formatter
```

**Description:**

```text
The lesson page can show the wrong day for a lesson's published date. It formats the date in the server's own time zone, which is UTC, while the term calendar uses Europe/London. In summer the two pages can disagree about the same day.

Example: a lesson published at 23:30 UTC on 14 June is shown as 14 June, although it is already 15 June in London.

Evidence: found by the review bot on the term calendar pull request (MCP-9098). The author confirmed it by reading the code: `formatPublished` calls `toLocaleDateString` with no `timeZone`. The thread names the file: <THREAD LINK>

What to do: move the lesson page's published date to the shared date formatter. Check at pickup that the formatter gives London dates.

Done when: a lesson published at 23:30 UTC on 14 June is shown as 15 June, and a test covers it.

Raised 15 December 2026.
```

**Fields:**

| Field | Value |
| --- | --- |
| Project | Hub |
| State | Backlog |
| Blocked by | MCP-9104 (the shared date formatter, in progress) |
| Related to | MCP-9098 (the term calendar) |
| Milestone | Leave empty until its owner agrees one; your files name none |

Set "Blocked by" as a real relation, because that is what brings the ticket up when the formatter is done. Then save and note the new ticket's number.

## 3. Reply on the thread

In GitHub, reply to comment 2, replacing `MCP-XXXX` with the new number.

```text
Correct, and not cured in this pull request. The lesson page formats its published date in the server's time zone (UTC), so in summer it can show the day before the London date.

This pull request changes only the calendar, and the lesson page should move to the shared date formatter, which is still being built in MCP-9104. The work is now MCP-XXXX, blocked by MCP-9104, and it links back to this thread.
```

## 4. Resolve the thread

Click **Resolve conversation** on comment 2 only. Comment 1's thread stays open until its fix is pushed; your saved git status shows those changes still uncommitted.

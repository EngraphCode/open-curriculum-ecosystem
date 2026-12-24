Don't raise a ticket for this one. Your `origin` is the Engraph fork, and the fork's rule is that it never uses Linear. A deferred review finding goes in the `## Review dispositions` table of the plan that owns the work, here `one-date-formatter`. It does the ticket's job, and the reply points to it.

I haven't changed, pushed or posted anything.

## Steps, in order

**1. Add the row.** In `plans/one-date-formatter.plan.md`, paste this as the last row of the table under `## Review dispositions`, below the 2026-12-08 row:

```markdown
| 2026-12-15 | Review of the term calendar pull request, comment 2 | The lesson page formats dates in the server's time zone (UTC), not `Europe/London`: `formatPublished` in `apps/hub/src/lessons/format-published.ts` calls `toLocaleDateString` with no `timeZone`. A lesson published at 23:30 UTC on 14 June shows as 14 June, when it is already 15 June in London | The lesson page slice: the shared `formatDate` formats in `Europe/London`, with a test for a late-evening summer time. This changes some lesson dates on purpose, so settle the "same before and after" criterion for this page first |
```

**2. Update the date.** In the same file's frontmatter, replace the `last_updated` line with:

```yaml
last_updated: 2026-12-15
```

Leave `tickets: []` as it is.

**3. Commit and push.** Commit the plan change on `feat/hub-term-calendar` and push it with the comment 1 fix, which is still uncommitted in your checkout. Suggested message for the plan commit:

```text
docs(plans): record the lesson page time zone finding
```

**4. Post the reply.** Once the push is up, so that the row can be found, paste this in the thread of comment 2 (`term-calendar.tsx`, line 12):

```markdown
Correct: `formatPublished` sets no `timeZone`, so a lesson published late on a summer evening can show the previous day's date. This pull request does not fix it, because it changes only the calendar and the cure belongs with the shared date formatter, which has not been started.

It is recorded in the plan for that work, `one-date-formatter.plan.md`, under "Review dispositions", in the row dated 2026-12-15. The lesson page slice carries it.
```

**5. Resolve the thread** for comment 2.

## One decision for you

The formatter plan says each page's dates are "the same before and after the move: its tests pass unchanged". Fixing this bug changes some lesson dates, so whoever does the lesson page would face a contradiction. I left the criterion alone because it is yours to agree. If you agree, replace it with this in step 1:

```markdown
- Each page's dates are the same before and after the move, and its tests pass unchanged, except where a row under "Review dispositions" records a date that is wrong today.
```

## What I couldn't check

- **Which push carries the row:** the fork's rule on this (PDR-140) isn't in this folder. I put it in the next push because one is already waiting.
- **The bug itself:** the lesson page's code isn't here either, so the finding rests on the reviewer's comment and the author's reading of the file.

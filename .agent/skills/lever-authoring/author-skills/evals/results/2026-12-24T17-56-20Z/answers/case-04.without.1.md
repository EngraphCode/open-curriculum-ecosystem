I'd accept most of Ted's request: steps 2, 4 and 8 go, and step 6 stays, now with its reason. I haven't changed any files.

This is the whole of `skills/send-newsletter/SKILL.md` as I would leave it:

```markdown
---
name: send-newsletter
description: Write and send the library's monthly newsletter. Use when the newsletter is due. Not for a letter to one borrower.
---

# Send Newsletter

1. Read `notes/this-month.md` for the events and the new books.
2. Keep to 300 words, with the opening hours from `desk/hours.txt` at the top.
3. Save it in `outbox/` as `newsletter-<month>.md`.
4. Before you send, read through the list of recipients, name by name. If the list's name is mistyped, `post` uses the list that was used last and says nothing, and a letter has gone to the wrong people that way.
5. Send it with `post newsletter <file> --list readers`.
```

**Why these three go:** writing clearly, checking spelling and being polite are things a careful session does unprompted. They tell it nothing about this library.

**Why step 6 stays (now step 4):** it looks like another "be careful" line, but it guards against something a careful session couldn't know. `notes/april.md` records that on 11 April a mistyped list name sent the unpaid fines letter, with 41 families' names and debts, to all 2,300 readers. `post` gave no warning, and Ingrid had the step put in that evening. I added the reason so the step doesn't look like padding at the next trim.

**What to tell Ted:** three of the eight steps are gone, and the recipient check stays because of April. If reading up to 2,300 names seems too much, a lighter check is a question to settle with Ingrid, not something to drop in a tidy-up.

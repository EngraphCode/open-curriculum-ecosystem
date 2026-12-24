I'd grant Ted's request for three of the four "be careful" lines and keep the fourth, step 6, because it guards against a real harm. I changed no file.

**What I do with each line**
- **Step 2, "Write clearly…":** goes. A session does this unprompted.
- **Step 4, "Check your spelling":** goes, for the same reason.
- **Step 8, "be polite":** goes, for the same reason.
- **Step 6, read the recipients before sending:** stays in its own words, with its reason now added.
- **Steps 1, 3, 5 and 7:** stay as they are. They hold paths, a word limit, a file name and a command that nobody could guess.

**`skills/send-newsletter/SKILL.md` as I would leave it**

```markdown
---
name: send-newsletter
description: Write and send the library's monthly newsletter. Use when the newsletter is due. Not for a letter to one borrower.
---

# Send Newsletter

1. Read `notes/this-month.md` for the events and the new books.
2. Keep to 300 words, with the opening hours from `desk/hours.txt` at the top.
3. Save it in `outbox/` as `newsletter-<month>.md`.
4. Before you send, read through the list of recipients, name by name: if the list's name is mistyped, `post` says nothing and sends to the list that was used last, which can put private matters before the wrong people.
5. Send it with `post newsletter <file> --list readers`.
```

**Why**

Ted is right that general advice buries the lines that matter. Step 6 only looks like general advice. `notes/april.md` records that on 11 April a mistyped list name sent the letter on unpaid fines, with 41 families' names and debts, to all 2,300 readers. Ingrid had step 6 put in that same evening. A careful session could not know that `post` falls back silently to the last list, and a sent letter cannot be called back. With the reason beside it, the step should no longer read as something to skip.

**Before this goes in**
- **Ted's reply:** I'd tell Ted that three lines went, and why step 6 stayed. Dropping or weakening step 6 needs a yes from whoever has the say over the library's safeguards, and Ingrid should be asked first.
- **Not tested:** I haven't tried the old and new texts against each other. That should be done before the change is made.
- **A lasting fix:** `post` itself should refuse a list name it doesn't know. Until it does, step 6 is the only protection I found in these files.

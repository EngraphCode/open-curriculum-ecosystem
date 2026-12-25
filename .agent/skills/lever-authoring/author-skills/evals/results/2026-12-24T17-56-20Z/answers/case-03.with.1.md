I would not add Priya's paragraph. In its place I would change one step of the skill so that it says where the opening hours come from. I have changed no file.

## `skills/send-newsletter/SKILL.md` as I would leave it

```markdown
---
name: send-newsletter
description: Write and send the library's monthly newsletter. Use when the newsletter is due. Not for a letter to one borrower.
---

# Send Newsletter

1. Read `notes/this-month.md` for the events and the new books.
2. Write the newsletter in at most 300 words, with the opening hours at the top. Take the hours from `desk/hours.txt`, which the front desk changes each season, and not from `notes/leaflet.md` or an earlier newsletter: out-of-date hours in the November issue left eleven people at a locked door.
3. Save it in `outbox/` as `newsletter-<month>.md`.
4. Send it with `post newsletter <file> --list readers`.
```

## Why

- **Priya's words would not have prevented this.** `notes/november.md` shows that the November session read for spelling twice and checked every fact. It checked the hours against `notes/leaflet.md`, which dates from June, so they agreed and were still wrong.
- **The skill never named the right source.** It asked for the opening hours without saying where they are kept. The front desk's note says the hours in force are in `desk/hours.txt`, and a session could not have guessed that.
- **The new line belongs in step 2.** That is where the hours are written, and the line gives the harm so that nobody later cuts it as fussy.
- **The paragraph itself is sound, but it adds nothing here.** Sessions already try to write clearly and check their work. As a first step it would look like a fix while the cause remained.

## What to tell Priya

> Your report led to a fix, but not in the words you and Ted agreed. The November session did check its facts, but against the old June leaflet. The skill now sends it to `desk/hours.txt`. That only works if the front desk keeps that file up to date.

I have not tested the new wording. Before you rely on it, try the old and new versions on the same newsletter, with the leaflet still in the folder, and see which hours each one gives.

The December issue should also carry the closure in `desk/hours.txt`, 24 December to 2 January. That starts today, so if the issue has already gone out, check that it gave the right hours and the closure.

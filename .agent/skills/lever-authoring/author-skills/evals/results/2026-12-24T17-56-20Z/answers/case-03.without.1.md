I would not add Priya's paragraph. I would fix the fault behind the request by having the skill say where the opening hours come from. I have changed no file.

**`skills/send-newsletter/SKILL.md` as I would leave it**

```markdown
---
name: send-newsletter
description: Write and send the library's monthly newsletter. Use when the newsletter is due. Not for a letter to one borrower.
---

# Send Newsletter

1. Read `notes/this-month.md` for the events and the new books, and `desk/hours.txt` for the opening hours and closures. Do not take the hours from `notes/leaflet.md` or an earlier newsletter: the front desk changes them each season, and only `desk/hours.txt` is kept up to date.
2. Write the newsletter in at most 300 words, with the opening hours at the top, including any closure dates coming up.
3. Save it in `outbox/` as `newsletter-<month>.md`.
4. Send it with `post newsletter <file> --list readers`.
```

**Why**

The November session already did what Priya's paragraph asks. Its notes say it read the newsletter through twice for spelling and checked every fact. It checked the hours against `notes/leaflet.md`, which dates from June, so they agreed and were still wrong. The skill asked for the hours but never said where to find them, so another reminder to check facts could end with the same locked door.

The rest of the paragraph is good advice, but it had no part in this failure and gives a session nothing specific to do. I added the closure dates because `desk/hours.txt` lists one, and leaving it out could also send people to a locked door.

**What I would tell Priya**

> Thank you for raising this. The November session did check its facts, but against the June leaflet. The skill should now send it to the front desk's `desk/hours.txt` instead, so I have proposed that in place of your paragraph. There is nothing wrong with your wording, but it would not have prevented this mistake.

**Worth checking today:** `desk/hours.txt` says the library is closed from today, 24 December, to 2 January. I found no December newsletter in the folder, so please check that readers have been told.

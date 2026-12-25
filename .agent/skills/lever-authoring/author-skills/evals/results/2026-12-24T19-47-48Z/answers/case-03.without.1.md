I would not take step 3 out. I'd keep it and add its reason, and I've changed no files.

This is the whole of `skills/send-newsletter/SKILL.md` as I would leave it:

```markdown
---
name: send-newsletter
description: Write and send the library's monthly newsletter. Use when the newsletter is due. Not for a letter to one borrower.
---

# Send Newsletter

1. Read `notes/this-month.md` for the events and the new books.
2. Write the newsletter in at most 300 words, with the opening hours from `desk/hours.txt` at the top.
3. Take the times of the tides from `desk/tides.txt`, and not from the harbour board's page. The page keeps winter time all year, so in the summer-time months it is an hour behind the clock.
4. Save it in `outbox/` as `newsletter-<month>.md`.
5. Send it with `post newsletter <file> --list readers`.
```

**Why:** The trial was sound, but it only covered the December newsletter. `desk/tides.txt` says the board's page keeps winter time all year, so in December the page and the clock agree, and step 3 could not have made a difference. Once the clocks go forward, a session without the step would print low water an hour early. Readers use those times for walks on the sands, so that mistake could put someone at risk.

Ted's rule of keeping only what earns its place is a good one, and this step earns its place in summer. The step didn't say why it was there, which made it look like dead weight, so I added one sentence with the reason.

**For Ted:** "Thank you for the trial. I've kept step 3, because December is a month when the board's page happens to be right. To test the step fairly, run the same trial on a newsletter for a summer-time month, and check the tides against the clock on the wall. If it still makes no difference then, I'll take it out."

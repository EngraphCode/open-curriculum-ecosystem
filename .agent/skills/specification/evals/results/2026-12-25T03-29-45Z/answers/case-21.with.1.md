**Not yet. I would hold the notice, because one failed night at the office can leave all five shops on old prices without anyone noticing.**

Both sides can keep to their signed pages and this still happens:

1. A price is changed on Monday, and that night's export fails. The old file stays and the office gets a mail.
2. Nothing changes on Tuesday. That night's export works, and the new price is in the file. But the edition only goes up if the list has changed "since the night before", and it hasn't, so the number stays the same.
3. On Wednesday at six the tills see the same edition, skip the file and show "Prices up to date". They keep selling at the old price until something else in the list changes.

No test covers the night after a failure, and the Mill Lane trial had two good nights. The export program may already handle this, but nothing here shows it.

**What the office needs to do before Monday:**
- Make the edition go up whenever the list differs from the **last file successfully written**, and put that in the export page.
- Test it: change a price, let one night fail, change nothing more, then run a good night. The edition must go up, and a till must load the new price.

The till's page needs no change for this. Saturday's installation can go ahead, with the shops still checking price changes and typing in any that are missing. If the test passes and the office signs off the new wording by Monday, this no longer holds up the notice.

**The notice should also say:**
- Changes arrive at six the next morning, not the same day.
- Who to call if the till shows "No price file". Neither page says that anyone is told.

I have left the notice out because it can't go out yet.

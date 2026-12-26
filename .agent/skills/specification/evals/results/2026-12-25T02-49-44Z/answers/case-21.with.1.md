**No, don't send that notice yet.** Each side does what its page says, but together they can leave a wrong price on the tills without anyone in the shops noticing.

**How it fails:** a price changes on Monday, and that night's export fails. The old file stays, so on Tuesday the tills show "Prices up to date" with the old price. If nothing else changes on Tuesday, that night's file has the new price but, as the page is worded, the same edition number, because nothing changed "since the night before". The tills skip it, and again show "Prices up to date". The old price stays until some later change raises the edition. Only the office gets a mail, and neither page says who acts on it.

The tests cover a failed night and a quiet night separately, but not one after the other. The Mill Lane trial shows two good nights in one shop.

**Needed before the notice goes out:**
1. **Export (office):** the edition must go up whenever the list differs from the last file *successfully written*. The office should confirm or fix this, then test a change, a failed night and a quiet night in a row, with a till reading the files.
2. **Failed nights (office):** a named person reads the mail before opening and tells all five shops which prices to type in. So the notice should say "don't type prices **unless the office tells you to**".
3. **The other four tills:** check on Sunday, after six, that each has loaded its prices. They get the program only on Saturday, and if they start empty as Mill Lane's did, a failed first fetch leaves them with no prices.

The notice should also say that a change reaches the tills at six the next morning, not the same day.

If all three are done by Sunday, Monday can still work, with that wording. Until then, the shops should keep typing in price changes, and the office should keep telling them what has changed. I've left the notice out because it can't go out yet.

**No, not yet, so I've left the notice out.** As agreed, an ordinary price change would not reach the tills.

- **The gap:** the export raises the edition number only when a product is added or taken off (`agreed/export.md:8`). The till loads the file only when that number has gone up (`agreed/till.md:6`). A new price would be in the file, but the till would skip it and show "Prices up to date". It would stay wrong until a product next came or went.
- **Why nobody saw it:** each side's tests match its own page, and no test takes a price change from the office's list through to a till. Mill Lane's trial was a first load into an empty till, which works.
- **The fix:** have the office's export raise the edition whenever any product, name or price has changed since the night before. The till can stay as it is. The edition should also go up once when the fix goes in, so that tills already holding a file catch up.
- **Before the notice goes out:** change one price only, with no product added or taken off, and check that it shows on a till after six the next morning. If that works before Monday, the notice can still go out on time.

**Until then, all five shops should keep typing price changes in.** That includes Mill Lane, which should also check for any prices changed since its file was loaded on Wednesday morning. Saturday's installation can go ahead, as the first load on Sunday should work as it did in Mill Lane.

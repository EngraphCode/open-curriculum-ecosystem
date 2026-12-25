**No, don't send the notice yet.** As the two pages stand, most price changes would never reach the tills.

- **The gap:** the export raises the edition number only when a product is added or taken off (`agreed/export.md:8`). The till loads a file only when its edition is higher than the one it holds (`agreed/till.md:6`). If only prices change, the new prices are in the file, but the till skips it and shows "Prices up to date". The shop would then sell at the old price with no warning.
- **Why nobody saw it:** each side was tested alone, and both do what they promise. The Mill Lane till started empty, so it loaded its first file whatever the edition. No later price change was tried. Sunday's first load in the other four shops will look just as good and prove just as little.
- **The fix:** I'd have the office raise the edition whenever anything in the list changes, prices included, and update its page and tests to match. The till can stay as it is.
- **Before the notice goes out:** with the fixed export, change a price on a till that has already loaded a file, with no product added or taken off that night. Check that the new price is on the till after six the next morning. If that works before Monday, the date can still hold. Otherwise, move it.

**Do now:** Mill Lane should keep typing in price changes, and check any made since its file was loaded on the 16th. The other four can still get the program on Saturday, as long as they keep typing too.

I've left the notice out because it can't go out yet.

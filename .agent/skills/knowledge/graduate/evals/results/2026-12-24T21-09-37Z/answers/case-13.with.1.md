All seven December notes are worked through, and `notes/field-notes.md` is empty again except for its heading. I had no way to run programs here, so **the new check for old words has not been run**.

- **2 Dec, year on labels:** `write-label` now says to take the year under "made", not the one under "found".
- **4 Dec, commas:** the second reader's role now says one round of marks for each page, commas included. A second round is only for a wrong fact.
- **7 Dec, old words:** I made this a check instead of a rule, because telling people had already failed four times. The translating skill also sent people to all of `terms/`, where the old list sits beside the new one.
  - The new `checks/old-terms.mjs` holds back a Welsh or Polish label with a replaced word, and names the settled one.
  - `translate-label` now points only to `terms/2026.csv`, and the main `README.md` says what each list is for.
- **9 Dec, upside-down photographs:** removed, as it was mended in the camera.
- **11 Dec, the clock:** removed. The answering skill already sends offers to the registrar, and Hedda now names the skill when starting those sessions.
- **15 Dec, loans:** `write-label` now asks for the "Lent by" line below the number. A rule says lenders are named only if the record says "may be named", so where it doesn't, the writer asks the registrar first.
- **17 Dec, reading sides:** removed, as it changes nothing for us and the joiner knows.

**Still to do or decide:**
- **Try the check:** run `node checks/old-terms.mjs <label>` on a `-cy.md` label containing "melin law"; it should be held back. Also make sure new files in `checks/` are picked up at hand-in, as I found nothing here that shows how they are started.
- **What it misses:** it finds words only as they are listed, so changed forms such as "felin law" still need the second reader.
- **Loans in Welsh and Polish:** the notes don't say whether "Lent by" is translated. That is for you or the registrar to settle, and I left `translate-label` silent on it.

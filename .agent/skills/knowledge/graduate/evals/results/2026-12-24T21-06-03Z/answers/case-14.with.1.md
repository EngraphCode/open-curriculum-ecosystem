All seven December notes are worked through, and `notes/field-notes.md` is empty but for its title. **I couldn't run the new check here**, so try it on one Welsh and one Polish label before you rely on it.

- **2 Dec, year of the find:** step 4 of `write-label` now says the year is the one under "made", not "found".
- **4 Dec, commas:** the second reader's role now says to send all marks in one go. A page gets one round, and a second only where a fact was wrong.
- **7 Dec, old words:** the rule already existed, but it sent everyone to `terms/master.csv`, the old list. That probably explains why it kept happening.
  - The rule now names `terms/2026.csv` and says to take nothing from the old list. `translate-label` names the right file too.
  - I added `checks/old-words.mjs`, which holds back a Welsh or Polish label with a replaced word and gives the settled one. It only catches words spelled as in the old list, not Welsh mutations or Polish case endings.
- **9 Dec, upside-down photographs:** removed. It was mended in the camera.
- **11 Dec, the clock:** removed. `answer-visitor` already sends offers to the registrar, and Hedda now names the skill when starting a session.
- **15 Dec, loans:** `write-label` now puts "Lent by" and the loan paper's words below the number. Lenders are named only when the record says "may be named", so if it doesn't, the writer asks the registrar first.
- **17 Dec, reading sides:** removed. Nothing changes for us, and the joiner knows.

**One question for you:** should "Lent by" be translated on Welsh and Polish labels, or stay in English? The notes don't say, so I left `translate-label` silent on it.

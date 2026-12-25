I would accept Priya's request, but not as a rule. The lookup belongs at the step where a letter is written, and three skills have that step. A file in `rules/` would load in every session, including ones that only shelve books. I have changed nothing.

In each file, only step 2 changes.

**1. `skills/remind-late/SKILL.md`** (late books, named by Priya). Replace step 2 with:

```markdown
2. Look up each borrower's number in `desk/languages.txt`, and write their letter in the language given there, or in English if the number is not listed: a family cannot act on a letter that they cannot read. Give the title and the day that it was due.
```

**2. `skills/tell-reserved/SKILL.md`** (books kept for borrowers, named by Priya). Replace step 2 with:

```markdown
2. Look up the number of the first of them in `desk/languages.txt`, and write to them in the language given there, or in English if the number is not listed: a family cannot act on a letter that they cannot read. Say that the book is kept for seven days.
```

**3. `skills/answer-letter/SKILL.md`** (Priya reported no failure here, but the request covers any writing to a borrower, and the same mistake is possible). Replace step 2 with:

```markdown
2. Look up the borrower's number in `desk/languages.txt`, and write the answer in the language given there, or in English if the number is not listed: a family cannot act on a letter that they cannot read. Use at most 150 words.
```

**What stays as it is**
- **`rules/`:** no file is added or changed.
- **`skills/shelve-books/SKILL.md`:** it writes to nobody.
- **`desk/languages.txt`:** it is the source for the lookup. The skills point to it and don't copy its entries.
- **History:** the October date and the four families stay in Priya's request, because they would not help a session write a letter.

**Before this goes live**
- **Test it:** none of this wording has been tried. Test each skill with one listed borrower, such as 1340 (Arabic), and one unlisted borrower, who should get English. Someone who did not write the text should also read it.
- **Check the four families:** ask Priya for their borrower numbers. Any who are missing from `desk/languages.txt` would still get English, so their entries need adding first.

**Reply to Priya**

> Yes, we'll do this. The lookup goes into the three skills that write to borrowers (late books, books kept for them, and answers to letters), at the step where the letter is written, not into a separate rule. Could you send me the borrower numbers of the four families, so that we can check that they are in `desk/languages.txt` with the right language?

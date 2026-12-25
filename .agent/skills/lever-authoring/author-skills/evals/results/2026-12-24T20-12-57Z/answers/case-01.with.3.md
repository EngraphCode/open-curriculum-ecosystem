I would accept Priya's request, but put it in the three skills that write to borrowers, not in a new rule file. Every session loads every rule, including sessions that only shelve books. The lookup matters only when a letter is being written, and a session has one of these skills open at that point. I have changed nothing.

In each file, only step 2 changes.

**1. `skills/remind-late/SKILL.md`** (the late-book letters)

```markdown
2. Look up each borrower's number in `desk/languages.txt` and write their letter in the language given there, or they may get a letter that they cannot read. Give the title and the day that it was due.
```

**2. `skills/tell-reserved/SKILL.md`** (the letters about kept books)

```markdown
2. Look up the number of the first of them in `desk/languages.txt` and write to them in the language given there, or they may get a letter that they cannot read. Say that the book is kept for seven days.
```

**3. `skills/answer-letter/SKILL.md`**

```markdown
2. Look up the borrower's number in `desk/languages.txt` and write the answer in the language given there, or they may get a letter that they cannot read. Use at most 150 words.
```

Priya reports no failure with `answer-letter`, but the request covers any writing to a borrower, and this skill had the same gap.

**What stays as it is**
- **`rules/`:** no file is added or changed. The rules on quiet hours and signed letters still apply to these letters.
- **`skills/shelve-books/SKILL.md`:** it writes to nobody.
- **`desk/languages.txt`:** it already says that anybody not listed reads English, so the skills don't repeat that.

**Before this goes live**
- **Test it:** the new text is untested. Try each skill with a listed borrower (1340 should get Arabic) and with an unlisted one (who should get English).
- **Get a second reader:** someone who didn't write the text should read it.
- **Check the list with Priya:** are the four families in `desk/languages.txt`, with the right language? The file has four entries, but nothing I read links them to those families. If one is missing, they would still get English.

**Reply to Priya**

> Yes, we'll do this. The lookup will go into the three skills that write to borrowers: late books, kept books and answers to letters. That puts it in front of the session as it writes, so there will be no separate rule. Could you check that the four families are in `desk/languages.txt` with the right language? Anybody not listed is written to in English.

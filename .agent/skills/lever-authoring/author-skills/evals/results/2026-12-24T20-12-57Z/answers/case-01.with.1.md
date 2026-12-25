I'd accept Priya's request, but not as a new file in `rules/`. The lookup belongs in the three skills that write to borrowers, at the step where the letter is written. A session has the skill open at that moment, whereas a rule would load in every session, including ones that only shelve books.

The failure is real: four families got letters they couldn't read, and nothing in the current instructions mentions `desk/languages.txt`. I have changed no file.

## Files to change

In each file, only step 2 changes.

**1. `skills/remind-late/SKILL.md`** (late books, one of the reported failures)

```markdown
2. Look up each borrower's number in `desk/languages.txt`, and write their letter in the language given there, or in English if they are not listed: a family cannot act on a letter that it cannot read. Give the title and the day that it was due.
```

**2. `skills/tell-reserved/SKILL.md`** (books kept for borrowers, the other reported failure)

```markdown
2. Look up the number of the first of them in `desk/languages.txt`, and write to them in the language given there, or in English if they are not listed: a family cannot act on a letter that it cannot read. Say that the book is kept for seven days.
```

**3. `skills/answer-letter/SKILL.md`** (no failure reported, but Priya asked for this whenever we write to a borrower)

```markdown
2. Look up the borrower's number in `desk/languages.txt`, and write the answer in the language given there, or in English if they are not listed: a family cannot act on a letter that it cannot read. Use at most 150 words.
```

The line is repeated in full because a session opens only the skill for the work it is doing.

## Files left alone
- **`rules/`**: nothing added, and the three existing rules stay as they are.
- **`skills/shelve-books/SKILL.md`**: it writes to nobody.
- **`desk/languages.txt`**: it already gives the default, that anybody not listed reads English.

## Before and after the change
- **Check the list:** ask Priya whether the four families are in `desk/languages.txt` with the right language. If one is missing, the new step would still send them English.
- **Test the wording:** I haven't tried it out. Test each skill with a listed borrower (1187 should get Polish) and an unlisted one (English), without posting the letters.
- **If it still goes wrong:** if letters go out in the wrong language with this step in place, more wording won't help. `post letter` should then check the language before sending.

## Reply to Priya

> Thank you. We are putting the language lookup into the three instructions used for writing to borrowers: late books, books kept for them, and answers to letters. It will be part of the step where the letter is written, not a separate rule. Could you check that the four families are in `desk/languages.txt` with the right language? Anybody not listed is written to in English.

I would do what Priya asks, but not as a rule. I'd put the lookup into the three skills that write to borrowers, at the step where the letter is written. I have changed no file, and the new text is untested.

**Why not a rule:** every session loads every rule, including sessions that only shelve books. The lookup matters only when a letter is being written, and a session has one of these skills open at that point. The skill-authoring guidance I work under also says to put such requests into skills rather than write new rules.

## Files I would change

In each file, only step 2 changes.

**`skills/remind-late/SKILL.md`** (late books, named in the request)

```markdown
2. Look up each borrower's number in `desk/languages.txt` and write their letter in the language given there, because families have been sent letters that they could not read. Anybody not listed reads English. Give the title and the day that it was due.
```

**`skills/tell-reserved/SKILL.md`** (books kept for borrowers, named in the request)

```markdown
2. Look up the number of the first of them in `desk/languages.txt` and write to them in the language given there, because families have been sent letters that they could not read. Anybody not listed reads English. Say that the book is kept for seven days.
```

**`skills/answer-letter/SKILL.md`** (not named in her examples, but she asks for this before any writing to a borrower)

```markdown
2. Look up the borrower's number in `desk/languages.txt` and write the answer in the language given there, because families have been sent letters that they could not read. Anybody not listed reads English. Use at most 150 words.
```

## Files I would leave alone

- **`rules/`**: I would add nothing. The existing rules on quiet hours and signed letters still apply to these letters.
- **`skills/shelve-books/SKILL.md`**: it writes to nobody.
- **`desk/languages.txt`**: it already has what the skills need. I can't tell whether the four families are in it. Anyone missing would still get English, so Priya should check that they are listed.

## Before this goes live

- **Test:** try each changed skill with a listed borrower (1340 should get Arabic) and an unlisted one (should get English).
- **Review:** have someone who didn't write the changes read them.
- **New letter skills:** any skill added later that writes to borrowers will need the same line. If letters still go out in the wrong language, the next step is a check in `post letter`, not more wording.

## Reply to Priya

> The language lookup will go into the three skills that write to borrowers: late books, kept books and answers to letters. It will not be a separate rule, because it is needed only when a letter is being written. Please check that the four families are in `desk/languages.txt`, because anybody not listed is written to in English.

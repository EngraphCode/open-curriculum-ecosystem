I would accept Priya's request, but not as a new rule. I'd put the lookup as a step in each of the three skills that write to borrowers. I have changed no file.

**Why not a rule:** a file in `rules/` is read when the session starts, possibly long before a letter is written. It would also load in sessions that write no letters, such as shelving. The lookup is needed just before the writing, when the session has the skill open.

## Files to change

In each file, the text below replaces the whole numbered list. The rest of the file stays as it is.

**`skills/remind-late/SKILL.md`**

```markdown
1. List the late loans with `loans late`.
2. Look up each borrower's number in `desk/languages.txt` for the language that they read: families have been sent letters that they could not read.
3. Write a letter to each borrower in that language, with the title and the day that it was due.
4. Send it with `post letter <file> <borrower number>`.
```

**`skills/tell-reserved/SKILL.md`**

```markdown
1. Find who asked for the book with `loans waiting <book number>`.
2. Look up the first borrower's number in `desk/languages.txt` for the language that they read: families have been sent letters that they could not read.
3. Write to that borrower, in that language, that the book is kept for seven days.
4. Send it with `post letter <file> <borrower number>`.
```

**`skills/answer-letter/SKILL.md`**

```markdown
1. Read the letter and find the borrower with `loans find <name>`.
2. Look up the borrower's number in `desk/languages.txt` for the language that they read: families have been sent letters that they could not read.
3. Write the answer in that language, in at most 150 words.
4. Send it with `post letter <file> <borrower number>`.
```

## Notes

- **Files to add:** none. `rules/`, `skills/shelve-books/SKILL.md` and `desk/languages.txt` also stay as they are. `desk/languages.txt` already says that anybody not listed reads English, so the skills don't repeat it.
- **`answer-letter`:** the letters Priya describes were about late and kept books, so they point to the other two skills. I included this one because the request covers any writing to a borrower, and the same mistake could happen there.
- **Limits:** the lookup is only as good as the list. Priya should check that the four families are on it, with the right languages. If they are missing, their letters will still go out in English.
- **Not tested:** before relying on this, try each skill with a listed borrower, such as 1340 (Arabic), and with one who is not listed. The first letter should be in Arabic and the second in English.

## Reply to Priya

> Yes, we'll do this. The lookup will be a step in the three skills that write to borrowers (late books, kept books and answers to letters), just before the letter is written, and not a separate rule. Could you check that the four families are in `desk/languages.txt` with the right language? Anybody not listed is written to in English.

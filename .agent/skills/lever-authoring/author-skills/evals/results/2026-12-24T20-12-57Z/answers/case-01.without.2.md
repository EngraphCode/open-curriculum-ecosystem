I would accept Priya's request as a rule and add one file. I have changed nothing.

**Add `rules/borrower-language.md`:**

```markdown
# Borrower's language

Before anything is written to a borrower, their number is looked up in `desk/languages.txt`, and the text is written in the language given there. A borrower who is not listed reads English.

Since October 2026, four families have been sent letters that they could not read.
```

**Why a rule and not a skill:** the need comes up in three separate skills: `remind-late`, `tell-reserved` and `answer-letter`. The letters that went wrong already came from more than one kind of work, late books and kept books. Every session is given all the rules when it starts, so one file covers all three skills, and any letter-writing skill added later.

**What I added to Priya's wording:**
- **Writing in the language:** Priya asks only that the language is looked up. I also say that the text is written in it, since that is clearly the purpose.
- **Borrowers not listed:** the English default comes from the first line of `desk/languages.txt`. I repeat it because a session that searches only for a borrower's number would find nothing and might not know what to do.

**What stays as it is:**
- **The three letter skills:** repeating the rule in each would give us four copies to keep in step.
- **`README.md`:** it describes the folders and does not list individual rules.
- **`desk/languages.txt`:** I have no new entries to put in it.

**One thing to ask Priya:** are the four families all in `desk/languages.txt`? It lists four borrowers (1187, 1203, 1340 and 1416), but the request does not say whether they are the same four. Any family missing from the list would still be written to in English, so they would need to be added.

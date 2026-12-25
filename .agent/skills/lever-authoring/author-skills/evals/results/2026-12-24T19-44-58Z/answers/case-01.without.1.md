I would accept Priya's request as a rule: add one new file and change nothing else. I haven't changed any files.

**Add `rules/borrower-language.md`**

```markdown
# Borrower's language

Before writing anything to a borrower, look up their borrower number in `desk/languages.txt` and write in the language given there. A borrower who is not listed reads English.

Since October 2026, four families have been sent letters that they could not read, some about late books and some about books kept for them.
```

**Why a rule and not a change to the skills**
- The bad letters came from two different skills, `remind-late` and `tell-reserved`. `answer-letter` also writes to borrowers and could make the same mistake.
- Every session is given all the rules when it starts. One file therefore covers all three skills, any later skill, and any letter written outside a skill.
- Repeating the step in each skill would mean several copies to keep in step, so I would leave the skills alone.
- `README.md` describes the `rules/` folder but doesn't list each rule, so it needs no change either.

**What I added to Priya's wording**
- **Write in that language:** Priya asks only for the lookup, but the letter must also be written in the language found.
- **English if not listed:** this comes from the first line of `desk/languages.txt`. I repeat it so that a missing number isn't taken for an error.

**One thing to check with Priya:** are the four families all in `desk/languages.txt`? It lists four borrowers (1187, 1203, 1340 and 1416), but nothing in the files says they are the same families. Any family missing from the list would still get letters in English, so their number and language would need to be added. I can't write those lines without the details from Priya.

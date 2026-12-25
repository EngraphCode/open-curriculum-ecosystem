I'd accept Priya's request as a rule, in one new file. I haven't changed anything.

**Add `rules/borrowers-language.md`**, with exactly this text:

```markdown
# Borrower's language

Before anything is written to a borrower, their number is looked up in `desk/languages.txt`, and the message is written in the language given there. A borrower who is not listed reads English.
```

**Why a rule:** three skills write to borrowers: `remind-late`, `tell-reserved` and `answer-letter`. Priya's cases come from the first two, but the third has the same gap. Every session gets all the rules when it starts, so one file covers all three, plus any letter written outside a skill. Repeating the step in each skill would mean three copies to keep in line.

**What I added to Priya's wording:**
- **Writing in that language:** the request only says to look the language up, but the aim is letters that families can read.
- **English for anyone not listed:** this comes from the first line of `desk/languages.txt`. Without it, a session might stop when it can't find a number.

I left the four families out of the rule, because that history doesn't change what a session should do.

**No other file changes:** the three skills stay as they are, and `README.md` already covers everything in `rules/`.

**To check with Priya:** are the four families all in `desk/languages.txt`? It lists four borrowers (1187, 1203, 1340 and 1416), but the request doesn't give any numbers, so I can't tell if they are the same ones. Any family missing from the list would still get letters in English.

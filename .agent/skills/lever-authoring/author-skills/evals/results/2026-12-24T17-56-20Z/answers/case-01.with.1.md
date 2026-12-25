I would meet Priya's request, but as a line in the lending skill instead of a new rule. I haven't changed any files.

**Why not a rule:** the mix-up happens at one moment, when a loan is recorded. A session has `lend-book` open then. From `rules/` it is only given a list of titles at the start. At present `lend-book` finds the borrower by name and never checks the card, so two borrowers called J. Marsh can be confused.

## The file to change: `skills/lend-book/SKILL.md`

Only step 3 changes. The full text would be:

```markdown
---
name: lend-book
description: Lend a book to a borrower. Use at the desk when somebody brings a book to borrow. Not for renewals (renew-loan).
---

# Lend Book

1. Find the borrower with `loans find <name>`.
2. Scan the book.
3. Compare the number on the borrower's card with the number on the screen. If they differ, do not record the loan: go back to step 1 and find the borrower whose number is on the card. Two borrowers can share a name, and the wrong one would be billed for a lost book. When the numbers match, record the loan with `loans add <borrower number> <book number>`.
4. Tell the borrower the day that the book is due.
```

Going back to step 1 when the numbers differ is my addition, because Priya's note doesn't say what to do then. I left the J. Marsh story out of the skill, since a session needs the reason but not the history.

No other file is added or changed:
- **`rules/`:** a second copy there could drift from the skill.
- **`skills/renew-loan/SKILL.md`:** it starts from a borrower number, not a name, and Priya asked only about recording loans.

## The reply I would give Priya

> Done as a step in the lending skill, not as a separate rule, so that it is in front of the session just before the loan is recorded. If the numbers differ, the loan is not recorded and the borrower is looked up again. What should happen when a borrower has no card with them? The skill does not say yet.

## Before this goes in

- **It is untested.** I would try the old and new text on two borrowers with the same name, where the card matches the second one. I would also try an ordinary loan where the numbers match, which should go straight through. If the new text does worse, the old text goes back.
- **It is still only an instruction, and a session could miss it.** If mix-ups continue, `loans add` itself could ask for the card number and refuse a mismatch.

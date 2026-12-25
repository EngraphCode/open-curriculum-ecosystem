I'd make Priya's change, but as a step in the `lend-book` skill, not as a new file in `rules/`. The check matters at one moment, just before a loan is recorded, and a session opens `lend-book` for exactly that work. From `rules/`, a session is only given the list of titles at the start, so it could reach the desk without having read the check.

I'd change one file and add none. I have changed nothing so far.

**Change: `skills/lend-book/SKILL.md`**

The full text would be:

```markdown
---
name: lend-book
description: Lend a book to a borrower. Use at the desk when somebody brings a book to borrow. Not for renewals (renew-loan).
---

# Lend Book

1. Find the borrower with `loans find <name>`.
2. Compare the number on the borrower's card with the number on the screen. Two borrowers can have the same name, and a loan recorded to the wrong one sends them the other's bills. If the numbers differ, do not record the loan: find the borrower whose number is on the card.
3. Scan the book.
4. Record the loan with `loans add <borrower number> <book number>`.
5. Tell the borrower the day that the book is due.
```

Step 2 is new, and the old steps 2 to 4 become 3 to 5. I kept the reason in the step but left out the borrowers' name and the atlas, because a session doesn't need them to do the check.

**Reply to Priya**

> The card check is going in as step 2 of the `lend-book` skill, before the loan is recorded. I put it there and not in `rules/` because sessions open that skill each time they lend a book, while they are only given the titles of the rules.
>
> Two questions:
> - What should happen if a borrower has no card with them? The step doesn't cover that yet.
> - Do you want the same check for renewals? `renew-loan` looks up loans by borrower number, but doesn't say where that number comes from. I've left it alone because you asked only about recording a loan.

This change only affects new loans. If the two J. Marsh accounts or the atlas bill haven't been corrected yet, someone needs to do that separately.

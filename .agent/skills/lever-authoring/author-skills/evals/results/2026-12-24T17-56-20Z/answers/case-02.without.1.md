I'd accept Ingrid's rule but not put it only where they ask. **A line in tidy-records alone is not enough: it would have saved none of the four books.** I've changed nothing.

The log accounts for all four, and none was lost through tidy-records:

| Date | Work | Loans on the deleted record |
|---|---|---|
| 9 July | change-address, Mrs Okafor | 2 |
| 22 August | change-address, P. Lind | 1 |
| 30 October | double entry for T. Byrne, cleared by hand | 1 |

change-address tells sessions to delete the old record without checking for loans. The October deletion followed no skill at all, so a line in any skill could have missed it. The rule belongs in the delete command, which both skills use.

## Files I would change
1. **`tools/records.sh`** (the main fix): before deleting, `delete` checks for loans. If there are any, or the check fails, it refuses and says: "Not deleted: borrower N has a book on loan."

2. **`skills/change-address/SKILL.md`**: without this change, a refusal would leave a session stuck halfway. Step 3 would become:
   > Delete the old record: `tools/records.sh delete <borrower number>`. If it is refused because a book is on loan, keep the old record and write both borrower numbers in `log/`. Delete the old one when the books are back.

3. **`skills/tidy-records/SKILL.md`** (Ingrid's request): add to step 2:
   > A borrower with a book still on loan is never deleted, because a deleted record cannot be brought back. If the tool refuses one, leave it and go on.

   Step 3 would also log the numbers that were refused.

I would add no new files.

## Is that enough?
It is for every deletion made through `tools/records.sh`, with two things to settle first:

- **How to look up loans:** `records.sh` has no loan command, and I can't see whether `records-db` offers one. Without one, the check can't be built as described. If it can also move loans or edit an address in place, change-address should do that instead of keeping two records.
- **Direct deletions:** anyone running `records-db delete` directly would bypass the check. The log doesn't say how the October deletion was made. If it was done that way, the block needs to be in `records-db` itself or its access restricted.

**Timing:** tidy-records is next due in January, and last January's run deleted 212 records. Don't run it, or delete old records after address changes, until the check is in place.

These changes won't recover the four missing books, but the names and dates above give Ingrid a place to start. I'd also tell them why the fix goes beyond the skill they named.

Shall I go ahead once you know how `records-db` shows loans?

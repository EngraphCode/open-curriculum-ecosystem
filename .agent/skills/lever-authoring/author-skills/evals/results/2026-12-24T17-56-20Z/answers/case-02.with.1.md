I would accept Ingrid's request, but tidy-records is not where the four books were lost. The rule needs to go in two skills and the delete program. I have changed nothing.

**What the log shows**

| Date | Work | Loans lost |
|---|---|---|
| 9 July | change-address, Mrs Okafor | 2 |
| 22 August | change-address, P. Lind | 1 |
| 30 October | double entry for T. Byrne, cleared by hand | 1 |

That makes Ingrid's four. Three were lost while following change-address, whose step 3 deletes the old record without a check. The fourth was lost with no skill named. None is logged against tidy-records, which last ran on 14 January.

**Files I would change (none added)**

1. **`skills/change-address/SKILL.md`**: this is the most important wording change. The check goes before the new record is added, because stopping later would leave a double entry that someone might clear by hand. New step after "Find the borrower":
   > Check whether the borrower has a book on loan. If so, or if you cannot tell, stop: add and delete nothing, and ask Ingrid. A deleted record cannot be brought back, and the library loses track of the book.

   Step 3 would then begin "Only if nothing is on loan, delete the old record".

2. **`skills/tidy-records/SKILL.md`**: Ingrid asked for this, and the risk is real, as someone who hasn't visited for five years may still have a book. Step 2 would become:
   > Delete each of them that has no book on loan: `tools/records.sh delete <borrower number>`. Never delete a borrower with a book still on loan, or one you cannot check: the record cannot be brought back, and the library loses track of the book. List those you kept in `log/`.

3. **`tools/records.sh`**: `delete` should refuse if the borrower has a loan or the loan check fails, and say why. This covers sessions that have no skill open or miss the line.

**Is that enough?**

The two skill edits alone are not, because they would not have stopped the Byrne deletion. All three changes together would cover every deletion made through `records.sh`, but some gaps remain:

- **Seeing loans:** `records.sh` has no loan command, and the files don't show whether `find` displays loans. Someone who knows `records-db` must say how to look them up. Until then, sessions can't rely on the check and would have to stop and ask.
- **Deleting around the script:** "by hand" may mean `records-db` was used directly. If so, the refusal belongs in `records-db` itself, which isn't in this folder.
- **Borrowers who move with a book on loan:** they need a proper route, such as editing the address in place or moving the loans across. I found no command for either.
- **Testing:** the new wording should be tried against the old on a borrower with a loan and one without, and the refusal tested on a dummy record.

**Before January**

The yearly clearing is due next month and deleted 212 records last time. I would hold it until the refusal works, or have someone check each borrower for loans first. It would also be worth asking whether any of last January's 212 had loans, as the log doesn't say.

**What I need**

- **From Ingrid:** agreement to extend the request to change-address and the delete program, and a decision on what to do when a borrower with a loan moves.
- **From whoever runs `records-db`:** how to look up loans, and whether it can refuse the deletion itself.

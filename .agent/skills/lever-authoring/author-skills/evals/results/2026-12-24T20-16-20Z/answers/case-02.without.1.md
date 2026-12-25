I'd accept Ingrid's rule, but put it in the delete command as well as in tidy-records. I have changed no files.

**Why tidy-records alone isn't enough:** the log shows that none of the four lost books came from that skill.

| Date | Work | Loans on the deleted record |
|---|---|---|
| 9 July | change-address | 2 |
| 22 August | change-address | 1 |
| 30 October | double entry cleared by hand | 1 |

The last tidy-records run was in January. A line there would protect next January's run, but not address changes or deletions by hand. `tools/records.sh delete` is the step they share, so the check belongs there. change-address also needs a step to move the loans, because it currently tells sessions to delete the old record with the loans still on it.

## 1. Change `tools/records.sh`
Replace the `delete)` line with:

```sh
  delete)
    # A deleted record cannot be brought back, and its loans are lost with it.
    on_loan=$(records-db loans "$2")
    if [ -n "$on_loan" ]; then
      echo "Not deleted: borrower $2 still has books on loan." >&2
      echo "$on_loan" >&2
      echo "If the borrower has another record, move the loans to it first: tools/records.sh move-loans <from> <to>" >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

## 2. Change `skills/change-address/SKILL.md`
Replace the numbered steps with:

```markdown
1. Find the borrower and note the number of the old record: `tools/records.sh find <name>`.
2. Add a record with the new address: `tools/records.sh add <name> <address>`.
3. Find the borrower again and note the number of the new record, the one with the new address: `tools/records.sh find <name>`.
4. Move the loans to the new record: `tools/records.sh move-loans <old number> <new number>`.
5. Check that the loans are now on the new record: `tools/records.sh loans <new number>`.
6. Delete the old record: `tools/records.sh delete <old number>`. A deleted record cannot be brought back, so the command refuses while a book is still on loan on it. If it refuses, go back to step 4.
```

## 3. Change `skills/tidy-records/SKILL.md`
Replace the numbered steps with:

```markdown
1. List the borrowers with no visit for five years: `tools/records.sh old`.
2. Delete each of them: `tools/records.sh delete <borrower number>`. A borrower with a book still on loan is never deleted, because a deleted record cannot be brought back and we lose track of the book. The command refuses these: leave the record as it is and go on to the next.
3. Write in `log/` the number deleted, and the borrower numbers of those kept because of a loan.
```

## Check before using this
- **Output of `records-db loans`:** the check assumes it prints nothing when there are no loans. I couldn't confirm that from these files. If it prints something like "0 loans", every deletion will be refused. That is safe, but the test would need adjusting. Try `tools/records.sh loans` on a borrower with no loans first.
- **Direct deletions:** the check can't stop someone running `records-db delete` directly. The log doesn't say whether that happened on 30 October.

## Suggested reply to Ingrid
> Yes, a borrower with a book on loan should never be deleted. The four books were lost in two address changes and one double entry cleared by hand, not in the yearly tidy. So I propose that the delete command itself refuses when a book is on loan, and that change-address moves the loans to the new record first. tidy-records will state your rule too.

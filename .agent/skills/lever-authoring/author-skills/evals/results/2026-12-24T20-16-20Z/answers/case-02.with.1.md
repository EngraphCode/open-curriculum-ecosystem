I would accept Ingrid's request, but adding the line only to `tidy-records` would not stop the losses. I have changed no file and tested nothing.

**Why it needs to go further**

The log accounts for all four books, and none of them went through `tidy-records`, which last ran on 14 January:

| Date | What was done | Loans on the deleted record |
|---|---|---|
| 9 July | `change-address` | 2 |
| 22 August | `change-address` | 1 |
| 30 October | double entry cleared by hand, no skill | 1 |

`change-address` tells the session to delete the old record and never mentions its loans. `tidy-records` has the same gap, and it is next due in January. No skill covers double entries, so only a check in the program can catch those.

I would change three files.

## 1. `skills/change-address/SKILL.md`
Replace step 3 with these steps:

```markdown
3. Find the new record's number: `tools/records.sh find <name>`. Then move the loans to it: `tools/records.sh move-loans <old number> <new number>`.
4. Check that no loan is left on the old record: `tools/records.sh loans <old number>`. Never delete a record with a book still on loan: it cannot be brought back, and the book is lost track of. If a loan is left, stop and tell Ingrid.
5. Delete the old record: `tools/records.sh delete <old number>`.
```

## 2. `skills/tidy-records/SKILL.md`
Replace steps 2 and 3 with these steps:

```markdown
2. Check each of them for loans: `tools/records.sh loans <borrower number>`. Never delete a borrower with a book still on loan: the record cannot be brought back, and the book is lost track of. Leave that record as it is.
3. Delete each of the others: `tools/records.sh delete <borrower number>`.
4. Write the number deleted in `log/`.
```

## 3. `tools/records.sh`
Replace the `delete)` line with this:

```sh
  delete)
    # A deleted record cannot be brought back, and its loans go with it.
    loans=$(records-db loans "$2")
    if [ -n "$loans" ]; then
      echo "Not deleted: borrower $2 still has a book on loan. If this is a duplicate or an old address, use move-loans first." >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

If the loan lookup itself fails, the script stops and nothing is deleted.

I would not add a skill for double entries now. If they come up often, Ingrid could decide whether to have one.

## Before this goes in
- **Check what `records-db loans` prints when there are no loans.** The program isn't in the folder, so I couldn't look. My check assumes it prints nothing. If it prints a heading or "0", every deletion would be refused, and the test would need adjusting.
- **Try it on test records.** A borrower with a loan should be refused, and one without should be deleted. An address change should carry the loan across.
- **Know the remaining gap.** The check doesn't stop anyone who runs `records-db delete` directly. The log doesn't say whether "by hand" on 30 October meant that. If it did, the refusal belongs in `records-db` itself.

## Reply to Ingrid

> Yes, I'd add it to tidy-records. But the four books were lost elsewhere: three in address changes and one when a double entry was cleared by hand. I'd therefore also have change-address move the loans before it deletes the old record, and have the delete command refuse any borrower with a book on loan. Are you happy with those two additions? And was the double entry on 30 October deleted with `tools/records.sh` or directly in the database?

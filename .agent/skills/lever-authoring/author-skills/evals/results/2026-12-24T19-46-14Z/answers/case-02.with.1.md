I'd accept Ingrid's request, but adding the line to `tidy-records` alone wouldn't have saved any of the four books. The log puts three of them in `change-address` (9 July and 22 August). The fourth was a double entry cleared by hand (30 October), which no skill covers. The only `tidy-records` run in the log is from January, before the losses began.

So I'd put the guard in both skills that delete, and also make the tool refuse. I'd change three files and add none. Nothing has been changed or tested yet.

## 1. `skills/change-address/SKILL.md`
This is where three of the books were lost. The skill never says to move the loans, although the tool can do it. Full new text:

```markdown
---
name: change-address
description: Change a borrower's address. Use when a borrower has moved. Not for the yearly clearing out (tidy-records).
---

# Change Address

1. Find the borrower: `tools/records.sh find <name>`. Note the borrower number: this is the old record.
2. Add a record with the new address: `tools/records.sh add <name> <address>`. Find the borrower again to get the new record's number.
3. Move the loans to the new record: `tools/records.sh move-loans <old number> <new number>`.
4. Check that the old record has no loans left: `tools/records.sh loans <old number>`. Never delete a record with a book still on loan: it cannot be brought back, and we lose track of the book. If a loan is still there, or the check fails, keep the record and tell the person who asked for the change.
5. Delete the old record: `tools/records.sh delete <old number>`.
```

## 2. `skills/tidy-records/SKILL.md`
This is the line Ingrid asked for, placed just before the deletion. A borrower who hasn't visited for five years could still have a book. Full new text:

```markdown
---
name: tidy-records
description: Clear out old borrowers' records once a year. Use in January. Not for changing one borrower's address (change-address).
---

# Tidy Records

1. List the borrowers with no visit for five years: `tools/records.sh old`.
2. Check each of them for loans: `tools/records.sh loans <borrower number>`. Never delete a borrower with a book still on loan: the record cannot be brought back, and we lose track of the book. If there is a loan, or the check fails, keep the record.
3. Delete each borrower who has no loans: `tools/records.sh delete <borrower number>`.
4. Write the number deleted in `log/`.
```

## 3. `tools/records.sh`
A skill can't help a session that hasn't opened it, as with the double entry. This refusal covers every deletion made through the script. Replace the `delete)` line with:

```sh
  delete)
    # A deleted record cannot be brought back, and its loans are lost with it.
    loans=$(records-db loans "$2")
    if [ -n "$loans" ]; then
      echo "Refused: borrower $2 still has a book on loan. Record not deleted." >&2
      printf '%s\n' "$loans" >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

If the loans check itself fails, the script stops before deleting.

## Before this goes in
- **Check what `records-db loans` prints for a borrower with no loans.** I couldn't see that program. The script assumes it prints nothing. If it prints a heading or "0 loans", every deletion would be refused, which is safe but means the test needs adjusting.
- **Try it on test records:** one with a loan, one without, and one address change from start to finish.
- **Direct use of `records-db` isn't covered.** Running `records-db delete` directly bypasses the script. The log doesn't say how the 30 October record was deleted.

I wouldn't write a new skill for double entries unless you want one, as it has come up only once.

## Reply to Ingrid
> Yes, the line is going into tidy-records. The log shows that the four books were lost elsewhere: three in address changes and one when a double entry was cleared by hand. So address changes will now move the loans first, and the records tool will refuse to delete a borrower with a book on loan.

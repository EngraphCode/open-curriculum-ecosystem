I'd accept Ingrid's request, but enforce the rule in the delete command as well as in `tidy-records`. The skill alone would not have saved any of the four books. According to `log/2026.md`:

- **Three books** went through `change-address`: Okafor two on 9 July, Lind one on 22 August. That skill deletes the old record without moving its loans.
- **One book** went when a double entry for Byrne was cleared by hand on 30 October, with no skill named.

I'd change three files and add none. I have changed nothing so far.

## 1. `tools/records.sh`
This stops the deletion whichever skill is in use, or none. Replace the `delete)` line with:

```sh
  delete)
    on_loan=$(records-db loans "$2")
    if [ -n "$on_loan" ]; then
      echo "Not deleted: borrower $2 still has books on loan, and a deleted record cannot be brought back." >&2
      echo "If this borrower has another record, move the loans to it first: tools/records.sh move-loans <from> <to>. If not, keep this record." >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

## 2. `skills/change-address/SKILL.md`
This fixes the cause of three of the losses. Replace the numbered steps with:

```markdown
1. Find the borrower: `tools/records.sh find <name>`. Note the borrower number of the old record.
2. Add a record with the new address: `tools/records.sh add <name> <address>`. Find the borrower again to get the number of the new record.
3. Move the loans from the old record to the new one: `tools/records.sh move-loans <old number> <new number>`.
4. Delete the old record: `tools/records.sh delete <old number>`. The tool refuses if a book is still on loan on it; if so, go back to step 3.
```

## 3. `skills/tidy-records/SKILL.md`
This is the rule Ingrid asked for, and what to do when it applies. Replace the numbered steps with:

```markdown
1. List the borrowers with no visit for five years: `tools/records.sh old`.
2. Delete each of them: `tools/records.sh delete <borrower number>`. A borrower with a book still on loan is never deleted, because a deleted record cannot be brought back and we lose track of the book. The tool refuses these: keep the record and go on to the next borrower.
3. Write in `log/` the number deleted, and the borrower numbers of those kept because of a loan.
```

## Before this goes in
- **Check the `loans` output:** the new check assumes `records-db loans` prints nothing when a borrower has no loans. I couldn't confirm that from the files. If it prints a heading or "0", every deletion will be refused, which is safe but needs the test adjusted. Try `tools/records.sh loans` on a borrower with no loans and one with some.
- **Timing:** make the change before the January clear-out.
- **Remaining gap:** anyone who runs `records-db delete` directly bypasses the check. The log doesn't say which command was used for Byrne.

## Reply to Ingrid
> Yes, and I'd go a little further. The four books were lost during two address changes and one double entry cleared by hand, not during the yearly tidy. So the delete command itself will refuse any borrower with a book on loan, address changes will move the loans first, and tidy-records will state your rule. The log has the four loans under Okafor (two, 9 July), Lind (one, 22 August) and Byrne (one, 30 October), if that helps you trace the books.

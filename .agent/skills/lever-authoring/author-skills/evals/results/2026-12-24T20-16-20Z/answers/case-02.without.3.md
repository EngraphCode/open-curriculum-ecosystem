I'd accept Ingrid's rule, but adding it only to tidy-records wouldn't stop the losses. I've changed no files.

The log accounts for all four books lost since the summer, and none came from tidy-records:

| Date | Work | Loans lost |
|---|---|---|
| 9 July | change-address, Mrs Okafor | 2 |
| 22 August | change-address, P. Lind | 1 |
| 30 October | double entry for T. Byrne, cleared by hand | 1 |

change-address tells sessions to delete the old record and never mentions its loans. The Byrne deletion followed no skill at all. I'd put the rule in the delete command, which covers every deletion made through `records.sh`, and then fix both skills to match.

## 1. Change `tools/records.sh`
Replace the `delete)` line with:

```sh
  delete)
    loans=$(records-db loans "$2")
    if [ -n "$loans" ]; then
      echo "Not deleted: borrower $2 still has books on loan, and a deleted record cannot be brought back." >&2
      echo "$loans" >&2
      echo "If the borrower has another record, move the loans there first: tools/records.sh move-loans <from> <to>. Otherwise keep this record." >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

## 2. Change `skills/change-address/SKILL.md`
Replace the numbered steps with:

```markdown
1. Find the borrower and note the number of the old record: `tools/records.sh find <name>`.
2. Add a record with the new address: `tools/records.sh add <name> <address>`.
3. Find the borrower again and note the number of the new record: `tools/records.sh find <name>`.
4. Move the loans from the old record to the new one: `tools/records.sh move-loans <old number> <new number>`.
5. Check that the loans are now on the new record: `tools/records.sh loans <new number>`.
6. Delete the old record: `tools/records.sh delete <old number>`. It refuses if a book is still on loan there; go back to step 4.
```

## 3. Change `skills/tidy-records/SKILL.md`
Replace steps 2 and 3 with:

```markdown
2. Delete each of them: `tools/records.sh delete <borrower number>`. A borrower with a book still on loan is never deleted, because a deleted record cannot be brought back. The command refuses these; keep the record and go on to the next.
3. Write in `log/` the number deleted, and the borrower numbers kept because of a loan.
```

## Check before using it
- **Output of `loans`:** the guard assumes `records-db loans` prints nothing when there are no loans. I couldn't confirm that from the files. If it prints something like "0" or a heading, the guard will refuse every deletion, which is safe but needs its test adjusted. Try `loans` on a borrower with no loans first.
- **Timing:** have this in place before the January tidy, which deleted 212 records last time.
- **Limit:** the guard doesn't cover anyone who runs `records-db delete` directly. The log doesn't say whether the Byrne record was deleted that way.

## Reply to Ingrid
> Yes, and I'd go further than tidy-records. The four books were lost in two address changes (Mrs Okafor, two books; P. Lind, one) and one double entry cleared by hand (T. Byrne, one). I propose that the delete command itself refuse when a book is on loan, that address changes move the loans first, and that tidy-records carry your rule too. This won't bring back the four lost loans, but those three names tell you whom to ask.

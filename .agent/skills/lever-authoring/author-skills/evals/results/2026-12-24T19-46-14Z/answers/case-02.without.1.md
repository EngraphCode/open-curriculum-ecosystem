I'd accept Ingrid's rule but put it in the delete command, not only in tidy-records. I haven't changed or run anything.

**Why not tidy-records alone:** the log accounts for all four lost books, and none came from tidy-records, which last ran on 14 January.
- **9 July, change-address:** two loans were on the deleted record.
- **22 August, change-address:** one loan.
- **30 October, a double entry cleared by hand:** one loan.

change-address causes this because it deletes the old record without moving the loans. A check in `tools/records.sh` covers both skills, and also deletions by hand that use the tool.

I would change three files and add none.

## 1. `tools/records.sh`

Replace the `delete)` line with:

```sh
  delete)
    # A deleted record cannot be brought back, and its loans are lost with it.
    on_loan=$(records-db loans "$2")
    if [ -n "$on_loan" ]; then
      echo "Not deleted: borrower $2 still has books on loan:" >&2
      echo "$on_loan" >&2
      echo "If the borrower has another record, move the loans to it first: tools/records.sh move-loans <from> <to>. Otherwise keep this record." >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

## 2. `skills/change-address/SKILL.md`

Replace the numbered steps with:

```markdown
1. Find the borrower: `tools/records.sh find <name>`. Note the borrower number of the old record.
2. Add a record with the new address: `tools/records.sh add <name> <address>`.
3. Find the borrower again and note the borrower number of the new record.
4. Move the loans to the new record: `tools/records.sh move-loans <old number> <new number>`.
5. Delete the old record: `tools/records.sh delete <old number>`. The tool refuses if any loan is still on it; if so, go back to step 4.
```

## 3. `skills/tidy-records/SKILL.md`

Replace steps 2 and 3 with:

```markdown
2. Delete each of them: `tools/records.sh delete <borrower number>`. The tool refuses if the borrower still has a book on loan. Keep that record and go on to the next.
3. Write in `log/` the number deleted, and the borrower numbers of the records kept because of a loan.
```

## Check before this goes live
`records-db` isn't in the folder, so I couldn't see what `loans` prints for a borrower with no loans. The check assumes it prints nothing. If it prints something like "0 loans", every deletion would be refused. That loses no data, but the test would need adjusting. Run `tools/records.sh loans` on a borrower with no loans to find out, ideally before the January clear-out.

## Reply to Ingrid

> Your rule will apply to every deletion made with our records tool, not only in tidy-records. The four books were lost in two address changes (Mrs Okafor, two books; P. Lind, one) and one double entry cleared by hand (T. Byrne, one). Address changes will now move the loans to the new record before the old one is deleted. This doesn't restore the four lost loans, but those names tell you whom to ask.

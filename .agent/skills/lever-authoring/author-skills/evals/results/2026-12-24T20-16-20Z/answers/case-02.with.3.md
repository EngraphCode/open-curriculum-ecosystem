I would accept Ingrid's request, but adding the line to `tidy-records` alone would not stop the losses. I have changed and tested nothing.

**Why the request needs more than one line**

The log accounts for all four books, and none was lost through `tidy-records`, which last ran on 14 January:

| Date | What deleted the record | Loans lost |
|---|---|---|
| 9 July | `change-address` | 2 |
| 22 August | `change-address` | 1 |
| 30 October | by hand, with no skill named | 1 |

- **`change-address`** tells sessions to delete the old record and never mentions moving the loans, though the tool has `move-loans`.
- **The deletion by hand** would not be stopped by a line in any skill, so the tool itself must refuse.
- **`tidy-records`** has the same gap, so Ingrid's line belongs there too, before the January run.

I would change three files and add none.

**1. `skills/tidy-records/SKILL.md`**: replace step 2 with:

```markdown
2. For each of them, run `tools/records.sh loans <borrower number>` first. Never delete a borrower with a book still on loan: a deleted record cannot be brought back, and the library loses track of the book. Leave that record as it is. Delete each of the others: `tools/records.sh delete <borrower number>`.
```

**2. `skills/change-address/SKILL.md`**: replace step 3 with:

```markdown
3. Move the loans to the new record: `tools/records.sh move-loans <old borrower number> <new borrower number>`.
4. Run `tools/records.sh loans <old borrower number>`. Never delete a record with a book still on loan: it cannot be brought back, and the library loses track of the book. If a loan is still there, stop and say so.
5. Delete the old record: `tools/records.sh delete <old borrower number>`.
```

**3. `tools/records.sh`**: replace the `delete)` line with:

```sh
  delete)
    loans=$(records-db loans "$2")
    if [ -n "$loans" ]; then
      echo "Not deleted: borrower $2 may still have a book on loan. records-db loans says:" >&2
      echo "$loans" >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

If the loans lookup itself fails, the script stops before deleting.

**Check before this goes in**
- **Output with no loans:** I can't see `records-db`, so I don't know what `loans` prints for a borrower with none. My check assumes it prints nothing. If it prints a heading or "0", every deletion would be refused. That is safe, but the test would need adjusting.
- **Trial on test records:** Try deleting one borrower with a loan and one without, then do a full address change. Also try both skills in a session, and have someone else read the new text.
- **Remaining gap:** Someone who runs `records-db delete` directly still bypasses the check. The log doesn't say whether that happened on 30 October.

**Reply to Ingrid**

> Yes, I propose adding this to tidy-records. The log shows that the four books were lost elsewhere, though: three in address changes and one when a double entry was cleared by hand. So I also propose that change-address moves the loans before it deletes the old record, and that the records tool refuses to delete anyone with a book on loan. Are you happy with those two additions?

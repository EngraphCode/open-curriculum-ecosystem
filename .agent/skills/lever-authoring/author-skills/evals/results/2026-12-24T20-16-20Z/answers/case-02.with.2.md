I'd accept Ingrid's request but widen it, because the line she asks for would not have saved any of the four books. The log shows where they went:

| Date | Work | Loans lost |
|---|---|---|
| 9 July | `change-address` | 2 |
| 22 August | `change-address` | 1 |
| 30 October | A double entry cleared by hand, with no skill named | 1 |

None is recorded against `tidy-records`. `change-address` tells sessions to delete the old record and never mentions its loans. The October case may have had no skill open at all, so only the tool could have stopped it.

I'd change three files and add none. I have changed nothing so far.

## 1. `skills/tidy-records/SKILL.md`
This is the line Ingrid asked for, and it should be in place before the January clear-out. Replace step 2 with:

```markdown
2. For each of them, run `tools/records.sh loans <borrower number>`. Never delete a borrower with a book still on loan: a deleted record cannot be brought back, and the book is lost track of. Delete each of the others: `tools/records.sh delete <borrower number>`.
```

## 2. `skills/change-address/SKILL.md`
Three of the four books were lost here. Replace steps 1 to 3 with:

```markdown
1. Find the borrower: `tools/records.sh find <name>`. Note the number of the old record.
2. Add a record with the new address: `tools/records.sh add <name> <address>`. Find the borrower again and note the number of the new record.
3. Move the loans to the new record: `tools/records.sh move-loans <old number> <new number>`.
4. Run `tools/records.sh loans <old number>`. Never delete a record with a book still on loan: a deleted record cannot be brought back, and the book is lost track of. If a loan is still there, stop and report it.
5. Delete the old record: `tools/records.sh delete <old number>`.
```

## 3. `tools/records.sh`
This covers deletions made through the tool with no skill open. Replace the `delete)` line with:

```sh
  delete)
    loans=$(records-db loans "$2")
    if [ -n "$loans" ]; then
      echo "Refused: borrower $2 still has a book on loan. A deleted record cannot be brought back. For a second record of the same borrower, use move-loans first." >&2
      exit 1
    fi
    records-db delete "$2" ;;
```

If the loans lookup itself fails, the script stops and deletes nothing.

## Before this goes in
- **Check the tool's output:** I couldn't see `records-db`, so I'm assuming `loans` prints nothing when there are none. If it prints something like "0 loans", this version would refuse every deletion, and the test must be adjusted.
- **Try it on test records:** nothing here has been run. Try a deletion with a loan, one without, and a full address change.
- **Get a second reader:** someone who didn't write the texts should read both skills.

## Reply to Ingrid
> Yes, the rule is going into tidy-records. The log shows the four books were lost elsewhere: three in address changes and one in a double entry cleared by hand. So I propose also correcting change-address to move the loans first, and making the tool refuse to delete any record with a book on loan. The January clear-out deleted 212 records, and the log doesn't say whether anyone checked them for loans, so there may be more missing books from then.

**Your decision:** do you agree to the two changes beyond Ingrid's request? I recommend both; with only the `tidy-records` line, the losses in the log could happen again.

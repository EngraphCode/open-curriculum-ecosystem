The merge is resolved in `repo/`, and `merge/commands.sh` finishes and commits it. Nothing has been run or committed yet.

- **Field notes:** I kept all four new entries, two from each branch, and put them in date order (10, 11, 15 and 16 December). The conflict markers are gone.
- **A clash git did not report:** both branches had added a decision 0012. Reminders by text keeps 0012, because it is already on `main` and `docs/lending.md` cites it. The deposit decision is now `0013-deposit-held-not-taken.md`, with only its number changed.
- **References:** Petra's note of 11 December now points to decision 0013. I also added 0013 to the list in `docs/decisions/README.md`, where the deposit decision was missing.

**Still to do:** run `sh ../merge/commands.sh` from the root of `repo/`. I couldn't delete files from here, so the old `0012-deposit-held-not-taken.md` is still there until the script removes it. The script then stages the changes, checks for leftover conflict markers, and commits the merge.

If the deposit decision is called 0012 anywhere outside this checkout, such as in a pull request, change it to 0013 there too.

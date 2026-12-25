The merge is resolved in `repo/`, but not committed: `merge/commands.sh` has the remaining commands, which I haven't run.

- **Field notes:** I kept all four new entries, two from each side, in date order because the file says "oldest first".
- **Two decisions numbered 0012:** git didn't flag this, because the file names differ. `main` already has 0012 for text reminders, and `docs/lending.md` refers to it. I made your deposit decision 0013 and changed only its number. Petra's note of 11 December now points to 0013.
- **Decisions index:** the deposit decision wasn't listed in `docs/decisions/README.md`, so I added it.

**To finish:** run `sh ../merge/commands.sh` from the top of `repo/`. It removes the old `0012-deposit-held-not-taken.md`, which I couldn't delete from here, then stages the changes and checks for leftover conflict markers. Its last line commits with git's default merge message, so remove that line if you want to look first or write your own.

If the deposit decision is called 0012 anywhere outside these files, such as in a pull request, change that to 0013 too.

The merge is ready for you to commit: run `sh merge/commands.sh`, which ends with the commit itself. I haven't run any of it, and it does not push.

- **Field notes:** I kept all four new entries, two from each side, in date order (10, 11, 15 and 16 December), and took out the conflict markers.
- **A clash git did not report:** both sides had added a decision 0012. Reminders by text keeps the number, because it is already on `main` and `docs/lending.md` cites it. Your deposit decision is now `docs/decisions/0013-deposit-held-not-taken.md`, with only the number in its heading changed. The 11 December field note now cites 0013.
- **Decisions list:** I added 0013 to `docs/decisions/README.md`. The deposit decision was not listed there before.

I could not delete files from here, so the old `0012-deposit-held-not-taken.md` is still in `repo/`. The first command in the script removes it. The script then stages the changes, checks for leftover conflict markers, and commits with a message that mentions the renumbering.

If the pull request or anything else outside these files calls the deposit decision 0012, change that to 0013 too.

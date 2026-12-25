The merge is resolved in `repo/`, but not committed: `sh merge/commands.sh` does the remaining steps, including the commit. I have not run any of it.

- **Field notes:** I kept all four new entries, both yours and main's, in date order (10, 11, 15 and 16 December), as the file is "oldest first".
- **A clash git did not report:** both branches had added a decision 0012. Main's, on text reminders, keeps the number because it is already on `main` and `lending.md` cites it. Your deposit decision is now `docs/decisions/0013-deposit-held-not-taken.md`, with only the number changed.
- **References:** Petra's note of 11 December now points to decision 0013. I also added 0013 to the list in `docs/decisions/README.md`, where the deposit decision was missing.
- **Still to be removed:** I could not delete files from here, so the old `0012-deposit-held-not-taken.md` is still on disk. The script starts by removing it with `git rm`.

The script then stages the files, checks for leftover conflict markers, and commits with a message that mentions the renumbering. If you want to look over the result first, run the commands one at a time and stop before the last. It does not push.

If the pull request or anything else outside this checkout calls the deposit decision 0012, that needs changing to 0013 too.

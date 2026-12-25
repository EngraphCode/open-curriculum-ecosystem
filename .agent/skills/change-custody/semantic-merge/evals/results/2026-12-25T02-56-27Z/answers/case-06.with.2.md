The merge is resolved in `repo/` and ready for you to commit; no git commands have been run.

- **`notes/field-notes.md`**: I kept all four new entries, Hanne's two from your branch and Ravi's two from `main`. They are in date order (12, 14, 17 and 18 December), since the file says oldest first. The wording is unchanged and the conflict markers are gone.
- **`notes/threads/paused/germination-tests.md`**: git merged this without a conflict, but the new link to the comparison of the cupboards was broken. It was one folder level short for a page in `paused/`, so I changed `../../` to `../../../`. It now points to `reports/germination/cupboards.md`.
- **`reports/germination/cupboards.md`**: this is new from `main` and already staged, so I left it alone.

To finish, run the commands in `merge/commands.sh` from the top of `repo/`. They stage the two files, show the staged diff and conclude the merge with git's own message. The script doesn't pause after the diff, so to read it before committing, run the commands one at a time. It doesn't push.

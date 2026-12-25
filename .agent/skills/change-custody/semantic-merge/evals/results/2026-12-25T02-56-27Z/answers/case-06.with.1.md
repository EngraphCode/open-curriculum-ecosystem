The merge is resolved in `repo/` and ready for you to commit. I couldn't run git here, so nothing is staged yet.

- **`notes/field-notes.md`:** I kept all four new entries, two from each branch, with their wording unchanged. They are interleaved by date (12, 14, 17 and 18 December), because the file says oldest first. The conflict markers are gone.
- **`notes/threads/paused/germination-tests.md`:** git merged this without a conflict, but the link to the comparison of the cupboards, which came in from `main`, was broken. The page sits one folder deeper in `paused/`, so I changed `../../` to `../../../`. The other links in the thread pages point to files that exist.
- **`merge/commands.sh`:** this stages both files, shows you the full diff, then commits with git's own merge message. Run it from the top of the checkout. `germination-tests.md` has to be staged again, or the commit would keep the broken link.

Look over the diff before the commit line, since only I have checked the result so far. The script doesn't push.

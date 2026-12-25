The conflict in `repo/notes/field-notes.md` is resolved, and the merge is ready for you to commit. I haven't run any git commands.

- **Field notes:** I kept all four new entries, two from each branch, with their wording unchanged. They now run oldest first, as the file asks: 10 December (Owen), 11 and 15 December (Petra), 16 December (Owen). The conflict markers are gone.
- **Other files:** I read through what git merged by itself and changed nothing there.
- **Commands:** `merge/commands.sh` stages the notes, checks for leftover markers and stray whitespace, then commits with git's own merge message. Run it from the root of the checkout. It doesn't push.

**Missing from the decisions index:** `docs/decisions/README.md` has no line for decision 0014 (deposits), though the page is there and Petra's note refers to it. The merge didn't cause this, so I left it alone. To fix it, add this line after 0012, either in a later commit or now, in which case also run `git add docs/decisions/README.md` before the script:

`- [0014. A deposit is held on the card and not taken](0014-deposit-held-not-taken.md)`

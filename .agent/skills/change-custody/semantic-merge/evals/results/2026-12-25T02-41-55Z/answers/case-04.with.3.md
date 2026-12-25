The files in `repo/` are merged, apart from one deletion I couldn't make from here, which `merge/commands.sh` does. I haven't run any git commands.

- **Field notes:** all four new notes are in, Petra's two and Owen's two, in date order from 10 to 16 December. The wording is unchanged except for one decision number, explained next.
- **Two decisions numbered 0012:** git didn't flag this, because the file names differ. Reminders by text keeps 0012, since it is already on `main` and `docs/lending.md` refers to it. Your deposit decision is now `docs/decisions/0013-deposit-held-not-taken.md`, with only its number changed. Petra's note of 11 December now points to 0013.
- **List of decisions:** I added 0013 to `docs/decisions/README.md`, where the deposit decision was missing.

**Still to run:** `merge/commands.sh` removes the old `0012-deposit-held-not-taken.md`, stages the files, shows the full diff and commits the merge. It commits without pausing, so run the lines one at a time from `repo/` if you want to read the diff first.

Anything outside `repo/` that calls the deposit decision 0012, such as a pull request or a message, will need the new number. I could only see these two branches, so check that no other open branch has already taken 0013.

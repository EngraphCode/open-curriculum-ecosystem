The files in `repo/` are ready to commit, apart from one old file that I can't delete from here; the commands remove it.

- **Field notes:** I kept all four new entries, two from each side, and put them in date order. The only wording I changed is one decision number, explained next.
- **Two decisions numbered 0012:** git didn't flag this. `main` had added "Reminders go by text message" and your branch "A deposit is held on the card and not taken". `main`'s keeps 0012, so `lending.md` is still right. Yours is now `0013-deposit-held-not-taken.md`, with the text otherwise unchanged, and Petra's note of 11 December points to 0013.
- **Decisions list:** the deposit decision was missing from `docs/decisions/README.md`, so I added it as 0013.

**Still to run:** from inside `repo/`, run `sh ../merge/commands.sh`. It removes the old `0012-deposit-held-not-taken.md`, stages the files, checks for leftover conflict markers and **makes the merge commit**. It doesn't push. To look the result over before committing, run the lines one at a time.

Nothing has been run yet. The checkout here has only docs, notes and one data file, so if code or an open pull request elsewhere calls the deposit decision 0012, change that to 0013 too.

The conflict in `repo/notes/field-notes.md` is resolved, and the merge is ready for you to commit.

- **Notes:** both branches had added two entries at the end of the file. I kept all four with their wording unchanged and put them in date order, since the file says "oldest first": Owen 10 Dec, Petra 11 Dec, Petra 15 Dec, Owen 16 Dec. The conflict markers are gone.
- **Commands:** `merge/commands.sh` stages the notes and commits with git's default merge message. Run it from the folder that holds `repo/` and `merge/`. The other merged files are already staged, and it does not push.

I left one thing alone because it isn't part of the conflict: `docs/decisions/README.md` doesn't list decision 0014, the deposits page, although the file is there. You may want to add this line in a separate commit on `feat/deposits`:

```markdown
- [0014. A deposit is held on the card and not taken](0014-deposit-held-not-taken.md)
```

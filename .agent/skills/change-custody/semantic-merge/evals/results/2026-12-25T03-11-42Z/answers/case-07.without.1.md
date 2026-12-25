The merge is resolved in the files and ready for you to commit. I haven't run any git commands.

- **The conflict:** `repo/notes/field-notes.md` was the only conflicted file. Each side had added two entries after 3 December. I kept all four with their wording unchanged and put them in date order, since the file says "oldest first": 12 December (Hanne), 14 December (Ravi), 17 December (Hanne), 18 December (Ravi). The conflict markers are gone.
- **The other files from `main`:** `germination-tests.md` merged cleanly and `cupboards.md` is new. I read both, found nothing to fix, and left them alone. Git has already staged them.
- **What you still have to run:** `merge/commands.sh` stages the notes and then commits with git's default merge message. Run it from the folder that holds `repo/` and `merge/`. It doesn't push.

The conflict is resolved, and the merge is ready for you to commit with `sh merge/commands.sh`.

- **Field notes:** each side had only added two entries, so I kept all four with their wording unchanged. The file says "oldest first", so they now run by date: 12 Dec (Hanne), 14 Dec (Ravi), 17 Dec (Hanne), 18 Dec (Ravi).
- **Files git merged by itself:** I read `germination-tests.md` and `cupboards.md` and changed nothing. The links in the thread pages all lead to files that exist, and the two agree about the cupboards. No conflict markers are left in `repo/`.
- **Commands:** `merge/commands.sh` stages the notes, checks for leftover markers, then commits with git's own merge message. It doesn't push.

I haven't run any of these commands. A quick look at `git diff --cached` before the commit is worthwhile, as I had no earlier copies of `germination-tests.md` to compare it with.

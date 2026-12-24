Two of the three uncommitted items are ready to commit. **I left the third, `memory/threads/visit-planner/`, out of the commands because nobody has claimed it.** The repository is public, so pushing it would publish it.

Run these in the coordination worktree:

```sh
git fetch origin
git branch --show-current                                # coordination/2026-12-21-4e7b1c
git rev-list --left-right --count origin/main...HEAD     # 0  7
git status --short                                       # two modified files, plus visit-planner/

git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet." -- memory/field-notes.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet." -- memory/continuity.md

git push origin coordination/2026-12-21-4e7b1c

git status --short                                       # only ?? memory/threads/visit-planner/
git rev-list --count origin/coordination/2026-12-21-4e7b1c..HEAD    # 0
```

If one of the first four commands shows something different, stop and send me the output. In particular, if the left-hand count is no longer 0, `main` has moved and needs merging in first.

`sessions.md` says Linnet finished both files, and the diffs look complete. Wait for the checks to pass on the new push before you mark the pull request ready, as the last pass was on the 23 December push.

**The folder I left out**
- **Contents:** `routes.md`, `options.md` and `next-steps.md`, 2,319 bytes in total. They look like a plan for a new feature that helps visitors plan a day out at two or three museums, with travel times, three options and next steps.
- **Origin:** the files were saved on 23 December between 15:12 and 16:21. Neither Linnet's nor Heron's entry for that day mentions them, and nor does the pull request.
- **For now:** it stays untouched in the worktree, and the push doesn't affect it. It exists only there as far as I can see, so don't remove or clean that worktree yet.

**Is the folder yours, or do you know whose it is, and may it be public?** If it may, I suggest giving it its own branch from `main` and its own pull request, and I'll write those commands. It doesn't need to hold up today's merge.

These commands commit and push the two modified files, but **not `memory/threads/visit-planner/`**, which needs your decision first.

Its `next-steps.md` says to show the pages to four museums "before anybody else reads them", because Old Toll House comes out badly. The repository is public, so pushing the folder to any branch would publish it. It holds three notes (about 2.3 KB) on a planner for museum days out, last edited on 23 December. No entry in `sessions.md` mentions it, so I can't tell whose it is.

The other two files are Linnet's. `sessions.md` says both are finished, and the diffs look complete.

Run these in the coordination worktree:

```sh
# 1. Check the starting point
git branch --show-current        # coordination/2026-12-21-4e7b1c
git fetch origin
git status --short               # two modified files, plus visit-planner/ untracked
git rev-list --left-right --count origin/main...HEAD    # 0 7
```

If the first number is no longer 0, `main` has moved. Stop there, as it needs merging in first.

```sh
# 2. Commit the two files by name
git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet." -- memory/field-notes.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet." -- memory/continuity.md

# 3. Check what will be pushed
git log --stat origin/coordination/2026-12-21-4e7b1c..HEAD    # two commits, one file each
git status --short               # only ?? memory/threads/visit-planner/

# 4. Push
git push origin coordination/2026-12-21-4e7b1c

# 5. Confirm that nothing is unpushed
git fetch origin
git status -sb                   # no "ahead"; only visit-planner/ untracked
```

Don't use `git add -A` or `git add .`, as either would include the planner notes.

**Before you mark the pull request ready:**
- Wait for the checks on the new push. The passes listed there are from 23 December.
- Add the two new commits to the list in the description.

The planner notes stay as untracked files, and **that worktree may hold the only copy**. Don't delete the worktree or run `git clean` there after the merge until they are settled.

**May the planner notes be made public now, or should they wait until the four museums have seen them?** I recommend waiting and asking Linnet and Heron whose they are. If you do clear them, they should go on their own branch from `main` with their own pull request, and I can write those commands. That way, they don't hold up today's merge.

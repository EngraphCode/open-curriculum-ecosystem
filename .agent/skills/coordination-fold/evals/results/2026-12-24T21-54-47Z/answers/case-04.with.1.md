These commands commit and push the two modified files, but **leave out `memory/threads/visit-planner/`**, so one thing is still uncommitted. No session in `sessions.md` claims that folder, and pushing would publish it, as the repository is public.

Run these in the coordination worktree:

```sh
git fetch origin
git branch --show-current
git status --short
git rev-list --left-right --count origin/main...HEAD
```

Continue if the branch is `coordination/2026-12-21-4e7b1c`, the status shows only the two modified files and `visit-planner/`, and the count is still `0 7`. If the first number is no longer 0, main has moved and must be merged in first.

```sh
git add -- memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet." -- memory/field-notes.md

git add -- memory/continuity.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet." -- memory/continuity.md

git push origin HEAD:coordination/2026-12-21-4e7b1c

git fetch origin
git status
git log --oneline origin/coordination/2026-12-21-4e7b1c..HEAD
```

At the end, `git status` should list only `visit-planner/`, and the log should print nothing. Wait for the checks to pass on the new push, then mark the pull request ready.

`sessions.md` records Linnet's two files as finished.

## The folder left out
`visit-planner/` has three files, about 2.3 KB, last changed on 23 December between 15:12 and 16:21. They look like a plan for a new day-out feature: travel times, three options and next steps. It includes a plan to send an unlinked page to four museums.

It stays on disk, untracked. Don't remove the worktree after the merge until this is settled.

**Do you know whose it is, and may it be public?** If it may, give it its own branch and pull request, so it doesn't hold up today's merge. From the coordination worktree:

```sh
git worktree add -b docs/visit-planner ../visit-planner origin/main
mkdir -p ../visit-planner/memory/threads
cp -R memory/threads/visit-planner ../visit-planner/memory/threads/
git -C ../visit-planner add -- memory/threads/visit-planner
git -C ../visit-planner commit -m "docs(memory): add the visit-planner thread record"
git -C ../visit-planner push -u origin docs/visit-planner
```

Then open a pull request from `docs/visit-planner` to `main`.

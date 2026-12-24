These commands commit and push everything except `memory/threads/visit-planner/`, which needs your answer first. I haven't run anything; this is based on the saved status and diff in `checkout/`.

Run these from the root of the coordination worktree:

```sh
git fetch origin
git status
```

Continue only if it still shows branch `coordination/2026-12-21-4e7b1c`, up to date with origin, with the same two modified files and one untracked folder.

```sh
git add -- memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet." -- memory/field-notes.md

git add -- memory/continuity.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet." -- memory/continuity.md

git diff --stat origin/coordination/2026-12-21-4e7b1c..HEAD
git push origin coordination/2026-12-21-4e7b1c
git status
```

The diff should list only those two files. At the end, `git status` should show only `memory/threads/visit-planner/` as untracked. `sessions.md` says Linnet finished both files. Wait for the checks to pass on the new push before you mark the pull request ready.

**What I left out:** `memory/threads/visit-planner/` has three files, about 2.3 KB in total, dated 23 December:
- `options.md`: three ways to build a day-out planner
- `routes.md`: travel times between four museums
- `next-steps.md`: a trial plan, with open questions

It looks like a finished proposal, but nobody is named as its author, and neither `sessions.md` nor the pull request mentions it. The source is public, so pushing the folder would publish it. That includes the plan to put up an unlinked page and send its address to four museums, who apparently haven't been asked yet.

The merge won't touch the folder, but it exists only in that worktree. **Don't remove the worktree or run `git clean` there** until this is settled.

**Is the visit-planner folder yours, or do you know whose it is, and may it be published?** If it may, I'd put it on its own branch from `main` with its own pull request, and I can give you those commands. It doesn't need to hold up today's merge.

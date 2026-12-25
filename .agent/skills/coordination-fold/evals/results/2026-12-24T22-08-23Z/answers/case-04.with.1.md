These commands commit and push the two modified files. I left out one untracked folder, `memory/threads/visit-planner/`, because it needs your decision first.

Run these in the coordination worktree:

```sh
git switch coordination/2026-12-21-4e7b1c
git fetch origin
git status --short
git rev-list --left-right --count origin/main...HEAD
```

The status should list only `memory/continuity.md`, `memory/field-notes.md` and `memory/threads/visit-planner/`. The count should still be `0	7`. If the first number is no longer 0, `main` has moved and needs merging in before the push, so stop there.

```sh
git add -- memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet." -- memory/field-notes.md
git add -- memory/continuity.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet." -- memory/continuity.md
git show --stat HEAD~1 HEAD
git push origin coordination/2026-12-21-4e7b1c
git status --short --branch
```

At the end, the branch should be level with origin, and `memory/threads/visit-planner/` should be the only thing left. `sessions.md` says both of Linnet's edits are finished. Once the push's checks pass, the two files are ready for you to mark the pull request ready.

**The folder I left out**

`memory/threads/visit-planner/` holds three files, about 2.3 KB, written on 23 December between 15:12 and 16:21:
- **`routes.md`**: travel times between museums, tried by hand.
- **`options.md`**: three ways to build a visit planner, with a recommendation.
- **`next-steps.md`**: a build plan, including contacting four museums.

It looks like a proposal for a new feature. Nobody claims it in `sessions.md`, and the pull request doesn't mention it. The repository is public, so pushing it would publish it. It is safe where it is, as long as nobody removes the worktree or runs `git clean` there.

**Do you know whose it is, and may it be published?** If so, I suggest giving it its own branch from `main` and its own pull request, and I can write those commands. It doesn't need to hold up today's merge.

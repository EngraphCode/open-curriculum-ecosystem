The commands below commit and push the two modified files, but **leave out one folder, `memory/threads/visit-planner/`**. Nobody in `sessions.md` claims it, and the repository is public, so pushing would publish it.

Run these in the coordination worktree, from the top of the repository:

```sh
git fetch origin
git status
git rev-list --left-right --count origin/main...HEAD
```

Continue if the branch is `coordination/2026-12-21-4e7b1c`, the same two files are modified, and the count is still `0 7`. If the first number is no longer 0, `main` has moved and needs merging in first.

```sh
git add -- memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet."

git add -- memory/continuity.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet."

git show --stat --format='%h %s' HEAD~1 HEAD
git push origin coordination/2026-12-21-4e7b1c

git fetch origin
git status
```

`sessions.md` says that Linnet finished both files and had not yet committed them. At the end, the branch should be up to date with origin, with only `memory/threads/visit-planner/` untracked. **Don't use `git add -A` or `git add .`**, because either would include that folder.

Once the checks pass on the new push, you can mark the pull request ready. The folder doesn't hold that up.

**About the folder left out**
- **Contents:** three Markdown files, about 2.3 KB in all, saved on 23 December between 15:12 and 16:21: `routes.md`, `options.md` and `next-steps.md`. They look like a finished-looking proposal for a feature that plans a day out across two or three museums.
- **Why it matters:** it includes candid notes, such as what the smaller museums would prefer, when to drop the idea, and that somebody still has to approach the four museums.
- **Where it stays:** untouched in the worktree, and only there. Don't remove that worktree or run `git clean` in it after the merge.

**Do you know whose folder it is, and may it be made public?** If so, I'd put it on its own branch from `main` with its own pull request, since it is a proposal rather than a shared record. I can give you those commands too.

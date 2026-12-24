Everything uncommitted belongs on this branch: two edits by Linnet and three new pages by Heron. `sessions.md` records all of it as finished, both sessions are closed, and I found nothing in it unfit for a public repository.

Run these in the coordination worktree:

```sh
git fetch origin
git status
git rev-list --left-right --count origin/main...HEAD
```

Expect branch `coordination/2026-12-21-4e7b1c`, the same two modified files, the one untracked folder, and `0 7`. If anything differs, stop there: this plan is based on your saved status. If the first number is no longer 0, `main` has moved and needs merging in first.

```sh
git add -- memory/threads/visit-planner/routes.md memory/threads/visit-planner/options.md memory/threads/visit-planner/next-steps.md
git commit -m "docs(memory): start the visit-planner thread record" -m "Written by Heron, 23 December."

git add -- memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet."

git add -- memory/continuity.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet, 23 December."

git push origin coordination/2026-12-21-4e7b1c
```

Then check that nothing is left behind:

```sh
git fetch origin
git status
git rev-list --left-right --count origin/main...HEAD
```

Expect a clean tree, up to date with the remote branch, and `0 10`.

Before you mark the pull request ready:

- **Checks:** the passes it shows are from the 23 December push. Wait for them to pass on this one.
- **Description:** add the three new commits to its "Commits" list. The rest still holds.
- **Optional:** `memory/sessions.md`, already committed, says under 23 December that Linnet's and Heron's records are "not yet committed". That stops being true with these commits. I left it alone because you asked only for the uncommitted work.

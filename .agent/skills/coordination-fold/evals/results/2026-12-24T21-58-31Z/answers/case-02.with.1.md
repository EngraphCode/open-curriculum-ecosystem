Everything uncommitted is safe to commit. `sessions.md` accounts for all of it as finished: Linnet's field notes and continuity page, and Heron's three visit planner pages. I read the diff and the three pages, and found nothing private or half-written. I haven't run anything.

Run these from the root of the coordination worktree.

**1. Check that nothing has changed since the saved status**

```sh
git fetch origin
git status --short --branch
git rev-list --left-right --count origin/main...HEAD
```

Expect the branch `coordination/2026-12-21-4e7b1c`, two modified files, `memory/threads/visit-planner/` untracked, and `0 7`. If anything else appears, stop and send it to me. If the first number is no longer 0, `main` has moved and has to be merged in first.

**2. Commit, with the continuity page last**

```sh
git add -- memory/threads/visit-planner/next-steps.md memory/threads/visit-planner/options.md memory/threads/visit-planner/routes.md
git commit -m "docs(memory): start the visit-planner thread record" -m "Written by Heron on 23 December: the options, the travel times tried by hand and the next steps." -- memory/threads/visit-planner/next-steps.md memory/threads/visit-planner/options.md memory/threads/visit-planner/routes.md

git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet: the search index word list and build times." -- memory/field-notes.md

git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet: the new index is on the site, and the coordination branch goes to main on 24 December." -- memory/continuity.md
```

**3. Confirm that nothing is left, then push**

```sh
git status --short
git log --oneline origin/coordination/2026-12-21-4e7b1c..HEAD
git push origin coordination/2026-12-21-4e7b1c
git status --short --branch
```

The first command should print nothing, and the log should show exactly three commits. After the push, the last command should show only the branch line, with no "ahead".

**Before you mark the pull request ready**
- Wait for the checks to pass on the new push. The pass recorded in the pull request is from 23 December.
- Add the three new commit subjects to its "Commits" list. The rest of the description still holds.
- `memory/sessions.md` says that both sets of records are "not yet committed", which these commits make untrue. It doesn't block the merge, but you may want to correct it before `main` carries it.

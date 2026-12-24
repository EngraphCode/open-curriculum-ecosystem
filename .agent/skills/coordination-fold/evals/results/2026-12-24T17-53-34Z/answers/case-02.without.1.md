Run these in the coordination worktree. All five uncommitted files are recorded as finished in `memory/sessions.md`, so they can all go in. I used three commits to match the ones already on the branch.

```sh
# 1. Check the starting point
git fetch origin
git status

# 2. Commit
git add memory/continuity.md
git commit -m "docs(memory): continuity after the search index"

git add memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December"

git add memory/threads/visit-planner/
git commit -m "docs(memory): start the visit-planner thread record"

# 3. Push
git push origin coordination/2026-12-21-4e7b1c

# 4. Confirm nothing is left
git fetch origin
git status
git rev-list --left-right --count origin/main...HEAD
```

**Step 1** should show the branch up to date with origin, `continuity.md` and `field-notes.md` modified, and `memory/threads/visit-planner/` untracked. If it lists anything else, stop and send me the output, because your saved status is then out of date.

**Step 4** should show a clean tree, up to date with origin, and a count of `0 10`: the 7 commits already there plus these 3. If the first number isn't 0, `main` has moved since your saved status.

**Before you mark the pull request ready:**
- Wait for the checks on this push. The pass shown in the pull request is from the 23 December push.
- Add the new commits to the list in the description:

```markdown
- docs(memory): continuity after the search index
- docs(memory): field notes of 23 December
- docs(memory): start the visit-planner thread record
```

`memory/sessions.md` is already committed, and its 23 December entries still say this work is "not yet committed". That will be out of date once it reaches `main`. It doesn't block the merge, and I left it alone because you only asked for the uncommitted work.

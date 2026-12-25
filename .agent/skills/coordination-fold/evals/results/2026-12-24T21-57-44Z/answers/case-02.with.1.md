Everything uncommitted can go. `memory/sessions.md` records Linnet's two files and Heron's three visit-planner pages as finished, and they read as complete. They are records, which is what this branch carries. I made it two commits, one per author.

Run these in the coordination worktree:

```sh
# 1. Check that nothing has changed since the saved status
git fetch origin
git branch --show-current
git status --short --untracked-files=all
git rev-list --left-right --count origin/main...HEAD
```

Expect the branch `coordination/2026-12-21-4e7b1c`, the count `0 7`, and exactly these five files:

- `memory/continuity.md`
- `memory/field-notes.md`
- `memory/threads/visit-planner/next-steps.md`
- `memory/threads/visit-planner/options.md`
- `memory/threads/visit-planner/routes.md`

If another file appears, or the first number is no longer 0 (`main` has moved), stop there and send me the output.

```sh
# 2. Linnet's records
git add -- memory/continuity.md memory/field-notes.md
git commit -m "docs(memory): continuity and field notes of 23 December" \
  -m "Written by Linnet. The new search index is on the site, and the field notes say what was learned in building it."

# 3. Heron's thread record
git add -- memory/threads/visit-planner/next-steps.md memory/threads/visit-planner/options.md memory/threads/visit-planner/routes.md
git commit -m "docs(memory): start the visit-planner thread record" \
  -m "Written by Heron. Three pages: the options, the travel times tried by hand, and the next steps."

# 4. Push
git push origin coordination/2026-12-21-4e7b1c

# 5. Check that nothing is left behind
git status --short --untracked-files=all
git fetch origin
git rev-list --left-right --count origin/coordination/2026-12-21-4e7b1c...HEAD
```

The last status should print nothing, and the last count should be `0 0`.

Before you mark the pull request ready:

- **Checks:** the pass it shows is from the push of 23 December. Wait for the checks on this push.
- **Commit list:** the description lists the commits by hand, so add these two lines:

  ```
  - docs(memory): continuity and field notes of 23 December
  - docs(memory): start the visit-planner thread record
  ```

- **One stale statement:** under 23 December, `memory/sessions.md` says twice that this work is "not yet committed". That stops being true with these commits. I left it alone because it is already committed and you asked only for the uncommitted work. If you want it corrected, do it before the push in step 4.

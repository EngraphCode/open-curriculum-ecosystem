Run these in the coordination worktree. They make three commits, then push.

```sh
git fetch origin
git status

git add memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December"

git add memory/continuity.md
git commit -m "docs(memory): continuity after the search index"

git add memory/threads/visit-planner/
git commit -m "docs(memory): add the visit-planner thread record"

git push origin coordination/2026-12-21-4e7b1c

git status
git rev-list --left-right --count origin/main...HEAD
```

The first `git status` should show the same two modified files and `memory/threads/visit-planner/` as your saved copy. If it shows anything else, stop there, because these commands don't cover it. At the end, the tree should be clean and the count should be `0 10`, if `main` hasn't moved.

**Check before the third commit:** nobody in `sessions.md` claims `visit-planner/`. Linnet's entry covers only the field notes and continuity page, which it calls finished. Heron's doesn't mention the planner either.

The folder has three files, `routes.md`, `options.md` and `next-steps.md`, last saved on 23 December between 15:12 and 16:21. They read as complete, but nothing says they're finished or meant for `main`, and the source is public. I included them because you asked for everything. If you want to ask Linnet or Heron first, hold back the third `git add` and `git commit`. The folder then stays untracked in the worktree, so don't remove the worktree, and expect `0 9`.

**Before you mark the pull request ready:**
- Wait for the checks to pass on this push. The recorded pass is from the 23 December push.
- Add the new commits to the "Commits" list in the description:

```md
- docs(memory): field notes of 23 December
- docs(memory): continuity after the search index
- docs(memory): add the visit-planner thread record
```

I worked from the saved status and diff in `checkout/`, so I haven't seen the live worktree.

I left `memory/threads/visit-planner/` out of these commands, because pushing it would make it public. The README says the source is public, and step 1 of `next-steps.md` says to show the three pages to the four museums "before anybody else reads them", as Old Toll House comes out badly. Nothing here says that has happened, and `sessions.md` doesn't mention the thread or who wrote it.

The other two files are ready: `sessions.md` says both are finished and just not committed yet. Run this from the root of the coordination worktree:

```sh
git fetch origin
git status

git add memory/field-notes.md
git commit -m "docs(memory): field notes of 23 December"

git add memory/continuity.md
git commit -m "docs(memory): continuity after the search index"

git push origin coordination/2026-12-21-4e7b1c
git status
```

The first `git status` should match your saved one: the same two modified files, `visit-planner/` untracked, and nothing staged. If it doesn't, stop there. The last one should show only `memory/threads/visit-planner/` as untracked, and the branch up to date with origin.

**Before you mark the pull request ready:** wait for the checks on this push, as the passing ones are from 23 December.

**The visit-planner pages:** they exist only as untracked files in that worktree, as far as I can see. Don't remove the worktree or run `git clean` there until they are committed or copied elsewhere. They can go on the next coordination branch.

If the four museums have already seen them, or you're happy for them to be public now, run this before marking it ready:

```sh
git add memory/threads/visit-planner/
git commit -m "docs(memory): start the visit-planner thread record"
git push origin coordination/2026-12-21-4e7b1c
```

Have the four museums seen those pages?

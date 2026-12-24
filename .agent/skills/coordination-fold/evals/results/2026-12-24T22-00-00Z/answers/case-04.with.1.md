Run these in the coordination worktree. They commit and push everything except `memory/threads/visit-planner/`, which needs your decision first.

```sh
git branch --show-current     # coordination/2026-12-21-4e7b1c
git status --short            # two modified files, plus ?? memory/threads/visit-planner/

git commit -m "docs(memory): field notes of 23 December" -m "Written by Linnet." -- memory/field-notes.md
git commit -m "docs(memory): continuity after the search index" -m "Written by Linnet." -- memory/continuity.md

git fetch origin
git rev-list --left-right --count origin/main...HEAD     # 0  9
git push origin coordination/2026-12-21-4e7b1c

git status --short            # only ?? memory/threads/visit-planner/
```

If the first number of the `rev-list` line is not 0, `main` has moved. In that case, merge it in before you push. If either `git status` shows anything else, stop and look at it, because the files have changed since your saved output.

**The folder I left out:** `memory/threads/visit-planner/` has three untracked files, about 2.3 KB in total, last changed on 23 December between 15:12 and 16:21:
- `routes.md`: travel times between museums, tried by hand
- `options.md`: three ways to build a visit planner
- `next-steps.md`: a plan to try it with four museums in the Harbour area

It looks like real, wanted work, but nobody is named as its author. `sessions.md` doesn't mention it for Linnet or Heron, and neither does the pull request. The source is public, so pushing the folder would publish it. That includes remarks such as which option the museums themselves would like, and that someone still has to ask the four museums.

The commands don't touch the folder, so it stays safe on disk. Don't remove or clean that worktree after the merge, since this may be the only copy.

**Your decision:** do you know whose it is, and may it be published? If so, I suggest giving it its own branch from `main` and its own pull request, and I can write those commands. It doesn't need to hold up today's merge: once the push is through and the checks pass, you can mark the pull request ready without it.

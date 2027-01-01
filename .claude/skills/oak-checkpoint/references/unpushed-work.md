# Work that may not be pushed

Cure a command that fails: it is no answer. Do not use `@{u}` or `origin/main..HEAD`: both mislead.

First run `git fetch origin` and `git remote set-head origin --auto`.

- **The ids differ:** `git log --oneline <remote id>..<branch>` lists what is at risk. What `<branch>..<remote id>` lists, another seat pushed: merge it in first.
- **No remote id:** all its commits are at risk.
- **It is safe after all** if `git merge-base --is-ancestor <branch> origin/HEAD` exits 0, or, where it landed by a squash, if the proof by content in [leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md#what-is-proven-goes) shows that its work is on the default branch.
- **A detached head:** run `git switch -c <branch>` there, unless `HEAD` passes the first test, or `git ls-remote origin` lists its id or a branch that `git branch -r --contains HEAD` names.

Push your own work that is meant to merge at once, with a draft pull request, by `pr-lifecycle`, phase 1. Your branch that is not meant to merge is not pushed: it goes by [leaving a worktree](../../../../.agent/skills/set-up-worktree-lane/references/leaving-a-worktree.md). Report another seat's branch to that seat; never commit, copy or push it without its yes or the owner's. Alarm the owner only after the remote confirms it.

Files outside `.agent/memory/` and `.agent/state/` that another session left uncommitted are not yours: do not commit, copy to a branch or push any of them, however near the deadline. Name them, with their place, to that session, and to the Coordinator, or the owner where there is none. Only a yes that you can quote, from that session or the owner, changes this; silence and a passed deadline are not a yes.

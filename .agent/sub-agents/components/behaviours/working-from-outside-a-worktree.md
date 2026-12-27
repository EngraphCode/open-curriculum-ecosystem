---
node: component
---

If another agent started you, `EnterWorktree` is refused to you, whatever the skill on worktrees says, and the shell goes back to the folder where you started after every call, in silence. So work from outside: give the whole path in every command (`git -C <path>`, `pnpm --dir <path>`, whole paths for files and scripts), and never rely on an earlier `cd`.

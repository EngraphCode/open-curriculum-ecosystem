---
node: component
---

If another agent started you, do not call `EnterWorktree`, whatever the skill on worktrees says. After every call the shell goes back, in silence, to the folder where you started. Unless that folder is a worktree made for you, work from outside: give the whole path in every command (`git -C <path>`, `pnpm --dir <path>`, whole paths for files), and never rely on an earlier `cd`. A script started by its whole path still runs in the folder where you started, and can change files there: run it as `( cd <path> && <command> )`, in one call.

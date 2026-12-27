# Set Up Worktree Lane: failure shapes

Part of [the `set-up-worktree-lane` skill](../SKILL.md). Read this when a commit, push or pnpm command fails in the worktree and the change does not explain it.

## Failure shapes this procedure exists to prevent

- **Attribution that resolves to nobody.** Read both names before the first commit, as step 2
  says. An agent's session holds both in the variables its settings give it, no `user.*` holds
  the bot's, and no worktree keeps a copy of its own, so a correction cannot be half-applied.
  Where the shared config is wrong (the app's id in the commit email, say) and some worktrees
  hold copies of their own, some are right and the rest broken, and nothing in git reports the
  split. The first sign can come days later and from outside, as a Vercel deployment warning:
  "Invalid git email address / No matching user / Vercel Account: Unavailable".
- **The contaminated base.** Cut from `origin/<base>`, as step 1 says. A branch that fresh mode
  makes from the principal's HEAD carries the coordination commits into the lane's pull request,
  which then has to be closed and made again.
- **The gate that blames the wrong thing.** If a gate blames formatting on a file you have just
  formatted, read the gate's own output before believing it: a hook's *nested* pnpm call can fail
  for an environment reason while the pre-commit gate reports "formatting issues" for a checker
  that never ran. One such reason: an inherited `COREPACK_ROOT` makes a standalone pnpm on `PATH`
  refuse the `packageManager` pin with `ERR_PNPM_BAD_PM_VERSION`; the cure is the operator's
  ([`shell-and-tooling-gotchas.md`](../../../../.agent/reference/shell-and-tooling-gotchas.md)).
- **The second pnpm store. Never re-point `PNPM_HOME` to make the gate run.** pnpm derives its
  store root from `PNPM_HOME` (`pnpm store path` proves it), so a re-pointed value silently
  creates a second store and rebinds every tree it installs into. Every default-env pnpm run in
  such a tree then demands a destructive modules purge
  (`ERR_PNPM_ABORTED_REMOVE_MODULES_DIR_NO_TTY`).
  - **Do not auto-confirm that purge with `CI=true`:** the owner has ruled that it is a bypass
    (2026-08-04).
  - **Read `pnpm store path` in the new tree and in the primary,** and surface a difference before
    any purge. The same error can appear with `PNPM_HOME` correct, in a worktree that another seat
    installed. The cause of that is still open: the bypass clears the error, and is not its cure.
    Once the owner has agreed, one install in the default environment binds the tree to the right
    store again.
  - **A wrong `PNPM_HOME` is an environment misconfiguration:** surface it to the owner and fix the
    value itself. Do not put one workaround on top of another, since each hides the other's cause,
    and trees bound to an accidental store can stop the writes of every seat, not only yours.

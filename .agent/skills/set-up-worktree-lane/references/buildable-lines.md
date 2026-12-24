# Set Up Worktree Lane: the three lines that make a worktree buildable

Part of [the `set-up-worktree-lane` skill](../SKILL-CANONICAL.md). Read this when a gate fails after step 3, or before changing how one of step 3's lines is run.

## Why each line is scoped, and what each writes

The three lines are scoped to the worktree with `--dir`, because step 3 runs before entry, from the
principal: an unscoped `pnpm install` there rebuilds the principal and leaves the new
worktree without its dependencies or `dist/`. All three, before any gate, work or entry:
`type-check` and `vitest` pass on install alone, and the install's bootstrap builds
every package agent-tools reaches that has built entry points, the internal ESLint plugin
among them, so a lint config loads; the build line writes what install leaves unbuilt and a
gate reads (generated route types a `type-check` includes; a workspace's `dist/` that
dependency-cruiser, knip and typed lint read). The third line runs once for each workspace
whose gate drives a browser (`<app>`). `pnpm install` fetches no Playwright browser: the
binaries sit in one per-user cache outside the tree, keyed by the revision the lockfile's
Playwright selects, and an install in any checkout on the host can remove a revision another
needs. So every lane runs the line, and a gate that fails with `Executable doesn't exist` is
step 3 missed, not a flake.

The install's bootstrap also runs `.agent/setup/install-shellcheck.sh`, which puts the pinned
shellcheck into the worktree's ignored `.tools/bin`, where the shell lint gate looks before `PATH`.
Where that step failed, which only warns, was left to another surface, or was skipped with the
whole bootstrap, the install says so: run the installer then, by its path in the worktree, since it installs beside itself. It does nothing where the
pinned binary is already there. Without the pinned binary the gate falls back to the shellcheck on `PATH`, which passes only
while that one is the pinned version.

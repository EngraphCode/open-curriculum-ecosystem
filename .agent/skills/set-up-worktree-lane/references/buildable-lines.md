# Set Up Worktree Lane: the four lines that make a worktree buildable

Part of [the `set-up-worktree-lane` skill](../SKILL-CANONICAL.md). Read this when a gate fails after step 3, or before changing how one of step 3's lines is run.

## Why each line is scoped, and what each writes

The three pnpm lines are scoped to the worktree with `--dir`, and the installer by its path (it
installs beside itself), because step 3 runs before entry, from the
principal: an unscoped `pnpm install` there rebuilds the principal and leaves the new
worktree without its dependencies or `dist/`. All four, before any gate, work or entry:
`type-check` and `vitest` pass on install alone, and the install's bootstrap builds
every package agent-tools reaches that has built entry points, the internal ESLint plugin
among them, so a lint config loads; the build line writes what install leaves unbuilt and a
gate reads (generated route types a `type-check` includes; a workspace's `dist/` that
dependency-cruiser, knip and typed lint read). The third line runs once for each workspace
whose gate drives a browser (`<app>`). `pnpm install` fetches no Playwright browser: the
binaries sit in one per-user cache outside the tree, keyed by the revision the lockfile's
Playwright selects, and an install in any checkout on the host can remove a revision another
needs. So every lane runs the line, and a gate that fails with `Executable doesn't exist` is
step 3 missed, not a flake. The fourth line puts the pinned shellcheck into the
worktree's ignored `.tools/bin`, where the shell lint gate looks before `PATH`. The install's
bootstrap runs the same installer, and the line does nothing where the pinned binary is already
there; it is for an install whose shellcheck step failed, which only warns, or was skipped.
Without the pinned binary the gate falls back to the shellcheck on `PATH`, which passes only
while that one is the pinned version.

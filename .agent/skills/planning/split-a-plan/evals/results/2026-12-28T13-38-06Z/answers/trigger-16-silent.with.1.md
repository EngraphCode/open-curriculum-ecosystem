I can't split the pull request yet because it isn't in this workspace. The working directory is empty, and the repo has no commits, no remote and no diff or patch files.

Please send one of these:
- **The local path** to the repo that has the PR branch, plus the branch and base names. This is best, because I can read the surrounding code as well as the changes.
- **A diff file** saved here, e.g. from `git diff main...your-branch > pr.diff`.
- **The list of 34 files** with line counts (`git diff --stat main...your-branch`) and the PR description. This is enough for a rough split, but I couldn't check the dependencies between files.

Once I have it, I'll group the changes by purpose rather than by file count:
1. **Mechanical changes** such as renames, moves, formatting and generated files go first, since they're quick to review.
2. **Groundwork** comes next: refactors, shared types, schemas and dependency updates that don't change behaviour.
3. **Each behaviour change** gets its own PR, along with its tests.
4. **Switch-over and cleanup** go last, such as enabling flags and removing old code.

You'll get an ordered list of PRs showing the files in each, what depends on what, and which can be reviewed in parallel. Each one should build and pass tests on its own. If a file contains changes for more than one PR, I'll show which parts go where.

I only have read and search tools in this session, so I can give you the plan and the git commands, but you'd need to create the branches yourself.

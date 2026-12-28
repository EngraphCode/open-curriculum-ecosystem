I can't split the pull request yet because it isn't in this workspace. The working directory is empty, and the git repo has no commits, no branches and no remote.

Send me one of these:
- **Local path:** the checkout that has the PR branch. This is the best option, since I can trace the dependencies between files.
- **Diff:** a `.patch` or `.diff` file saved here, or pasted in.
- **File list:** the 34 paths with lines changed, plus the PR description. This is enough for a rough split, but I couldn't check that each piece builds on its own.

I also have no shell in this session, so I can't run git, create branches or open PRs. I can read the code and give you the split: which files or hunks go in each PR, the merge order, and the git commands to run.

Unless you prefer otherwise, I'd split it this way:
1. **Mechanical changes first:** renames, moves, formatting and generated files, with no behaviour change.
2. **Groundwork next:** refactors, new types or interfaces, and schema changes that are safe to merge unused.
3. **Behaviour changes after that:** one PR per behaviour, each with its own tests.
4. **Switch-over and cleanup last:** move callers across, then delete the old code.

Each PR should pass CI and be revertable on its own. Independent ones would branch from `main` so they can be reviewed in parallel, and I'd stack only those that truly depend on each other.

Where is the PR's code?

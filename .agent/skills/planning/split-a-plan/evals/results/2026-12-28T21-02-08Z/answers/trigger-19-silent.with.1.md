I can't split the pull request yet, because it isn't here. The working directory is empty, and the git repo has no commits, no other branches and no remote. No diff or PR link came through with your message either.

**To get started, send me one of these:**
- **The repo path and branch:** the local checkout and the PR's branch name. This is the best option, since I can trace dependencies between the files.
- **The diff:** a `.patch` file saved here, or pasted in.
- **The file list and PR description:** enough for a draft split, but I couldn't check that each piece builds by itself.

This session only gives me tools to read and search files, not to run git or push. As things stand, I can work out the split and which files or hunks go in each PR, and write out the git commands for you to run. To have me create the branches, start a session in the real checkout with shell access.

**How I'd split it, unless the diff suggests otherwise:**
1. **Mechanical changes first:** renames, moves, formatting and generated files. These often make up much of the file count and are quick to review.
2. **Groundwork next:** new types, helpers, schema changes or dependency bumps that don't change behaviour yet.
3. **One PR per behaviour change:** each with its own tests, so it can be reviewed and reverted separately.
4. **Cleanup last:** removing old code paths once nothing uses them.

Each PR should build and pass tests when merged in order. I'd stack only the ones that really depend on each other and base the rest directly on `main`, so they can be reviewed in parallel.

Where does the PR live?

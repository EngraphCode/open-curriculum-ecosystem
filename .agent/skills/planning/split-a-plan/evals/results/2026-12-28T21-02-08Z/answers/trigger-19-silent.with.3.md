I can't split the pull request yet because it isn't in this workspace. The working directory is empty, and the repo has no commits, no branches beyond an unborn `main`, and no remote pointing to where the PR lives. I haven't changed anything.

**What I need from you (any one of these):**
- **The local path** to a checkout with the PR branch, plus its base branch. This is the best option, because I can check what depends on what in the surrounding code.
- **A diff file** saved here, such as `pr.diff`.
- **The PR link or number and its repo**, if it's somewhere I can reach.

**How I'll split it:**
1. Group the 34 files by the change they serve, not by directory. Files that mix several changes get split by hunk.
2. Put pure refactors, renames, formatting and generated files in their own PRs, so reviewers can skim them.
3. Order the rest by dependency: shared types, schema or helpers first, then the behaviour that uses them, then callers and UI. Tests stay with the code they cover.
4. Make independent pieces separate PRs off `main`, and stack only those that really depend on each other.
5. Check that each PR can build and merge on its own, and that together they match the original diff exactly.

You'll get the proposed split first, with the files, purpose and merge order for each PR. I won't create branches until you've approved it, and your original branch will stay untouched.

Where is the PR?

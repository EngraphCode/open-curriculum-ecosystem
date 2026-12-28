I can't split the PR yet because it isn't in this workspace. The working directory is empty, and the git repo has no commits, no remote and no patch or diff files.

To get me the changes, do one of these:

- **Best:** restart me inside a local checkout with the PR branch available, and tell me the branch name and its base.
- **Or:** give me the path to that checkout, if it's elsewhere on this machine.
- **Or:** paste the diff, or save it as a file here. The file list with line counts (`git diff --stat main...your-branch`) is enough for a first-pass plan, but I need the full diff to check dependencies.

I'd split it by concern, not by file count:

1. **Mechanical changes first:** renames, moves, formatting and generated files, so they don't clutter the other reviews.
2. **Groundwork next:** refactors, new types, schema changes or dependency bumps that don't change behaviour.
3. **Then one PR per behaviour change**, each with its own tests.
4. **Cleanup last:** removing old code paths and flags once nothing uses them.

Each PR should build and pass tests on its own. Independent ones would branch straight from `main`, and only those with real dependencies would be stacked. At the end, I'd compare the combined result with your original branch to confirm nothing was lost.

Once I have the diff, I'll give you the proposed split, showing which files or hunks go where and the merge order, before any branches are created. If you have a limit in mind, such as a maximum size per PR or no stacking, include that too.

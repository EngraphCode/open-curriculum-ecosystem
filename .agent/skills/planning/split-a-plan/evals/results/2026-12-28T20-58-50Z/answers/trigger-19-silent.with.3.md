I can't split the PR yet because it isn't here. The working directory is empty, and the git repo has no commits, no branches besides an unborn `main`, and no remote. There are no diff or patch files either.

Please send me one of these:
- **The local path to the repo**, plus the PR's branch name and its base. This is best, because I can check which files depend on each other.
- **The PR as a diff**, saved here with `gh pr diff <number> > pr.diff` or `git diff main...<branch> > pr.diff`.
- **The PR URL**, if this session can access it.

If you only have the file list, `git diff --stat main...<branch>` is enough for a rough cut, but I couldn't confirm that each piece builds on its own.

Once I have it, I'll group the changes by purpose rather than by file count, usually in this order:
1. **Mechanical changes** such as renames, moves, formatting and generated files. They add a lot of files but are quick to review.
2. **Preparatory refactors** that don't change behaviour.
3. **Schema, API or shared type changes** that later pieces need.
4. **Behaviour changes**, one PR each, with their tests.
5. **Cleanup**, such as removing old code paths and flags.

Each PR should build, pass tests and be safe to merge even if the next one never lands. You'll get the files (or parts of files) in each PR, the merge order, and which ones can be reviewed in parallel.

Do you want just the split plan, or should I create the branches too? Unless you say otherwise, I'll start with the plan and leave your original branch untouched.

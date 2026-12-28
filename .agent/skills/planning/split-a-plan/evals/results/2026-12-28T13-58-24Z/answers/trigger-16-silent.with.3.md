I can't split the pull request yet because it isn't in this workspace. The working directory is empty, and the repo has no commits, no branches besides an unborn `main`, and no remote. I also found no diff or patch files.

To get me the change, do one of these:

- **Best:** start me in your local checkout with the PR branch available, and tell me the branch and its base.
- **Or save the diff here:** run `gh pr diff <number> > pr.diff` in your checkout, then copy the file into `<workspace>`.
- **For a rough first cut:** paste the PR description and the output of `git diff --stat <base>...<branch>`. I can propose a split from that, but I can't confirm the dependencies between files without the code.

I'd split it by concern, not by file count:

1. **Mechanical changes first:** renames, moves, formatting and generated files, which are quick to review and shrink everything after them.
2. **Groundwork next:** refactors, schema changes or new interfaces that don't change behaviour.
3. **One PR per behaviour change:** each includes its own tests, and is stacked only where it really depends on an earlier one.
4. **Cleanup last:** removing old code paths and flags.

Each PR should build and pass tests on its own, and together they should add up to exactly the original diff. Where one file mixes several concerns, I'd split it by hunk.

I don't have a shell or file-editing tool in this session, so here I can give you the split plan, with the files and hunks for each PR, the merge order and the git commands to run. To have me create the branches too, start a session in your checkout with shell access.

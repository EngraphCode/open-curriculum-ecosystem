I can't split the PR yet because it isn't in this workspace. The working directory is empty, and the git repo has no commits, no other branches and no remote. There are no patch or diff files either.

To get started, I need one of these:
- **A local checkout:** the path to the repo, plus the PR's branch name and base branch. This is the best option because I can read the surrounding code and trace dependencies.
- **A patch file:** save the full diff somewhere I can read it, for example `gh pr diff <number> > pr.diff`.
- **Just the file list:** paste the output of `git diff --stat main...<branch>`. That's enough for a rough split, but not for files that mix several changes.

This session has no shell or file-editing tools, so I can't create the branches or open the PRs myself. I can give you the split plan and the exact git commands to run. If you want me to do the whole thing, restart the session in the repo with shell access enabled.

I'd split by concern, not by file count:
1. **Mechanical changes first:** renames, formatting and generated files, which are quick to review.
2. **Groundwork next:** refactors, shared types and schema changes that don't alter behavior.
3. **One PR per behavior change:** each with its own tests.
4. **Cleanup last:** removing old code and flags once nothing uses them.

Each PR should build and pass tests on its own. Independent ones would branch from `main`, and I'd stack only those that truly depend on each other.

Where is the PR's code?

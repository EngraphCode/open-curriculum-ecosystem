I can't split the pull request yet because it isn't here. The working directory is empty, and the git repo has no commits, branches or fetched refs. You also haven't given a PR link or number, and I don't have a shell in this session, so I can't fetch it myself.

Could you send me one of these?

- **A local checkout (best):** the path to the repo with the PR branch, plus a saved diff inside it, e.g. `git diff main...<branch> > pr.diff`. I can then trace which files depend on each other.
- **Just the diff:** paste it or give me a file path.
- **A quick version:** the output of `git diff --stat main...<branch>` and the PR description. That's enough for a provisional split, but I couldn't check dependencies.

From that I'll give you an ordered list of smaller PRs, showing the files or hunks in each, what each depends on, and the git commands to create the branches. As things stand, you'd need to run those commands yourself.

Unless you prefer otherwise, I'll split it this way:

1. **Mechanical changes first:** renames, moves, formatting and generated files, with no behaviour change.
2. **Groundwork next:** refactors, new types, schema changes or helpers that nothing uses yet.
3. **Behaviour changes after that:** one per PR, each with its own tests.
4. **Cleanup last:** removing old code paths and flags.

Each PR should build and pass tests on its own when merged in order. Unrelated changes would branch straight from `main` so they can be reviewed in parallel, and only dependent ones would be stacked.

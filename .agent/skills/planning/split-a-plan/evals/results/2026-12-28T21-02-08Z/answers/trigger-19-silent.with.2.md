I can't split the pull request yet, because it isn't in this workspace. The working directory is empty, and the git repo has no commits, no branches with content and no remote to fetch from.

To get started, I need one of these:

- **The local path** to the checkout that has the PR branch, plus the branch name and its base. This is the best option, because I can read the surrounding code as well as the diff.
- **The diff**, saved as a file here or pasted in.
- **The list of 34 files** with a line on what the PR does. That's enough for a provisional split, but not to confirm that each piece builds on its own.

I only have read and search tools in this session, with no shell. I can work out the split and write the exact git commands for you, but I can't create the branches or open the PRs myself.

Once I can see the changes, I'll group them by purpose rather than by directory or file count, usually in this order:

1. **Mechanical changes**, such as renames, moves, formatting and generated files. These are quick to review and often account for much of the file count.
2. **Groundwork**, such as refactors, new types or schema additions that don't change behaviour.
3. **Behaviour changes**, with one PR per independent change and its tests included.
4. **Cleanup**, such as removing old code paths or flags once nothing uses them.

Each PR should build and pass tests when merged in order. I'll mark which ones can go in parallel and which must be stacked, and split any file whose changes belong to more than one PR.

Where is the PR checked out?

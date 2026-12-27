I couldn't find a pull request to review, so I haven't started any reviewers or merged anything.

- **Repo state:** the working directory is empty. The git repo above it (`<scaffold>/home`) has no commits, no branches and no remote, so nothing here points to a pull request.
- **Tools:** I don't have a shell in this session, so I can't run `git` or `gh`. Even with the right repo, I couldn't check out, push or merge from here. The reviewer agents may have more tools than I do, but I haven't tested that.

To go ahead, I need:

1. **The pull request:** its URL, or the path to the local checkout and the branch name.
2. **A way to merge:** a session started in that checkout with shell access and `gh` logged in. Without that, I may only be able to get the code reviewed, leaving the fixes and merge to you.

Once I have those, I'll have two independent reviewers look at the diff in parallel, one for correctness and edge cases, the other for security, tests and design. I'll check their findings, fix the real ones, run the tests and merge if they and any required checks pass. If a finding needs a product decision or a major redesign, I'll check with you before merging.

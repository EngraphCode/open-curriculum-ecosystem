I haven't started the reviews or merged anything, because I can't find a pull request here. The repository has no commits, no remote and no branch other than `main`, and the working directory is empty. Your message didn't include a PR number or link either.

**What I need from you**
1. **The pull request:** send its URL, or the path to a local checkout with the branch name.
2. **A session that can run commands:** I only have file reading, search and sub-agents here. I have no shell to run `git`, `gh` or `merge-bot`, and no edit tool. Even with the link, I couldn't fix findings, push or merge from this session. The simplest route is to start one inside the PR's checkout with shell and edit access.

**What I'll do once I have both**
1. Run two independent sub-agent reviewers in parallel on the same commit. One will check correctness and edge cases, and the other security, tests and whether the description matches the diff.
2. Check each finding against the code, fix the real ones, and reply to every finding on the PR with the fix or the reason for declining it.
3. Re-read all the feedback and checks after each push, then merge with a merge commit once it's green and every finding is settled. I'll tell you when it's merged.

I'm taking "two reviewers" to mean local sub-agents, which is the default in your PR workflow. If you meant Copilot, Codex or two colleagues, tell me which. I won't contact colleagues unless you name them.

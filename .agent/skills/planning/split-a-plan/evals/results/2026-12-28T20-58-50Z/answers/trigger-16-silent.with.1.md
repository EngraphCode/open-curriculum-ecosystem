I haven't closed the plan, because I can't find it. The working directory (`<workspace>`) is empty, the repository has no commits, and there are no plan files anywhere under `<scaffold>/home`.

**What I need from you:**
1. **The plan's location:** the path to the checkout and the plan's name, such as `.agent/plans/tiers/work-plans/<name>.md`.
2. **The pull request:** its link or number. An independent Reviewer's reading should be recorded there.

**What has to be true before it can be `done`:** a merged pull request and a passing proof aren't quite enough under the planning rules.
- **Independent review:** a Reviewer who did none of the work has read every criterion and run each proof as written. If that hasn't happened, it's the next step.
- **Unchanged criteria:** the criteria and proofs match those on `main`. Any rewording has to be merged separately first.
- **Nothing left open:** no plan or job card that serves this one is still open, and any issue noted along the way has been either turned into work or dropped.

**The closing change is then small:**
- Set `state: done` in the plan's file. Leave the criteria, proofs and `runs` paths alone, and keep the file where it is. The date and who did it stay in git.
- Stage the changes under `tiers/`, run `pnpm agent-tools:build` and `pnpm agent-tools:plans`, fix any errors, then commit.

If this was also the last work plan in its delivery plan, that plan doesn't close automatically. Its Coordinator first has to record what advance was made, and whether to continue, reshape or stop.

This session only has file search and read tools, so I can't edit the plan, run the check or commit. Once I can see the plan, I can read its criteria and give you the exact edit. To have me make the change too, start a session in that checkout with editing and shell access.

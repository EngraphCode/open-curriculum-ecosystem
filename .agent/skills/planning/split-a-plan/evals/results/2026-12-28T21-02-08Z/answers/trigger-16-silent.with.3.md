I haven't closed the plan, because I can't find it. The directory I'm in (`<workspace>`) is empty, and there are no plan files or `tiers/` folder anywhere in the parent repository, which also has no commits. Nothing has been changed.

**What I need from you**
1. **Where the plan is:** the path to the repository checkout and the plan's file name, something like `.agent/plans/tiers/work-plans/<name>-NN.md`.
2. **The pull request:** its number or link, and whether an independent review is recorded on it. A Reviewer who did none of the work must have read *each* criterion and run its proof exactly as written. The merge and a passing proof don't show this on their own.

**What happens once I have it**
- **If every criterion is met:** I set `state: done` in the plan. The file stays where it is, with its criteria and proofs unchanged. The review evidence stays on the pull request, not in the plan.
- **If the review is missing:** that has to happen first. I can hand it to a separate reviewer agent.
- **If a criterion is missed:** the plan isn't `done`. The work stays open until it's met, a Reviewer who neither planned nor built the work finds the criterion not appropriate, or the work is stopped. If you agreed that criterion, loosening or dropping it is your decision.
- **Before ending it:** any issues noted along the way each need a decision: do them, place them in a plan, or drop them.
- **Before committing:** the change to the plan is staged and `pnpm agent-tools:plans` must show no error in it. I have no shell in this session, so you may need to run that and make the commit.

If this is the delivery plan's last open work plan, that plan may be ready to close too. That's a separate step, where its Coordinator records whether there was an advance and whether to continue, reshape or stop.

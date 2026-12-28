I haven't closed the plan, because I can't find it. The working directory (`<workspace>`) is empty, and the repository around it has no `.agent/plans/tiers/` folder and no plan files. Nothing has been changed.

**What I need from you:** the path to the repository checkout, and the work plan's name (something like `work-plans/library-hours-2-03.md`). If the checkout is outside this directory, I'll need read and edit access to it. A link to the last pull request would help too.

**A merged pull request and a passing proof may not be enough.** Before I set the plan to `done`, I'll check that:

1. **Every criterion is met.** You mentioned one proof, but each criterion needs its own to pass, run exactly as written.
2. **An independent reviewer has confirmed it.** Someone who did none of the work must read each criterion against its proof, and that review must be recorded on the pull request. If it hasn't happened, it comes first.
3. **The criteria and proofs match those on main.** Any rewording has to be merged separately before the plan ends.
4. **Nothing is left open.** Any issue noted along the way must be done, placed in a plan or dropped.

**If all four hold, closing it is a small edit:** I set `state: done`, leave the file where it is with its criteria unchanged, and run the plans check before it's committed. If a criterion isn't met, the plan stays open until it is met, properly loosened, or the work is formally stopped.

If this was the last work plan under its delivery plan, that delivery plan doesn't close automatically. Its Coordinator has to review it separately, recording whether there was an advance and whether to continue, reshape or stop.

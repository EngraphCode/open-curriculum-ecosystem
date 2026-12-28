I haven't closed the plan, because `reminders-2-04.md` isn't in this checkout. The working directory `<workspace>` looks empty, `main` shows no commits, and I found neither the plan nor its delivery plan, `reminders-2.md`. Nothing was changed.

**What I need:** the path to the checkout that holds the plan, or this one pulled up to date.

**What closing it takes**

1. **An independent review.** A Reviewer who did none of the work checks every criterion in the plan and runs each proof as written. The result goes on the pull request, not in the plan. A merged pull request doesn't show that a criterion is met, and a passing proof covers only the criteria it tests. If this review is already on the pull request, send me the link.
2. **The edit, if every criterion is met.** `state` becomes `done`. The criteria and proofs stay exactly as they are on `main`, and the file stays where it is.
3. **The check.** Stage the change, run `pnpm agent-tools:build` and then `pnpm agent-tools:plans`, fix any errors, and commit. I have no shell or edit tool in this session, so you would need to run these or give me a session that has them.

If a criterion isn't met, the plan can't be `done` yet. The work either continues, is formally stopped, or has that criterion loosened first in a separate change. Loosening needs an independent Reviewer, or the owner if the owner agreed that criterion.

**Has a Reviewer who did none of the work already checked the criteria?** If so, only steps 2 and 3 are left once I have the right checkout.

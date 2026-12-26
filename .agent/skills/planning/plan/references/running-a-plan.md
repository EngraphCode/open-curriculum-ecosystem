# Plan: running a delivery plan

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when you hold a delivery plan and its work is to be done. Read [the limits that no program checks](planning-ontology.md#limits-that-no-program-checks) with it: they bind you. Which role runs the plan, does a job or reviews it, and which reviews there are, is in `.agent/sub-agents/roles.md`.

The plans command, and how it reads another repository's plans, is under "Only in this repository" in the skill.

## Open the plan

1. **See that it is agreed.** It or its strategic plan has `agreed`. If neither has, start nothing: have it agreed first, by step 7 of the skill. Upkeep goes by [its own page](upkeep.md#when-it-needs-a-yes).
2. **See that it is the next one:** the lowest `place` among the delivery plans of its strategic plan that have not ended, with nothing left in its `waits_for`. If it is only `named`, write it in full first, with its first work plan, by step 3 of the skill.
3. **Make it `live`:** change its `state`, stamp it, run the plans command and commit. Until then the command prints none of its work as ready.

## Take each job

1. **Run the plans command, and take the first job of your plan under `Ready`.** If none is there, `Not ready` names what each one waits for, and [the page on waiting](waiting.md) says what can be done.
2. **See that nobody has it.** A job that somebody has started is still printed as ready, so look at the open branches and pull requests.
3. **Settle what each `observation` will look at.** No program can see that this is missing. Say what is looked at, where, and what would show that the criterion is not met. Write it into what the proof `shows`, before the job starts: settled afterwards, it bends to fit the result.
4. **Start one agent for the job. Its brief is the page of the work plan:** give the path of the file and the checkout or commit that holds it, and nothing that adds to the page. If you want to add something, the page lacks it: mend the page, commit it, and then start the agent.
5. **A job card goes to a runner,** whose whole prompt is the path of the card, and the root of each other repository that the card names. A card is written for the smallest model, so take `runner-haiku-medium`. The agent that has the work plan starts the runner. Where that agent cannot, you do. A card that has never run first gets [its five answers](special-cases.md).

## While a job runs

1. **A file that the job's outcome truly needs, and that `writes` leaves out,** is added to the `writes` of its work plan in the same change, and named in the pull request. A page that describes what changed, a file split off for its size and a settings file are often such. A file that would widen the outcome is not added, and the work stops there.
2. **A fix is a further try at a proof that still fails after the last one.** A lint finding, or a fault in a script made only to measure, does not count. The limit on fixes and reruns is on the page named at the top.

## Judge what comes back

1. **Have somebody who did none of the work read the result against each criterion,** with its proof run as it is written. Give the reader the page and the result, and not your opinion of it. A report that says "done" shows nothing yet. For a card, look at the evidence of each step yourself before you rely on it.
2. **If a criterion is not met,** the job stays open. Send it back with the criterion and what was seen, and count that as a fix or a rerun. If the page was at fault, mend the page first. A criterion is never bent to the result: [the page on ending](ending-a-plan.md#before-the-end) gives the other ways on.
3. **If every criterion is met, end the job** in the pull request that carries it, as [the same page](ending-a-plan.md#what-the-file-says-at-its-end) says. A job card has no `state`, and needs no ending.

## Step back, and take the next

1. **Step back after each job, and at each of the plan's `checkpoints`.** Ask whether the work still serves what the plan is for, and decide: go on, reshape it or stop. Write the decision and its reason on the pull request.
2. **Open a pull request for review when every work plan that it carries in `stages` has ended,** after the step back that stands before it.
3. **Go on with the next job.** Run the command again, since what has ended may have made other work ready.
4. **When no job is left, end the delivery plan** by [the page on ending](ending-a-plan.md). Its own criteria are read as those of a job are. The step back that ends it decides whether the next delivery plan is written.

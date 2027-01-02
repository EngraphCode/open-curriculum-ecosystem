# Plan: running a delivery plan

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this when you hold a delivery plan whose work is to be done, and with it [the limits that no program checks](planning-ontology.md#limits-that-no-program-checks): they bind you. Who runs the plan, does a job or reviews it is in `.agent/sub-agents/roles.md`.

## Open the plan

1. **See that it is agreed.** Its strategic plan has `p:hasAgreement`. If it has not, start nothing: first have it agreed, by step 7 of the skill. Upkeep goes by [its own page](upkeep.md#when-it-needs-a-yes).
2. **See that nothing holds it back:** each plan that its `p:waitsFor` names is `done`, and none that it conflicts with is `live`. Those that can safely run in parallel do so, by rule `fd1269` [pad-018] of `.agent/rules/planning-and-delivery.md`. Otherwise take one, by rule `3a4169` [pad-021] there. If it is only `named`, write it in full first, by step 3 of the skill.
3. **See that the owner has signed its list of objectives,** if it is a new delivery plan, and that the plan has been [held against the owner's own words](#the-owners-own-words). Until then, start nothing.
4. **See that each `observation` of its jobs says what is looked at,** where, and what would show that the criterion is not met. Where the proof's `p:shows` lacks it, write it in and merge that before the first job starts: the command refuses a job that ends with other proofs than main has.
5. **Make it `live`, on the branch of its first job,** once `.agent/rules/planning-and-delivery.md` lets a new delivery plan start: change its `p:state`, stamp it, run the plans command and commit.

## The owner's own words

- **A signed list of objectives.** Each new delivery plan has a short list of objectives in a file of its own. The plan points to it in `p:hasDocument`, and does not retell it. No work under the plan starts before the owner has signed the list: the pull request that adds the list quotes that yes, with its time. Once written, it changes only with the owner's consent.
- **Held against the owner's words.** Before work under a delivery plan starts, and again before any plan is called finished, somebody who did not make it holds it against what the owner said, in the owner's own words, and not against anybody's retelling of them. At the end they hold the result against those words too. The owner is told what is missing, and what has become thinner. A work plan or a job card that is upkeep by itself has no list, and waits for no such reading of the plan; its brief is still checked.

## Take each job

1. **Run the plans command with `--map`, and take an open job of your plan that waits for no other.** `What serves what` names each job under its plan, with its state, and `Waits for another, or conflicts with it` names what each of the rest waits for, and [the page on waiting](waiting.md) says what can be done. Of two that conflict it names both: take one, and the other when that has ended. That a job is not named there is no leave to start: the check does not hold the rules in `.agent/rules/planning-and-delivery.md` yet. Rule `3a4169` [pad-021] there gives the order in which to take work.
2. **See that nobody has it.** A job that somebody has started still stands there as `open`, so look at the open branches and pull requests.
3. **Start one agent for the job. Its brief is the work plan itself:** the path of the file and the checkout or commit that holds it, with what `roles.md` asks of every brief, and nothing that adds to the job. If the job needs more, mend the plan and commit it first. If you may start no Implementer, do the job yourself.
4. **Test a job card before its first run.** It gives a made-up example of each mark or outcome, and somebody who did not write it answers [its five questions](special-cases.md). Where nobody else can, run a copy on a few of the things and read what comes back.
5. **A job card goes to a runner,** once what it needs is there. The whole prompt is the path of the card, and the root of each other repository that it names. Take `runner-sonnet-low`, or, for a large job of many cards, the runner that does well on a few of them. Whoever has the work plan starts it, or you where they cannot.

## While a job runs

1. **A file that the job's outcome truly needs, and that `p:writes` leaves out,** is added to the `p:writes` of its work plan in the same change, and named in the pull request. Often it is a page that describes what changed, a file split off for its size or a settings file. A file that would widen the outcome is not added, and the work stops there.
2. **A fix is a further try at a proof that still fails after the last one.** A lint finding, a fault in a script made only to measure, a runner that stopped before any proof ran, and a card that is replaced before any proof failed do not count.

## Judge what comes back

1. **Have somebody who did none of the work read the result against each criterion,** with its proof run as it is written. Give them the plan and the result, and not your opinion of it. If you may start no reader, ask whoever started you for one. One reader may read all the jobs of a pull request at once, before it merges, and that is then its review. Until then those jobs stay `open`. A job that a later one waits for or builds on is read before that one starts. For a card, look at the evidence of each step yourself.
2. **If a criterion is not met,** the job stays open. Give it to a fresh agent, with the criterion and what was seen. If the plan was at fault, mend it first. A criterion is never bent to the result: [the page on ending](ending-a-plan.md#before-the-end) gives the other ways on.
3. **If every criterion is met, end the job** in the pull request that carries it, as [the same page](ending-a-plan.md#what-the-file-says-at-its-end) says. A job card of a work plan has no `p:state`, and needs no ending.

## Step back, and take the next

1. **Step back after each job, and at each of the checkpoints in the plan's `p:hasCheckpoint`:** one answers for all that fall on one moment. Does the work still serve what the plan is for? Decide: go on, reshape it or stop. Write the decision and its reason on the pull request. The plans command helps you here: `What has happened` names an appetite that is used up, an initiative that has ended and a thing repaired for the third time, and `Goals that no delivery plan advances yet` names what a next delivery plan has still to take up.
2. **Open the pull request as a draft at its first job,** and mark it ready when every work plan that it `p:carries` has ended. Carry it to its merge by the skill `pr-lifecycle`.
3. **Go on with the next job,** from the command again.
4. **When no job is left, end the delivery plan** by [the page on ending](ending-a-plan.md), in its one pull request if the command allows it. Its own criteria are read as those of a job are.

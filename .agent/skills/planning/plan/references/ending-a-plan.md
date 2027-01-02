# Plan: ending a plan

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this before you end a work plan, a delivery plan or a strategic plan, and before you take out or loosen a criterion.

## Before the end

A Reviewer who did none of the work reads each criterion, with its proof run as it is written. Where they did not make the plan either, they [hold it and its result against the owner's own words](running-a-plan.md#the-owners-own-words) in the same reading, so that one reading serves both. Where they did make it, somebody who did not holds it against those words. All of this stands on the pull request, and not in the plan. If a criterion is not met, the plan is not `done`, and there are three ways on:

- **Meet it.** The work stays open until every criterion is met, unless it is stopped.
- **Have the criterion or its proof taken out or loosened,** by new wording too. That needs a Reviewer who neither planned nor built the work, who has assessed it critically and found that it was not appropriate. The owner is then told. Where the owner approved the criterion, the owner decides. It is merged first, with the plan as it was, and the plan ends in a later change: the command refuses a plan that ends with other criteria or proofs than those on main.
- **Stop the work,** by a decision at a step back. A Reviewer who did none of it first confirms which criteria are not met, that what stays in use is fit to stay, and that stopping is right. Where the owner approved an unmet criterion, the owner decides. The unmet criteria stay in the file as they are written, and the commit names what stays in use and who decided. What is taken up again later is a new plan, and counts as one.

A plan does not end while one that serves it is open: the command refuses it. An issue that was noted on the way is judged first: it becomes work, done or placed in a plan, or it is dropped. It never moves unjudged to another plan.

**Before a plan ends, find each idea whose issue names it,** closed ones too. Open again each that it did not do, and tell the owner.

## What the file says at its end

- **Every criterion is met:** `p:state p:done`, and for an initiative `p:met`. An initiative, a strategic plan or a delivery plan also has at least one plan under it that is `done`: a delivery plan whose jobs were all stopped is `stopped`. So a finished strategic plan stays on main, as every plan does.
- **The work is dropped:** `p:state p:stopped`, and for an initiative `p:retired`, with `p:whyDropped` and `p:reconsiderWhen`. Each also names in `p:leavesUnmet` each of its criteria that is not met.
- **`p:whyDropped`** says why the work was dropped.
- **`p:reconsiderWhen`** names something that a reader could see has happened, such as "The supplier offers it at no charge.", and not "if needed".

The day and the hands stand in git, and not in the plan.

**The file stays where it is.** Main is the memory that every limit counts from, so the command refuses every plan that main has and that is gone, of every level and in every state. What is not wanted any more is `p:stopped`, or `p:retired` for an initiative, also where it never started, such as a sketch. A job card has no such state yet, so one that main has stays as it is. Only what main does not have may be taken out.

**What a plan ended with stays as it was.** The criteria of a plan that main has as ended, dropped ones too, and their proofs, are not reworded, added to, taken out or moved to another plan. The path in `p:runs` stays too, also when its file moves or goes: whoever moves the file says in `p:atCommit` beside the path, in the same change, at which commit it was there, and where the plan has a `p:hasAgreement`, the owner is asked to agree to it again, since its text has changed. A slip of spelling stays as it is.

**Work called done that turns out to miss a criterion is opened again:** a work plan is `reopened`, and a delivery plan `live`. Both have started, so both keep their `p:workKind` and what they serve or restore. Neither is opened again once a plan that has to wait for it has started or is done, since `starts-too-early` refuses that one then: what is still to do is a new plan, in the stage of the job that has started or in a later one. A delivery plan also stays `done` once main has a plan, in any state, that `p:restores` a criterion which it `p:advances`, unless another delivery plan that is `done` advances that criterion too. What is left then goes into a new delivery plan.

## Did the owner agree to this criterion?

Look for `p:hasAgreement` in the same plan. Its `p:agreesTo` names the version, which covers the text as it stood then, and git holds that text. If the plan has none, look also at what the plan above asks: a criterion there that only this one would meet cannot be let go here. Where it stays in doubt, ask the owner.

## The step back that ends a delivery plan

The Coordinator who runs it makes it, whether the plan is done or stopped, and writes it on the pull request that ends the plan:

1. **The reason: was there an advance?** Say who has now done what they could not do before, and did not build it, or what the work showed that changes what is done next. Either is an advance. A criterion that only came nearer is none: then say that there was none.
2. **The decision on the bet: continue, reshape or stop.** If that changes what the owner agreed, the owner decides. The strategic plan and the next delivery plan are changed in the same pull request.

**Two delivery plans in a row with no recorded advance** are a tripwire, as is an appetite used up with the outcome not met. First say what the whole bet is for, what it has taken, and whether it is still worth it. It is then ended, split by [the page on limits](when-a-plan-meets-a-limit.md), or dropped and the initiative's intent looked at again. Only the owner extends it.

**The command tells of an appetite used up, and refuses nothing for it.** Under "What has happened" it names each strategic plan under way that has started as many delivery plans as its `p:appetite` allows. Whoever runs that plan makes the step back above, and the work in hand goes on. One more delivery plan than the appetite, and an appetite that is raised, are named under "To review".

A delivery plan that `p:restores` serves no bet. In place of 1 and 2 it answers the reviewer's questions that end the page on upkeep.

## The number of live plans goes back to three

The number of `live` delivery plans at which to look is four for a time, until the first of the four has ended. [This page](planning-ontology.md#a-strategic-plan-and-its-limits) says which end counts. **If you end that plan, done or stopped, put three back in the same piece of work.** The owner has agreed to that already, and no program reminds you.

Where the rules are in another repository than your plan, that is a pull request there, and it merges first. Then end your plan and move the commit that your CI names, in one pull request. In both repositories, go by [the page on changing the framework](changing-the-framework.md). The number stands in the rules `cap-live-in-all` and `yielded-with-a-place-free`, in their messages and cases, on the page on the limits, on [the page on upkeep](upkeep.md#what-it-takes) and in the skill's evals. This part of the page then goes.

## The end of a strategic plan

The bet ends when every criterion is met, or when a step back stops it. Where a criterion that the owner agreed is not met, the owner decides.

**No criterion is left behind.** While the plan is under way, the command names each of its criteria that no delivery plan `p:advances` yet, and refuses nothing: such a goal may wait for its delivery plan. At the end it refuses `done` where no delivery plan that is `done` advances one of them. Either that delivery plan is still to come, or the plan is `stopped` and names the criterion in `p:leavesUnmet`, or the criterion is taken out first, as [above](#before-the-end). If other work has met it already, write a delivery plan that names it in `p:advances`, with one work plan that runs the criterion's proof. Where the `p:appetite` is used up, ask the owner.

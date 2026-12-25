# Plan: ending a plan

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this before you end a work plan, a delivery plan or a strategic plan, and before you take out or loosen a criterion.

## Before the end

A Reviewer who did none of the work reads each criterion, with its proof run as it is written. If one is not met, the plan is not `done`, and there are three ways on:

- **Meet it.** The work stays open until every criterion is met, unless it is stopped.
- **Have the criterion or its proof taken out or loosened,** by new wording too. That needs a Reviewer who neither planned nor built the work, who has assessed it critically and found that it was not appropriate. The owner is then told. Where the owner approved the criterion, the owner decides.
- **Stop the work,** by a decision at a step back. A Reviewer who did none of it first confirms which criteria are not met, that what stays in use is fit to stay, and that stopping is right. Where the owner approved an unmet criterion, the owner decides. The unmet criteria stay in the file as they are written, and the commit names what stays in use and who decided. What is taken up again later is a new plan, and counts as one.

A delivery plan does not end while a work plan that serves it is open, or while anything stands in its `issues`. The `reader` of each issue judges it: it becomes work, done or placed in a plan, or it is dropped. It never moves unjudged to another plan. Take it out of the list, and say in that commit what became of it.

## What the file says at its end

| Plan           | When every criterion is met                          | When the work is stopped                                        |
| -------------- | ---------------------------------------------------- | --------------------------------------------------------------- |
| Work plan      | `closed`, with `at`, `as: done`, `judged_by` and `judgement`                   | `closed`, with `at`, `as: stopped`, `why`, `reconsider_when`, `judged_by` and `judgement` |
| Delivery plan  | `state: done`                                        | `state: stopped`, with `why` and `reconsider_when`              |
| Strategic plan | `state: closed`, and each criterion `accepted: true` | `state: closed`, and `accepted: false` on each that is not met  |

- **`judged_by`** names the Reviewer who read the criteria, or `the owner`, and **`judgement`** says in one sentence what they found, with the `https://` address of their own words. A work plan needs both from 28 December 2026.
- **`why`** says why the work was stopped, and which criteria are not met.
- **`reconsider_when`** names something that a reader could notice has happened, such as "the supplier offers it at no charge", and not "if needed".
- **`at`** is read from a clock.

**Work called done that turns out to miss a criterion is opened again:** take out the `closed` of a work plan, or give a delivery plan `state: live`. One that has started never goes back to `written`.

## Did the owner agree to this criterion?

The criterion carries no mark. Look for `agreed` in the same plan, open the place that its `where` names, and read whether those words take the criterion in. Then see in git whether the criterion has changed since its `at`. If the plan has no `agreed`, look also at what the plan above asks: a criterion there that only this one would meet cannot be let go here. Where it stays in doubt, ask the owner.

## The step back that ends a delivery plan

The role in `briefed_by` makes it, whether the plan is done or stopped. It is written under "Settled here", as a decision with its reason:

1. **The reason: was there an advance?** Say who has now done what they could not do before, and did not build it, or what the work showed that changes what is done next. Either is an advance. A criterion that only came nearer is none: then say that there was none. Where a criterion of the strategic plan is now met, by the reading above, write `accepted: true` on it there.
2. **The decision on the bet: continue, reshape or stop.** If that changes what the owner agreed, the owner decides.

**Two delivery plans in a row with no recorded advance** are a tripwire, as is an appetite used up with the outcome not met. First say what the whole bet is for, what it has taken, and whether it is still worth it. It is then closed, split by its concepts into strategic plans that each fit, or dropped and the initiative's intent looked at again. It is never extended.

A delivery plan that `restores` serves no bet. In place of 1 and 2 it answers the reviewer's questions that end the page on upkeep.

## The end of a strategic plan

The bet ends when every criterion is met, or when a step back stops it. Where a criterion that the owner agreed is not met, the owner decides. No delivery plan of it is still live. It has no `why`, so write the decision to end it under "Settled here": the date, who read the criteria, why each that is not met is let go, what stays in use, and what would change the decision.

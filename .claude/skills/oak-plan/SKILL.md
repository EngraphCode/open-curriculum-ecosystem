---
name: oak-plan
description: "Write a valid plan: vision, initiative, strategic, delivery or work plan, job card, or older *.plan.md node or runbook. Use when work needs a plan, or a plan or planning rule is revised, split or closed. Not for usefulness (user-value)."
---

<!-- Generated from `.agent/skills/planning/plan/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Plan

## Applicability

- **Use when**: work, a repair included, needs a plan before it starts; or a plan is changed, made live, full or ended.
- **Not for**: what a thing is good for, and to whom (`user-value`); what a thing must do or can promise (`specification`); tickets (`ticket-management`).
- **Right looks like**: a new file that truly serves its parent or restores something, and from which a stranger to it can start; a changed plan that nowhere says the old thing; an ended plan that says how; or no file, and the reason told.
- **Wrong looks like**: an initiative invented so that a job can have a file; a choice of design left to whoever builds.

## Goal

The plan is committed where it belongs, its check finds no error in it, and the agent who takes it up can work from it alone.

These hold while the work runs. "The owner" is the human engineer whom the work is for.

- **Work under a plan in `tiers/` starts only when its delivery plan or its strategic plan has `agreed`.** An agreed vision or initiative is not enough. Upkeep: see [when it needs a yes](../../../.agent/skills/planning/plan/references/upkeep.md#when-it-needs-a-yes).
- **An older node, which is a plan in a `*.plan.md` file, governs no work** until the owner has ratified it, or has ratified the strategic node that names it and leaves its writing to the Implementer, where that node or the design it serves fixes the mechanism.
- **Only the owner loosens, drops or leaves unmet what the owner agreed,** and only the owner ends an initiative. Any other criterion is loosened only when a Reviewer who neither planned nor built the work finds it not appropriate. The owner is told.
- **Whoever takes up a work plan puts its checks in place first:** each `test`, `lint` and `tool` of its criteria, in the file that it `runs`.
- **A plan with a criterion missed is not `done`.** A merged pull request, a closed session or a green gate does not show that one is met.
- **Upkeep goes to the owner** when it is bigger than one delivery plan, or when only wording decides whether it is upkeep. So does removing the cause, at the third repair of one thing; the repair itself goes ahead.
- **Whoever runs the work keeps its limit:** two fixes and reruns. A mend that ends harm to people never waits for the count.

## Before You Start

- **Is anybody being harmed now?** Ending that comes before any plan. Whoever must approve a change to the live thing still does.
- **New to the framework, or about to run the work under a plan?** Read [the planning ontology's page](../../../.agent/skills/planning/plan/references/planning-ontology.md): its first part for the one, its limits for the other.
- **In another repository,** read its own rules first, in its `AGENTS.md` or `CLAUDE.md`: they decide whether you may write there, and how.
- **Changing a term, a field, a limit, a check, a message or a template of the planning framework itself?** Plan that work like any other, and make the change by [its own page](../../../.agent/skills/planning/plan/references/changing-the-framework.md). What the owner set or agreed changes only on the owner's word.

## Workflow

### 1. Look for what is settled already

**A repair, an advisory or maintenance goes by [the page on upkeep](../../../.agent/skills/planning/plan/references/upkeep.md) first.**

**For a work plan under a given delivery plan, or a job card under a given work plan,** read what that plan links to, and no more. Where a fact that the work needs is not there, look for it as below, the record of the owner's answers first, before you ask. Then go to step 2. For all other work:

1. Search the plans, ended ones too, the decision records, the skills, the rules and the record of the owner's answers for the plan's central noun, not for your own words for the idea. **If the thing is there already, was declined, or stopped and what would reopen it has not happened, write no plan:** tell whoever asked, with the place. Else cite what is agreed, and add only what it lacks. The owner's word now beats an old plan or refusal: name it, dated, and go on. Safety limits and standing bans hold.
2. For a vision, an initiative or a strategic plan, and for any request that names a solution ("we need X"), first write down the gap, whom it harms, why you think it happens, and what success looks like.
3. Where it is not settled what the work is good for, go to `user-value`; where it is not settled what a thing that a step relies on must do, go to `specification`. Never invent the answer in the plan. Only the steps that rest on it wait.
4. Take each question that is left through the decision lenses of `principles.md`, and write the answer into the plan with the lens that gave it. Ask the owner only what they leave open, or what is the owner's alone.

**For any plan, and for a decision record, first [look up the owner's requests](../../../.agent/skills/planning/plan/references/requests.md) that it answers.**

### 2. Find where the work belongs

Where a plan needs a parent, none exists that it can truly serve, and it restores nothing, **write no plan file, name no false parent, and put the question of its place to the owner.** Ask only that, and say what you looked at and where the work might belong. Small work may need no plan file: `start-right` says when, under "Work Shape and Simple Plan". Only a vision and a standing runbook need no parent. **A new vision or initiative is written only at the owner's word.**

**As long as `tiers/planning-vision.md` is missing, only a vision goes there:** any other plan, even a repair, is an older node. With a vision there, a plan goes where the plan it serves is. An initiative, and a plan that `restores` something, go under `tiers/`. A work plan serves only a delivery plan under `tiers/`.

**For an older node, [its own page](../../../.agent/skills/planning/plan/references/older-plans.md) takes the place of steps 3, 6 and 7, and says how it ends.** For every other plan, the tier gives the folder under `tiers/`:

| Tier | What it is | Folder, and a file name | Most |
| --- | --- | --- | --- |
| Vision | What the repository is for, changed by the owner | `planning-vision.md` itself | 30; 1,500 |
| Initiative | One change that is wanted, for named people | `initiatives/library-hours.md` | 40; 2,000 |
| Strategic plan | One bet that can be finished, for an initiative | `strategic-plans/library-hours.md` | 130; 10,000 |
| Delivery plan | Steers work plans to a usable result or evidence | `delivery-plans/library-hours-2.md` | 120; 15,000 |
| Work plan | One Implementer's ten minutes, nothing undecided | `work-plans/library-hours-2-03.md` | 40; 4,500 |
| Job card | Closed steps for the smallest model | `job-cards/mark-tools.md` | 60; 4,000 |

A **bet** is an outcome pursued because it is expected to serve the initiative. Its `appetite` is how many delivery plans it may start, and is never raised.

A delivery plan takes the name of its strategic plan, with the next number that none has had. A work plan takes the name of its delivery plan, with the next number unused there, in two digits. Every other plan, and one that `restores` something, is named by a few words. None is named `README.md`. A file keeps its name for good. "Most" is the page's lines and characters. The front matter has its own limit.

A job card asks for one thing to be recognised, never for a choice. Only the `state` of a repair by itself is ever edited: a better card is a new file, and the old one is taken out. No two cards of one work plan write the same file.

Where a request could mean plans at two tiers, say which you take, and why. Never take the higher one by default.

**Is there room?** Where the delivery plan already has twelve work plans, counting those ended, add none: stop, and tell the Coordinator who runs it. A fix or a rerun inside a work plan is not counted.

### 3. Make the file

1. Copy the tier's template from `assets/`, beside this file, and fill it in, as its comments say. Add no field or heading: the command refuses them. `--stamp` writes each `id: new` and the `version`: run it after each change. Never write an id by hand.
2. **A delivery plan stays `named`,** with no `checkpoints` and no `stages`, until it is the next one and its first work plan can have a file. Then write it in full, and make that work plan with it. It is the next one when no plan before it, by `place`, is still `named`. In one stage, its `midpoint` comes near the middle: after no work plan of the last of several pull requests nor, with three or more, after the only one of the first.
3. **A work plan gets its file only when each thing that it waits for has one,** so that `waits_for` can name it. [The page on waiting](../../../.agent/skills/planning/plan/references/waiting.md) says why, and where the work stands until then.
4. **Where a new work plan `serves` a delivery plan, write its `id` there too,** in `stages`, under the pull request that carries it. With one stage, choose the `midpoint` again at each work plan that is added.

### 4. Write what no check can see

- **Ask the six questions** of the rule `plan-body-first-principles-check` before you write.
- **Leave no choice of mechanism to the builder.** Design comes first, then the plan, then the building. A plan that would have to choose one goes back to the plan above it.
- **Ask of each criterion what result would fail it.** If none would, it is a record and not a criterion. Read it against `testing-strategy.md` and `validation-strategy.md` too.
- **Name no later phase, cycle or follow-on that nobody asked for.** One that was asked for cites where. "Later" stands only with a named event that somebody can observe.
- **An open question** stands once, on the page of the delivery plan or the strategic plan that it holds up, and begins `Open, for the owner:`, or says who else answers it. Work that needs the answer has no file yet.
- **Once the plan exists, it is the source.** The page it was written from links to it, and keeps only what the plan has no place for.

**Some work needs [one thing more in its plan](../../../.agent/skills/planning/plan/references/special-cases.md):** a job card, and work that builds something, joins with a vendor, delivers data, applies "all of" a list, or changes a live setting or shared state.

### 5. Estimate

- **Base it on the working time of like work, waits left out:** a pace measured with its waits is not that of the work. A tested module copied with its tests is sized in minutes, not as fresh code. With no like work to go by, say so.
- Count first the pull requests, and the files that use what is to change.
- A work plan whose estimate is over ten minutes is split before it starts. A run that passes ten finishes what is in hand. Then comes a **step back**: the Coordinator who runs the work asks whether it still serves its purpose, and decides to go on, reshape it or stop.
- The owner's guide to the time is a yardstick and never a deadline. Estimate what is left as you go: past twice the guide, stop and reshape the work, since its shape is wrong, not its speed.
- Where a decision widens work that is agreed, put the new cost to the owner. All of the work waits for the answer. Record it in the plan, with its bound.

### 6. Check it

Before each commit that changes a plan, stage every change under that repository's `tiers/`, so that what is checked is what is committed. Then run [the plans command](#only-in-this-repository). Mend each error.

### 7. Have it agreed

**Show the owner only a new strategic plan, one with nothing agreed above it, or one that changes what was agreed.** Call its reviewers first, as the rule `invoke-code-experts` says. Write `agreed` only from the owner's answer, with `version: new`: the yes covers the text as it stands, so a changed text asks for a new one. Only `state` and `requests` may change without one. An agreed outline that is on `main` may gain `checkpoints` and `stages`, and nothing else. A sketch that becomes `active`, and an `inactive` initiative that does, need a new yes: the earlier one started nothing. Work under a new strategic plan waits for it. Work under an agreed strategic or delivery plan needs no yes of its own.

### 8. Change it, and end it

When a decision changes a plan, change the plan in the pull request that carries the decision, and never in a later one. Search the whole plan for what rested on the old one, and tell whoever asked what else moved. Before you rewrite a plan that no longer matches what it describes, read the thing itself: the plan's own claims may be wrong.

**To end a plan, or loosen a criterion, follow [the page on ending](../../../.agent/skills/planning/plan/references/ending-a-plan.md).** Put any design that other work will rest on in a decision record that the plan cites. A plan under `tiers/` stays where it is.

## Invariants

- **A plan may be wrong, or no longer useful.** Whoever carries it out first tests what it rests on, and writes into it what they had to change.
- **Work found on the way is done now, planned or, unless the owner asked for it, left, with the reason.** The upkeep page says when to do it now.
- **Never turn the owner's silence into a decision.**
- **Two records that disagree are both named,** with their places, and whoever decides is asked.
- **Nothing internal goes into a public repository's plan.**

## Done When

- **Written or changed:** it is committed, and its check names no error in it: the plans command, or for an older node the estate validator.
- **Made live:** its `state` says so, and the Goal lets its work start.
- **Ended:** its `state` says how. A stopped one says why, what is not met, and what would bring it back.
- **No file:** whoever asked has the place where it is settled, the Coordinator knows that the plan is full, or the owner has the question of its place.

## Only in this repository

- **The plans command** is `pnpm agent-tools:plans`, run in this checkout. It needs `pnpm agent-tools:build` first, and again after a pull.
- **For another repository's plans,** give `--root <repository>=<path>`: its name without its owner, and the whole path of its `tiers` folder, such as `--root seed-library=/work/seed-library/.agent/plans/tiers`.
- **The estate validator** is `pnpm --filter @oaknational/agent-tools validate-plan-corpus`.
- **`--files` and `--records`** give it another repository's checkout, and the folders of decision records and things in use: see `--help`.
- **Where the table of tiers differs** from `.agent/ontologies/planning/planning.ttl`, that file is right.
- **In `.agent/`:** `tiers/` is in `plans/`; `principles.md` and the two strategies in `directives/`; the rules in `rules/`.

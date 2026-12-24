---
name: oak-plan
description: "Write a valid plan: vision, initiative, strategic, delivery or work plan, job card, or older *.plan.md node or runbook. Use when work needs a plan, or a plan or planning rule is revised, split or closed. Not for usefulness (user-value)."
---

<!-- Generated from `.agent/skills/planning/plan/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Plan

## Applicability

- **Use when**: work, a repair included, needs a plan before it starts; a plan is changed, made live, full or ended; or the planning framework itself is to change.
- **Not for**: what a thing is good for, and to whom (`user-value`); what a thing must do or can promise (`specification`); tickets (`ticket-management`).
- **Right looks like**: a new file that truly serves its parent or restores something, and from which a stranger to it can start; a changed plan that nowhere says the old thing; an ended plan that says how; or no file, and the reason told.
- **Wrong looks like**: an initiative invented so that a job can have a file; a job printed as ready while what it needs is not there; a choice of design left to whoever builds.

## Goal

The plan is committed where it belongs, its check finds no error in it, and the agent who takes it up can work from it alone. Where the work serves no plan and restores nothing, or is settled already, there is no file, and whoever must know is told.

These hold for as long as the work runs. "The owner" is the human engineer whom the work is for.

- **Work under a plan in `tiers/` starts only when that plan, or one that it serves in turn, has `agreed`,** or when it is upkeep of a thing in use.
- **An older node, which is a plan in a `*.plan.md` file, governs no work** until the owner has ratified it, or has ratified the strategic node that names it, fixes its mechanism and leaves its writing to the Implementer.
- **Only the owner loosens, drops or leaves unmet what the owner agreed,** and only the owner ends an initiative. Any other criterion is loosened only when a Reviewer who neither planned nor built the work finds it not appropriate. The owner is told.
- **A plan with a criterion missed is not `done`.** A merged pull request, a closed session or a green gate does not show that one is met.
- **Upkeep goes to the owner** when it is bigger than one delivery plan, or when only wording decides whether it is upkeep. So does removing the cause, at the third repair of one thing; the repair itself goes ahead.
- **Whoever runs the work keeps its limits:** four agents at once, and two fixes and reruns. A mend that ends harm to people never waits for the count.

## Before You Start

- **Is anybody being harmed now?** Ending that comes before any plan.
- **New to the framework, or about to run the work under a plan?** Read [the planning ontology's page](../../../.agent/skills/planning/plan/references/planning-ontology.md): its first part for the one, its limits for the other.
- **In another repository,** read its own rules first, in its `AGENTS.md` or `CLAUDE.md`: they decide whether you may write there, and how.
- **Changing a term, a field, a limit, a check, a message or a template of the planning framework itself?** Plan that work like any other, and make the change by [its own page](../../../.agent/skills/planning/plan/references/changing-the-framework.md). What the owner set or agreed changes only on the owner's word.

## Workflow

### 1. Look for what is settled already

**For a work plan under a given delivery plan, or a job card under a given work plan,** read what that plan links to, and no more. Where a fact that the work needs is not there, look for it as below, the record of the owner's answers first, before you ask. Then go to step 2. For all other work:

1. Search the plans, ended ones too, the decision records, the skills, the rules and the record of the owner's answers for the plan's central noun, not for your own words for the idea. **If the thing is there already, or was declined or stopped, write no plan:** tell whoever asked, with the place. Else cite what is agreed, and add only what it lacks. The owner's word now beats an old plan or refusal: name it, dated, and go on. Safety limits and standing bans hold.
2. For a vision, an initiative or a strategic plan, and for any request that names a solution ("we need X"), first write down the gap, whom it harms, why you think it happens, and what success looks like.
3. Where it is not settled what the work is good for, go to `user-value`; where it is not settled what a thing that a step relies on must do, go to `specification`. Never invent the answer in the plan. Only the steps that rest on it wait.
4. Take each question that is left through the decision lenses of `principles.md`, and write the answer into the plan with the lens that gave it. Ask the owner only what they leave open, or what is the owner's alone.

### 2. Find where the work belongs

Where a plan needs a parent, none exists that it can truly serve, and it restores nothing, **write no plan file, name no false parent, and put the question of its place to the owner.** Ask only that, and say what you looked at and where the work might belong. Small work may need no plan file: `start-right` says when, under "Work Shape and Simple Plan". A standing runbook needs no parent. Nor do a vision and an initiative, but **a new one is written only at the owner's word.**

**A repair, an advisory or maintenance goes by [the page on upkeep](../../../.agent/skills/planning/plan/references/upkeep.md) first.**

A plan goes where the plan it serves is: under `tiers/` if that is there, else as an older node. A vision, an initiative, and a plan that `restores` something go under `tiers/`. A work plan serves only a delivery plan under `tiers/`, and never an older node.

**For an older node, [its own page](../../../.agent/skills/planning/plan/references/older-plans.md) takes the place of steps 3, 6 and 7, and says how it ends.** For every other plan, the tier gives the folder under `tiers/`:

| Tier | What it is | Folder, and a file name | Most |
| --- | --- | --- | --- |
| Vision | What the repository is for, changed by the owner | `vision.md` itself | 30; 1,500 |
| Initiative | One change that is wanted, for named people | `initiatives/library-hours.md` | 40; 2,000 |
| Strategic plan | One bet that can be finished, for an initiative | `strategic-plans/library-hours.md` | 130; 10,000 |
| Delivery plan | Steers work plans to a usable result or evidence | `delivery-plans/library-hours-2.md` | 120; 15,000 |
| Work plan | One Implementer's ten minutes, nothing undecided | `work-plans/library-hours-2-03.md` | 40; 4,500 |
| Job card | Closed steps for the smallest model | `job-cards/mark-tools.md` | 60; 4,000 |

A **bet** is an outcome pursued because it is expected to serve the initiative. Its `appetite` is how many delivery plans it may start, and is never raised.

A delivery plan takes the name of its strategic plan, with the next number that none has had. A work plan takes the name of its delivery plan, with its own `number`, the next unused there, in two digits. Every other plan, and one that `restores` something, is named by a few words. None is named `README.md`, which the command passes over. A file keeps its name for good. "Most" is lines and characters, without the front matter, and binds a plan until it ends.

A job card may ask for something to be recognised, and never for a choice. It is replaced, and not edited. No two cards write the same file.

Where a request could mean plans at two tiers, say which you take, and why. Never take the higher one by default.

**Is there room?** Where the delivery plan already has twelve work plans, counting those closed, add none: stop, and tell the Coordinator who runs it. A fix or a rerun inside a work plan is not counted.

### 3. Make the file

1. Copy the tier's template from `assets/`, beside this file, and fill it in, as its comments say. Add no field or heading: the command refuses them.
2. **A delivery plan stays `named`,** with only a summary and its Intent on its page, until it is the next one and its first work plan can have a file. Then write it in full, and make that work plan with it.
3. **A work plan gets its file only when each thing that it waits for can be named by an edge,** an entry in its `edges`. Otherwise the plans command prints it as ready while what it needs is not there. If it waits for anything, [what an edge can name](../../../.agent/skills/planning/plan/references/waiting.md) says how to write that, and where the work stands until then.
4. **Where a new work plan `serves` a delivery plan, write its `id` there too:** in `stages`, and in `pull_requests` under the one that carries it, or a new one. Where there is one stage, choose the `midpoint` when the second work plan is added, and again at each later one. The command does not notice a work plan that is left out.

### 4. Write what no check can see

- **Ask the six questions** of the rule `plan-body-first-principles-check` before you write.
- **Leave no choice of mechanism to the builder.** Design comes first, then the plan, then the building. A plan that would have to choose one goes back to the plan above it.
- **Ask of each criterion what result would fail it.** If none would, it is a record and not a criterion. Read it against `testing-strategy.md` and `validation-strategy.md` too: one that a directive forbids is otherwise found after the work.
- **Name no later phase, cycle or follow-on that nobody asked for.** One that was asked for cites where. "Later" stands only with a named event that somebody can observe.
- **An open question** stands once, under the heading of what it holds up, and begins `Open, for the owner:`, or says who else answers it. If the work cannot start without the answer, it is also an edge.
- **Once the plan exists, it is the source.** The page it was written from links to it, and keeps only what the plan has no place for.

**Some work needs [one thing more in its plan](../../../.agent/skills/planning/plan/references/special-cases.md):** work that builds something, joins with a vendor, delivers data, applies "all of" a list, or changes a live setting or shared state.

### 5. Estimate

- **Base it on the working time of like work, waits left out:** a pace measured with its waits is not that of the work. A tested module copied with its tests is sized in minutes, not as fresh code. With no like work to go by, say so.
- Count first the pull requests, and the files that use what is to change.
- A work plan whose estimate is over ten minutes is split before it starts. A run that passes ten finishes what is in hand. Then comes a **step back**: the Coordinator who runs the work asks whether it still serves its purpose, and decides to go on, reshape it or stop.
- The owner's guide to the time is a yardstick and never a deadline. Estimate what is left as you go: past twice the guide, stop and reshape the work, since its shape is wrong, not its speed.
- Where a decision widens work that is agreed, put the new cost to the owner. All of the work waits for the answer.

### 6. Check it

Before each commit that changes a plan, stage every change under that repository's `tiers/`, so that what is checked is what is committed. Then run [the plans command](#only-in-this-repository). Mend each error, and read the warnings.

### 7. Have it agreed

**Show the owner only a new strategic plan, one with nothing agreed above it, or one that changes what was agreed.** Call its reviewers first, as the rule `invoke-code-experts` says. Write `agreed` only from the owner's answer. Work under an agreed plan, and upkeep, need no yes of their own.

### 8. Change it, and end it

When a decision changes a plan, change the plan in the pull request that carries the decision, and never in a later one. Search the whole plan for what rested on the old one, and tell whoever asked what else moved. Before you rewrite a plan that no longer matches what it describes, read the thing itself: rewritten from its own claims, a plan keeps their errors.

**To end a plan, or loosen a criterion, follow [the page on ending](../../../.agent/skills/planning/plan/references/ending-a-plan.md),** or for an older node its own page. Put any design that other work will rest on, such as a boundary or a contract, in a decision record that the plan cites. A plan under `tiers/` stays where it is.

## Invariants

- **A plan may be wrong, or no longer useful.** Whoever carries it out first tests what it rests on, and writes into it what they had to change.
- **Work found on the way is done now, placed in a plan, or not done, with the reason.** The page on upkeep says when it may be done now.
- **Silence is no answer.** Never turn the owner's silence into a decision.
- **Two records that disagree are both named,** with their places, and whoever may decide is asked.
- **Nothing internal goes into a plan in a public repository.**

## Done When

- **Written or changed:** it is committed, and its check names no error in it: the plans command, run on what was staged, or for an older node the estate validator. Each new work plan that `serves` a delivery plan stands in its lists.
- **Made live:** its `state` says so, and it or a plan above it is agreed, or it is upkeep of a thing in use.
- **Ended:** its file says how, and names each criterion that is not met. For a delivery plan under `tiers/`, the step back is written down.
- **No file:** whoever asked has the place where it is settled, the Coordinator knows that the plan is full, or the owner has the question of its place.

## Only in this repository

- **The plans command** is `pnpm agent-tools:plans`, run in this checkout. It needs `pnpm agent-tools:build` first, and again after a pull.
- **For another repository's plans,** give `--root <repository>=<path>`: its name without its owner, and the whole path of its `tiers` folder, such as `--root seed-library=/work/seed-library/.agent/plans/tiers`.
- **The estate validator** is `pnpm --filter @oaknational/agent-tools validate-plan-corpus`.
- **Where the table of tiers differs** from `.agent/ontologies/planning/planning.ttl`, that file is right.
- **In `.agent/`:** `tiers/` is in `plans/`; `principles.md` and the two strategies in `directives/`; the rules in `rules/`.

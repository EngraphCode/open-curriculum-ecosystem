---
name: oak-plan
description: "Write or run a plan: vision, initiative, strategic, delivery or work plan, job card, older *.plan.md node or runbook. Use when work needs one, or a plan or planning rule is run, revised, split, closed, or meets a limit. Not for value (user-value)."
---

<!-- Generated from `.agent/skills/planning/plan/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Plan

## Applicability

- **Use when**: work, a repair included, needs a plan first; or a plan is run, changed, made live or ended, or meets a limit.
- **Not for**: what a thing is good for (`user-value`); what it must do or promise (`specification`); tickets (`ticket-management`).
- **Right looks like**: a new file that truly serves its parent or restores something, and from which a stranger to it can start; a changed plan that nowhere says the old thing; an ended plan that says how; or no file, and the reason told.
- **Wrong looks like**: an initiative invented so that a job can have a file.

## Goal

The plan is committed where it belongs, its check finds no error in it, and the agent who takes it up can work from it alone.

These hold while the work runs. "The owner" is the human engineer whom the work is for.

- **Work under a plan in `tiers/` starts only when its delivery plan or its strategic plan has `p:hasAgreement`.** An agreed vision or initiative is not enough. A new delivery plan also waits until the owner has [signed its list of objectives](../../../.agent/skills/planning/plan/references/running-a-plan.md#the-owners-own-words). Upkeep: see [when it needs a yes](../../../.agent/skills/planning/plan/references/upkeep.md#when-it-needs-a-yes).
- **An older node, a plan in a `*.plan.md` file, governs no work** until the owner has ratified it, with [two exceptions](../../../.agent/skills/planning/plan/references/older-plans.md#have-it-ratified). Upkeep that needs no yes is one.
- **Only the owner loosens, drops or leaves unmet what the owner agreed,** and only the owner ends an initiative. Any other criterion is loosened only when a Reviewer who neither planned nor built the work finds it not appropriate, and the owner is told.
- **Whoever takes up a work plan puts its checks in place first:** each `test`, `lint` and `tool` of its criteria, in its `p:runs` file.
- **A plan with a criterion missed is not `done`.** A merged pull request, a closed session or a green gate does not show that one is met. Nor is the plan `done` before somebody who did not make it has [held it against the owner's own words](../../../.agent/skills/planning/plan/references/running-a-plan.md#the-owners-own-words).
- **Upkeep is ordinary work, and every item [takes a place](../../../.agent/skills/planning/plan/references/upkeep.md#what-it-takes).** It goes to the owner when it is bigger than one delivery plan, or when only wording decides whether it is upkeep. So does removing the cause, at the third repair of one thing; the repair itself goes ahead.
- **Whoever runs the work keeps its limit:** two fixes and reruns. A mend that ends harm to people never waits for the count.

## Before You Start

- **Is anybody being harmed now?** End that before any plan. Whoever must approve a change to the live thing still does.
- **New to the framework?** Read the first part of [the planning ontology](../../../.agent/skills/planning/plan/references/planning-ontology.md).
- **Running a plan?** Read [the page on it](../../../.agent/skills/planning/plan/references/running-a-plan.md).
- **Is a limit or a number of plans passed, or in the way?** Go by [the page on limits](../../../.agent/skills/planning/plan/references/when-a-plan-meets-a-limit.md), and split by [its own](../../../.agent/skills/planning/plan/references/splitting.md). A number stops nothing. Nothing goes round a limit.
- **In another repository,** read its own rules first, in its `AGENTS.md` or `CLAUDE.md`: they say whether and how you may write.
- **Changing a term, a field, a limit, a check, a message or a template of the planning framework itself?** Plan it like any other work, by [its own page](../../../.agent/skills/planning/plan/references/changing-the-framework.md). What the owner set or agreed changes only on the owner's word. For a fault you find there, read [its first part](../../../.agent/skills/planning/plan/references/changing-the-framework.md#a-fault-that-you-find).

## Workflow

### 1. Look for what is settled already

**A repair, an advisory or maintenance goes by [the page on upkeep](../../../.agent/skills/planning/plan/references/upkeep.md) first.**

**For a work plan under a given delivery plan, or a job card under a given work plan,** read only what that plan links to and the register of requests. If a fact is not there, look for it as below, the record of the owner's answers first, before you ask. Then go to step 2. For all other work:

1. Search the plans, ended ones too, the decision records, the skills and the record of the owner's answers for the plan's central noun, not your own words for the idea. **If the thing is there, was declined, or stopped and what would reopen it has not happened, write no plan:** tell whoever asked, with the place. Else cite what is agreed, and add only what it lacks. The owner's word now beats an old plan or refusal: name it, dated, and go on. Safety limits and standing bans hold.
2. For a vision, an initiative or a strategic plan, and for any request that names a solution ("we need X"), first write down the gap, whom it harms, why you think it happens, and what success looks like.
3. If what the work is good for is not settled, go to `user-value`; if what a thing that a step relies on must do is not, to `specification`. Never invent the answer in the plan. Only the steps that rest on it wait.
4. Take each question left through the [decision lenses](../../../.agent/skills/cognition/reason/references/decision-lenses.md), and write the answer into the plan with its lens. Ask the owner only what they leave open, or what is the owner's alone.

**For any plan or decision record, first [look up the owner's requests](../../../.agent/skills/planning/plan/references/requests.md) that it answers.**

### 2. Find where the work belongs

Where a plan needs a parent, none exists that it can truly serve, and it restores nothing, **write no plan file, name no false parent, and ask the owner where it belongs.** Ask only that; say what you looked at and where it might fit. **Only a change that is quicker to make than its plan is to write, and that also has a low impact, needs no plan file.** Only a vision and a standing runbook need no parent. **A new vision or initiative is written only at the owner's word.**

**While `tiers/` has no `planning-vision.ttl` or `.md`, only a vision goes there:** any other plan, even a repair, is an older node. With a vision there, a plan goes where the plan it serves is. An initiative, and a plan that `p:restores` something, go under `tiers/`. A work plan serves only a delivery plan under `tiers/`.

**For an older node, [its own page](../../../.agent/skills/planning/plan/references/older-plans.md) takes the place of steps 3, 6 and 7, and says how it ends.** For every other plan, the tier gives the folder under `tiers/`:

| Tier | What it is | Folder, and a file name | Most |
| --- | --- | --- | --- |
| Vision | What the repository is for, changed by the owner | `planning-vision.ttl` itself | 30; 2,000 |
| Initiative | One change that is wanted, for named people | `initiatives/library-hours.ttl` | 40; 2,000 |
| Strategic plan | One bet that can be finished, for an initiative | `strategic-plans/library-hours.ttl` | 130; 10,000 |
| Delivery plan | Steers work plans to a usable result or evidence | `delivery-plans/library-hours-2.ttl` | 120; 15,000 |
| Work plan | One Implementer's ten minutes, nothing undecided | `work-plans/library-hours-2-03.ttl` | 40; 4,500 |
| Job card | Closed steps for a small model | `job-cards/mark-tools.ttl` | 60; 4,000 |

A **bet** is an outcome pursued because it is expected to serve the initiative. Its `p:appetite` is how many delivery plans it may start, and is never raised.

A delivery plan takes its strategic plan's name, with the next number that none has had. A work plan takes its delivery plan's, with the next number unused there, in two digits. Any other plan, and one that `p:restores`, is named by a few words. None is named `README.md`. A file's name never changes. "Most" is lines and characters of prose.

A job card asks for one thing to be recognised, never for a choice. Only its `p:answersRequest`, and the `p:state` of a repair by itself, are ever edited: a better card is a new file, and the old one is taken out. No two cards of one work plan write the same file.

Where a request could mean two tiers, say which you take, and why: never the higher by default.

**Does it pass twelve work plans in the delivery plan,** ended ones too? Add it, tell its Coordinator, and go by the page on limits. A fix or rerun is not counted.

### 3. Make the file

1. Start it with `pnpm agent-tools:plans --new <level> <file>`, by the folder and the name of step 2, and [with the tools built](#only-in-this-repository). The level is `vision`, `initiative`, `strategic-plan`, `delivery-plan`, `work-plan` or `job-card`. The file has ids of its own, and the command prints what is missing. Fill it in by the comments of the tier's template in `assets/minuteabouts/plans/`, and use no other term. For each thing that you add, take an id from `pnpm agent-tools:plans --ids <number>`. `--stamp` writes the version: run it after each change. It refuses a new file until the title is written, and the text of each decision, criterion and proof.
2. **A delivery plan stays `named`,** with no `p:hasCheckpoint` or `p:hasStage`, until it is the next one and its first work plan can have a file. Then write it in full, and make that work plan and its list of objectives with it. It is next to write when none before it, by `p:place`, is still `named`.
3. **A work plan gets its file only when each thing that it waits for has one,** so that `p:waitsFor` can name it. Until then, see [the page on waiting](../../../.agent/skills/planning/plan/references/waiting.md).
4. **Where a new work plan `p:serves` a delivery plan, write its id there too,** in what the pull request `p:carries`. With one stage, choose the `midpoint` again, near the middle, at each work plan added.

### 4. Write what no check can see

- **[Put these questions to a plan](../../../.agent/skills/planning/plan/references/special-cases.md#before-you-write)** before you write it.
- **Leave no choice of mechanism to the builder.** Design comes first, then the plan, then the building. A plan that would have to choose one goes back to the plan above it.
- **Ask of each criterion what result would fail it.** If none would, it is no criterion. Read it against `testing-strategy.md` and `validation-strategy.md` too.
- **Name no later phase, cycle or follow-on that nobody asked for.** One that was asked for cites where. "Later" must say what it depends on, and why, not a named event.
- **An open question** stands once, in the delivery or strategic plan that it holds up, and begins `Open, for the owner:`, or says who else answers it. Work that needs the answer has no file yet.
- **Once the plan exists, it is the source.** The page it was written from links to it, and keeps only what the plan cannot hold.

**Some work needs [one thing more in its plan](../../../.agent/skills/planning/plan/references/special-cases.md):** a job card, and work that gives anybody a command to run, builds something, joins with a vendor, delivers data, applies "all of" a list, or changes a live setting or shared state.

### 5. Estimate

- **Base it on the working time of like work, waits left out.** If there is none, say so.
- Count first the pull requests, and the files that use what is to change.
- A work plan whose estimate is over ten minutes goes by the page on limits before it starts. A run that passes ten finishes what is in hand. Then comes a **step back**: its Coordinator asks whether it still serves its purpose, and decides: go on, reshape or stop.
- The owner's guide to the time is a yardstick, never a deadline. Estimate what is left as you go: past twice the guide, stop and reshape the work.
- Where a decision widens agreed work, tell the owner what it adds and lets somebody do. It all waits for the answer. Record it in the plan, with its bound.

### 6. Check it

Before each commit that changes a plan, stage every change under that repository's `tiers/`: what is checked is then what is committed. Then run [the plans command](#only-in-this-repository), and mend each error: one about a limit goes by the page on limits.

### 7. Have it agreed

**Ask for `p:hasAgreement` only on a new strategic plan, a plan with nothing agreed above it, or one that changes what was agreed.** Call its reviewers first. Write it only from the owner's answer, with `v:new`: the yes covers that text, so a change needs a new one. Only `p:state`, `p:answersRequest` and `p:hasPause` may change without one. An agreed outline on `main` may gain `p:hasCheckpoint` and `p:hasStage`, and nothing else. A sketch that becomes `active`, and an `inactive` initiative that does, need a new yes: the earlier one started nothing. Work under a new strategic plan waits for it. Under an agreed strategic or delivery plan nothing needs its own, but the owner signs each new delivery plan's list of objectives.

### 8. Change it, and end it

When a decision changes a plan, change it in the decision's own pull request, never in a later one. Search the whole plan for what rested on the old one, and tell whoever asked what else moved. Before you rewrite a plan that no longer matches its subject, read that itself.

**To end a plan, or loosen a criterion, follow [the page on ending](../../../.agent/skills/planning/plan/references/ending-a-plan.md).** Put a design that other work rests on in a decision record that the plan cites.

## Invariants

- **A plan may be wrong, or no longer useful.** Whoever carries it out first tests what it rests on, and writes into it what they had to change.
- **Work found on the way is done now, planned or, unless the owner asked for it, left, with the reason.** The upkeep page says when to do it now.
- **Never turn the owner's silence into a decision.**
- **Name both of two records that disagree,** with their places, and ask whoever decides.
- **Nothing internal goes into a public repository's plan.**

## Done When

- **Written or changed:** it is committed, and its check names no error in it: the plans command, or for an older node the estate validator.
- **Made live:** its `p:state` says so, and the Goal lets its work start.
- **Ended:** its `p:state` says how.
- **No file:** whoever asked knows where it is settled, or the owner has the question of its place.

## Only in this repository

- **The plans command** is `pnpm agent-tools:plans`, run in this checkout. It needs `pnpm agent-tools:build` first, and again after a pull.
- **For another repository's plans,** give `--root <repository>=<path>`: its name without its owner, and the whole path of its `tiers` folder.
- **The estate validator** is `pnpm --filter @oaknational/agent-tools validate-plan-corpus`.
- **In `.agent/`:** `tiers/` is in `plans/`; the two strategies in `directives/`; reviewers in `memory/executive/invoke-code-experts.md`.

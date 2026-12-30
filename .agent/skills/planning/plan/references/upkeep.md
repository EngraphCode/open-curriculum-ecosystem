# Plan: a repair, an advisory or maintenance

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this before you place work that puts right, protects or keeps something that is already in use, and when you find something that nobody asked about.

## Where to begin

1. **Is anybody being harmed now?** Then end that first, in the quickest safe way, such as going back to the version that worked. People whom a page misleads are being harmed. Ending it waits for no plan. Whoever has to approve a change to the live thing still does. Plan only what is left after it.
2. **Has the owner paused the thing?** Then the work waits, and gets no plan. Leave its signal where it is. The command refuses the repair of a criterion under an initiative that is `inactive`. A thing in use names no initiative, so there the Coordinator who runs the plans judges it before the repair starts.
3. **Did it work before?** For a bug fix, find the earlier commit or day when it did, and show that it now fails. What never worked is new work: go back to step 1 of the skill.
4. **Did a plan that is still running break it?** Then it is a fix inside that plan, which counts against that plan's cap on fixes, and gets no plan of its own. A break comes from outside only if it also fails on the commit that the plan started from. Where that is doubtful, it is a fix.
5. **Is it upkeep at all?** Use the test in the next section.
6. **Place it** by the table. As long as the repository has no `tiers/planning-vision.md` in `.agent/plans/`, nothing in the table passes the check, and a repair that needs a file is [an older node](older-plans.md). Small upkeep of a thing in use needs none: [it goes ahead without one](#when-it-needs-a-yes).

| The work                                           | What it points to                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| One repair, or the answer to one advisory          | A work plan that `restores`                                                        |
| A repair of closed steps, of two minutes at most   | A job card that `restores`, with a `state`: `open`, then `done`                    |
| A repair too large for one work plan               | A delivery plan that `restores`. Its work plans serve it                           |
| Maintenance that a live plan's own work needs      | An ordinary work plan, which `serves` that delivery plan                           |
| A batch of maintenance the size of a delivery plan | A delivery plan that `serves` the strategic plan that it keeps, while that is open |
| Other maintenance of one thing                     | A work plan that `restores`, or a job card that does where its steps are closed    |

- **`restores` names one thing, by its `id`:** as `criterion`, one of a strategic plan that has been accepted, since the plan is `done` or a delivery plan that is `done` advanced the criterion; or as `thing`, a thing in use. A thing in use has a file of its own, with `type: ThingInUse`, a `title` and its `path`, in a folder that the command is given with `--records`. In this repository CI gives the command no such folder, and so refuses each plan that restores a `thing`, with `links-nowhere`. As long as that is so, small upkeep of a thing goes ahead [with no plan file](#when-it-needs-a-yes), and a larger repair is an older node too.
- **A job card** for a step of a work plan that `restores` serves that work plan. A card that is upkeep by itself can hold no `agreed`. For a thing in use it needs none, and for a criterion it needs that of the strategic plan which holds it. The reviewer looks whether it hides new work, or is one job cut into several.
- **A batch of maintenance** counts against the appetite of the strategic plan that it serves, with no recorded advance. It need not name a criterion in `advances`.
- **Upkeep bigger than one delivery plan** goes to the owner. Under `tiers/` there is no standing initiative or plan for upkeep. This repository has one among its older nodes, `.agent/plans/strategic/maintenance.plan.md`, and it holds: to fix what a code analyser finds serves it.

## What is upkeep, and what is new work

**Upkeep** keeps a delivered thing doing what it was accepted to do, without changing its intent or its acceptance criteria. It has three classes:

- **A critical advisory:** a published advisory, rated critical, on something in use. Its priority covers only the smallest change that removes the exposure.
- **A bug fix:** behaviour that worked before is broken, whatever broke it, unless a plan that is still running did.
- **Maintenance:** the work keeps a thing in use working while nothing is broken. Following a change outside, which the work names, and removing what nothing uses are examples. It changes nothing about what the thing is for or what its users can do: work that does is new work.

**New work** changes what a thing is for, or what its users can do, agents and maintainers included. A feature is new work, and so is correcting a misalignment of intent that is already built.

**The test:** does the work change what the thing is for, or what its users can do? If not, it is upkeep. The Coordinator who runs the item says which it is, and of which class, and not the agent that does it. Where the answer depends on wording, it goes to the owner before the work starts. A plan that has started keeps its `kind`, the plan that it serves and what it restores. If one of them was a mistake, it is stopped, and a new plan of the right kind is written.

## When it needs a yes

| The upkeep | What it needs before it starts |
| --- | --- |
| The answer to a critical advisory on a thing in use | No yes. An answer the size of a delivery plan has its [signed list of objectives](running-a-plan.md#the-owners-own-words) first, like any delivery plan. |
| A bug fix or maintenance of a thing in use that is one work plan, or one job card by itself | No yes. The Coordinator says first that it is upkeep, and of which class. Whoever must approve a change to the live thing still does |
| A repair or maintenance of a criterion | The owner's `agreed` on the strategic plan that holds the criterion |
| Any other upkeep of a thing in use that is the size of a delivery plan | `agreed` on itself, or on the strategic plan that it serves, and its [signed list of objectives](running-a-plan.md#the-owners-own-words) |

**Where no plan file can hold it:** as long as the repository has no vision under `tiers/`, or its CI refuses a `thing`, upkeep of a thing in use that needs no yes in this table, and that is one job no larger than a work plan, goes ahead with no plan file, as work that is [done now](#something-found-with-no-outside-signal). Its commit says what shows that it is done, and who checked it. It has a pull request of its own, which names it as upkeep and gives its class, such as maintenance. The description of that pull request holds this exact line:

```text
Small upkeep: goes ahead without an agreement of its own.
```

In this repository anybody with `gh` lists them all, open, merged and closed, by one search:

```bash
gh pr list --repo EngraphCode/open-curriculum-ecosystem --state all --limit 1000 \
  --search '"Small upkeep: goes ahead without an agreement of its own." in:body'
```

This holds until the plans are in use here and CI takes a `thing`. From then on small upkeep has a plan file, and the list that the command prints takes over.

Work that `main` has under another plan is no upkeep because its `kind` was changed: it still needs the agreement.

**The list.** Under "Goes ahead without an agreement of its own" the command prints upkeep that goes ahead or has ended, with what it restores: bug fixes and maintenance of a thing in use, the answers to critical advisories on one, and maintenance of a criterion, with the strategic plan whose agreement covers it. Small maintenance that was stopped is there too. Under errors the list is printed as well, and a plan in error may be missing from it, or be on it although it is refused. It leaves out:

- repairs and answers to advisories that were stopped;
- delivery plans that were stopped or have not started;
- repairs of a criterion, and upkeep that has an `agreed` of its own;
- the work of a live delivery plan;
- small upkeep that was done with no plan file, which has only its commit and its pull request, and is found by the search above.

The Coordinator and the reviewer read the list, and look for new work in it, and for one job that was cut into several.

Ending harm waits for none of these.

## What it takes

Upkeep is real work, however often it comes back. **Every item takes one of the four live places, a small one too,** until it ends. The four is [for a time](planning-ontology.md#a-strategic-plan-and-its-limits), and it was three before.

- **An item the size of a delivery plan** takes its place by being `live`.
- **A work plan or a job card that is upkeep by itself** takes a place that the command does not count, so the Coordinator counts it. It has two fixes and reruns of its own. Maintenance that a live plan needs is no item by itself: it is one of that plan's twelve.
- **Where no place is free, other work is paused:** the lowest-priority live work, at the end of the work plan or job card in hand. For upkeep the size of a delivery plan, the paused plan becomes `yielded`. It still counts against its appetite, and takes the place back when the upkeep has ended. For a smaller item the paused plan stays `live`, since the command refuses `yielded` there, and starts no job until the item has ended. It may say so in `paused`, where a record paused it.
- **Only where no other work can safely be paused or finished first is there one extra place.** It is for upkeep alone, ends with the item, and there is never a second. The command refuses a fifth `live` delivery plan there too: ask the owner before one starts.
- But for the batch of maintenance, upkeep counts against no initiative's limits and no strategic plan's appetite.

## The order of priority

1. **Harm** to people that is happening now is outside the planning structure. Removing it is always first, wherever the thing belongs.
2. **Critical advisories, then bug fixes,** before every initiative.
3. **The initiatives, in the order of their `priority`.** The planning framework's is first. In each, maintenance, then features. Inward-facing work counts as features.
4. **What reaches no initiative,** maintenance first.

A repair of the planning framework waits where a feature would remove what it repairs.

The order guides judgement. Work in hand finishes the work plan or job card that it is on, then yields.

## When the cause is not known

A work plan leaves nothing to decide, so a mend cannot be planned before its cause is known.

- **If finding it is short,** and the mend will then leave no choice, finding it is the first step of the one job.
- **Otherwise finding it is a job of its own.** Its criterion is that something, such as a test, fails now and passes on the version that worked, and that the cause is named. Until that is done, the mend is a line under "Job" in the plan that finds the cause. Whoever ends that plan makes the file for the mend.

## Something found, with no outside signal

**Work that somebody should do is done now, placed in a plan, or, if the owner did not ask for it, not done, with the reason.** "Done now" is for work that needs no new yes, and for one job no larger than a work plan. Its commit says what shows that it is done, and who checked it. What needs a second job is placed in a plan. Upkeep that is done now [takes a place](#what-it-takes) too.

Two things are not yet work:

- **An issue** is something that may be wrong and that nobody has judged. Note what was seen, the evidence, and the role that will judge it. It stands on the page that it is about, or on the pull request of the work, and in no plan. When it is judged, it becomes work or is dropped.
- **An idea** never lapses. Write it at once where the project keeps its ideas or, where it has no such place, as a line on the page of its subject that begins `Idea for`. In a public repository use your own words and none of the owner's; if it answers a request of theirs, give the `id` of the request. Tell whoever raised it where it is. Before you plan work on a subject, look for its open ideas in those places, and answer each. Leave an idea open until it is in a plan that will do it, until the owner has acknowledged an answer to it, or until the owner drops it, and link on its line the plan or the owner's answer. If that plan is removed, or ends without doing it, the idea is open again. Calling an idea work or an issue does not close it.

**The same thing repaired a third time is a step back.** The repair itself goes ahead now. Look for its cause while the work is in hand: the command names it under "What has happened". Count bug fixes and answers to critical advisories, and neither maintenance nor a repair that was stopped. This is for upkeep. A third fix inside a running plan goes by [that plan's limits](planning-ontology.md#limits-that-no-program-checks). Removing the cause is a bet, and is put to the owner.

## Judgement, not machinery

Upkeep that is over a limit goes by `split-a-plan`, as any plan does. The parts still need the agreement that the whole needed. It is never merged, relabelled or reclassified to fit a tier, a cap or the order. The reviewer of upkeep asks:

- What behaviour that worked before does it restore, or what does it keep working while nothing is broken? A bug fix adds its proof first.
- Can any user now do something that they could not before?
- Was anything moved to fit a cap or the order?
- Did it stop at "restored"?

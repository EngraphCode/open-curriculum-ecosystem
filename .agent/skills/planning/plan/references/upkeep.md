# Plan: a repair, an advisory or maintenance

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read this before you place work that puts right, protects or keeps something that is already in use, and when you find something that nobody asked about.

## One small urgent repair, in order

1. **End harm to people at once,** in the quickest safe way, such as going back to the version that worked. This is a duty, and waits for no plan, no place and no yes in the table. Whoever must approve a change to the live thing still does, here and below. People whom a page misleads are being harmed, and so are people who cannot use what they rely on. Plan only what is left after it.
2. **Ask the Coordinator** whether it is [upkeep](#what-is-upkeep-and-what-is-new-work), of which class, and which [place](#what-it-takes) it takes. New work, what the owner has paused, and a break that a running plan made do not go this way.
3. **For a thing in use, one job needs no yes from the owner.**
4. **Write its plan,** in this repository [an older node](#in-an-older-node), unless the change is quicker to make than its plan is to write and has a low impact.
5. **For a bug fix, show first** that it worked before and fails now. Then mend that, and nothing more.
6. **Open a pull request of its own,** with the class, which Coordinator said it, and [the exact line](#the-line-in-the-pull-request).

## Where to begin

1. **Has the owner paused the thing?** Then the work waits, and gets no plan. Leave its signal where it is. The command refuses the repair of a criterion under an initiative that is `inactive`. A thing in use names no initiative, so there the Coordinator who runs the plans judges it before the repair starts.
2. **Did it work before?** Find the commit or day when it did. What never worked is new work: go back to step 1 of the skill.
3. **Did a plan that is still running break it?** Then it is a fix inside that plan, which counts against that plan's cap on fixes, and gets no plan of its own. A break comes from outside only if it also fails on the commit that the plan started from. Where that is doubtful, it is a fix.
4. **Is it upkeep at all?** Use the test in the next section.
5. **Place it** by the table. As long as the repository has no `tiers/planning-vision.md` in `.agent/plans/`, nothing in the table passes the check, and a repair that needs a file is [an older node](older-plans.md).

| The work                                           | What it points to                                                                  |
| -------------------------------------------------- | ---------------------------------------------------------------------------------- |
| One repair, or the answer to one advisory          | A work plan that `restores`                                                        |
| A repair of closed steps, of two minutes at most   | A job card that `restores`, with a `state`: `open`, then `done`                    |
| A repair too large for one work plan               | A delivery plan that `restores`. Its work plans serve it                           |
| Maintenance that a live plan's own work needs      | An ordinary work plan, which `serves` that delivery plan                           |
| A batch of maintenance the size of a delivery plan | A delivery plan that `serves` the strategic plan that it keeps, while that is open |
| Other maintenance of one thing                     | A work plan that `restores`, or a job card that does where its steps are closed    |

- **`restores` names one thing, by its `id`:** as `criterion`, one of a strategic plan that has been accepted, since the plan is `done` or a delivery plan that is `done` advanced the criterion; or as `thing`, a thing in use. A thing in use has a file of its own, with `type: ThingInUse`, a `title` and its `path`, in a folder that the command is given with `--records`. In this repository CI gives the command no such folder, and so refuses each plan that restores a `thing`, with `links-nowhere`. As long as that is so, the plan for upkeep of a thing is an older node too, small or large, [but for one exception](#with-no-plan-file).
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
| Upkeep of a thing in use, of any class, that is one work plan, or one job card by itself | No yes, [nor a stamp on an older node of that size](#in-an-older-node). The Coordinator says first that it is upkeep, and of which class |
| A repair or maintenance of a criterion | The owner's `agreed` on the strategic plan that holds the criterion |
| Upkeep of a thing in use that is the size of a delivery plan, the answer to a critical advisory too | `agreed` on itself, or on the strategic plan that it serves, and its [signed list of objectives](running-a-plan.md#the-owners-own-words) |

Work that `main` has under another plan is no upkeep because its `kind` was changed: it still needs the agreement. A `kind` that is changed in one change and made `live` in the next is caught by the reviewer alone.

### In an older node

**Where the table asks for no yes, an older node needs no ratification.** It stays a `sketch`, and its work goes ahead. Its pull request says that too.

**Its `serves` names the current strategic node that needs the thing today.** Where no node needs it but somebody uses the thing today, make up no parent: the repair goes ahead before its plan, its pull request says who uses the thing, and the Coordinator has the missing plan written. Where nobody uses it, it is not repaired.

### With no plan file

**All work has a plan, with one exception: a change that is quicker to make than its plan is to write, and that also has a low impact.** Both halves hold, or there is a plan. That a change is small, or that the owner agreed to it, is not enough.

The change goes ahead as work that is [done now](#something-found-with-no-outside-signal). Its commit says what shows that it is done, and who checked it. It has a pull request of its own, which says why both halves hold.

### The line in the pull request

The description of the pull request holds it as it stands here:

```text
Small upkeep: goes ahead without an agreement of its own.
```

In this repository anybody with `gh` lists them all, open, merged and closed, by one search:

```bash
gh pr list --repo EngraphCode/open-curriculum-ecosystem --state all --limit 1000 \
  --search '"Small upkeep: goes ahead without an agreement of its own." in:body'
```

**The list.** Under "Goes ahead without an agreement of its own" the command prints upkeep that goes ahead or has ended, with what it restores: bug fixes and maintenance of a thing in use, the answers to critical advisories on one, and maintenance of a criterion, with the strategic plan whose agreement covers it. It leaves out:

- repairs and answers to advisories that were stopped;
- delivery plans that were stopped or have not started;
- repairs of a criterion, and upkeep that has an `agreed` of its own;
- the work of a live delivery plan;
- upkeep in an older node or with no plan file, which the search above finds.

The Coordinator and the reviewer read the list and what the search finds, and look for new work in it, and for one job that was cut into several.

## What it takes

Upkeep is ordinary work, however often it comes back. **Every item takes one of the three live places, a small one too,** until it ends.

- **An item the size of a delivery plan** takes its place by being `live`.
- **A work plan or a job card that is upkeep by itself** takes a place that the command does not count, so the Coordinator counts it. It has two fixes and reruns of its own. Maintenance that a live plan needs is no item by itself: it is one of that plan's twelve.
- **Where no place is free, other work makes room.** The lowest-priority live work stops at the end of the work plan or job card in hand, or is finished first. For upkeep the size of a delivery plan, the plan that stops becomes `yielded`. It still counts against its appetite, and takes the place back when the upkeep has ended. For a smaller item that plan stays `live`, since the command refuses `yielded` there, and starts no job until the item has ended.
- **A place is free for a plan only where that plan may run there:** not beside another live plan of its strategic plan, nor beside a live plan that it conflicts with. This holds for every plan.
- **There is one extra place, and only where all four of these hold:**
  1. None of the live plans can be paused safely, or be stopped or finished first.
  2. It is lent for a time, and ends with the upkeep or as soon as an ordinary place is free. The upkeep that has it takes the free place first, before a plan that has yielded and before other upkeep.
  3. Nobody else has it, with the field or without. There is never a second.
  4. The work is upkeep.

  A live delivery plan of upkeep takes it with the field `extra_place`: `because` says why the first holds, and `until` says what ends it. The command refuses what it can see, and its message says what to do. It prints who has the place, with its `because` and its `until`. **It does not judge whether `because` is true: the Coordinator and the reviewer do.** The limit of one live plan in a strategic plan holds here too.

  A smaller item has no such field, and neither has [an older node](older-plans.md), of any size. Where all four hold, **the Coordinator lends them the same one place,** and writes `because` and `until` in the pull request of the work. The command does not see that. So whoever wants the place, with the field or without, first looks in the print and in the open pull requests that nobody has it.
- But for the batch of maintenance, upkeep counts against no initiative's limits and no strategic plan's appetite.

## The order of priority

1. **Harm** to people that is happening now, wherever the thing belongs.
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

**Work that somebody should do is done now, placed in a plan, or, if the owner did not ask for it, not done, with the reason.** "Done now" is for one job that needs no new yes, and that [may go without a plan file](#with-no-plan-file). Its commit says what shows that it is done, and who checked it. Everything else is placed in a plan.

Two things are not yet work:

- **An issue** is something that may be wrong and that nobody has judged. Note what was seen, the evidence, and the role that will judge it. It stands on the page that it is about, or on the pull request of the work, and in no plan. When it is judged, it becomes work or is dropped.
- **An idea** never lapses. Write it at once where the project keeps its ideas or, where it has no such place, as a line on the page of its subject that begins `Idea for`. In a public repository use your own words and none of the owner's; if it answers a request of theirs, give the `id` of the request. Tell whoever raised it where it is. Before you plan work on a subject, look for its open ideas in those places, and answer each. Leave an idea open until it is in a plan that will do it, until the owner has acknowledged an answer to it, or until the owner drops it, and link on its line the plan or the owner's answer. If that plan is removed, or ends without doing it, the idea is open again. Calling an idea work or an issue does not close it.

**The same thing repaired a third time is a step back.** The repair itself goes ahead now. Look for its cause while the work is in hand: the command names it under "What has happened". Count bug fixes and answers to critical advisories, and neither maintenance nor a repair that was stopped. This is for upkeep. A third fix inside a running plan goes by [that plan's limits](planning-ontology.md#limits-that-no-program-checks). Removing the cause is a bet, and is put to the owner.

## Judgement, not machinery

Upkeep that is over a limit is split along its concepts, as any plan is. The parts still need the agreement that the whole needed. It is never merged, relabelled or reclassified to fit a tier, a cap or the order. The reviewer of upkeep asks:

- What behaviour that worked before does it restore, or what does it keep working while nothing is broken? A bug fix adds its proof first.
- Can any user now do something that they could not before?
- Was anything moved to fit a cap or the order?
- Did it stop at "restored"?

# Plan: the planning and delivery ontology (draft)

Part of [the `plan` skill](../SKILL.md). Read this whole before choosing a plan's tier.

## Status

A draft: the owner agreed it as a first sketch, and it is incomplete. It is a framework that
planning is held to. Its structured form, which
[PDR-145](../../../../.agent/practice-core/decision-records/PDR-145-schemas-and-ontologies-are-structured-data.md)
requires, is in `.agent/ontologies/planning/`: its shapes and rule queries are the one source of the
constraints on a plan under `.agent/plans/tiers/`.

A `*.plan.md` node has to pass the
[plan-node schema](../../../../.agent/plans/plan-node-schema.md) instead. The framework and that schema differ
on these terms. A plan under `.agent/plans/tiers/` uses them as this page does; a `*.plan.md` node that
meets one says so. Neither renames one thing as another:

- A strategic plan is completable here; the schema, and the skill's own table of node types, call it
  long-lived. That table calls a delivery plan one step of a lane; here it steers a set of work plans.
- A strategic plan serves an initiative here; in the schema it serves a published strategic choice.
- The schema has no type for an initiative, a theme or a work plan.
- [PDR-121](../../../../.agent/practice-core/decision-records/PDR-121-planning-vocabulary.md) defines older
  words (programme, phase, workstream, cycle) and none of initiative, theme, work plan or job card.

## Tiers

| Tier           | What it is                                                                                                                                                                                                 | Life                                                                 | Its limits                                                                                                                     | Folder under `.agent/plans/tiers/`, and size without front matter |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ | --- |
| Vision         | One per repository: inspiration and guidance, simple and bold. It holds no bets.                                                                                                                           | Standing; changed only by the owner                                  | One                                                                                                                            | None: it is `vision.md` itself; 30 lines, 1,500 characters |
| Initiative     | One impact intent: the change wanted, for named people, and how it would be seen to happen. Each of its strategic plans states its own place in the order and its own appetite, which a sketch may leave out; which plans those are is generated. | Long-lived; ends when the owner judges the impact met, or retires it | About half a page; at most three active and two not active; at most three active strategic plans across all active initiatives | `initiatives/`; 40 lines, 2,000 characters |
| Strategic plan | A completable bet. It serves exactly one initiative.                                                                                                                                                       | Completable                                                          | At most four delivery plans; over it, split along conceptual lines                                                             | `strategic-plans/`; 130 lines, 10,000 characters |
| Delivery plan  | Steering: intent, value, acceptance and stop criteria, step backs, and its work plans with their edges.                                                                                                    | Completable                                                          | At most 12 work plans; at most two stages; at most four at once                                                                | `delivery-plans/`; 120 lines, 15,000 characters |
| Work plan      | Execution: decision complete, measurable criteria, proofs first, carried out by one Implementer.                                                                                                           | Completable                                                          | Ten minutes of implementation, a tripwire; an estimate over it is split along conceptual lines into at least two, iterating until each fits  | `work-plans/`; 40 lines, 4,500 characters |
| Job card       | A closed list of steps for the lightest tier: open recognition, never open choice.                                                                                                                         | Immutable, replaceable                                               | Split by disjoint write sets                                                                                                   | `job-cards/`; 60 lines, 4,000 characters |

These limits are the Coordinator's to keep, and no program checks them: at most four at once, the ten
minutes of a work plan, and the two caps on fixes and reruns (see "Size and splitting of a delivery
plan"). A program holds every plan to the folder that `planning.ttl` gives its tier, and each that has
not ended to the size.
Where the table's last column differs from it, `planning.ttl` wins. The
ten minutes are those of its one Implementer, from its start until its own proofs pass, less the wait
for the premise check. An estimate over ten is split before the start. A run that passes ten finishes
what is in hand and is then a step back, never a stop.

Every plan states its own reviews, except these three. A work plan that serves a delivery plan leaves
to it the reviews that every work plan has, and states only a review that is for itself alone. A
delivery plan that is only named has none until it is written in full. A job card carries none: its
work is reviewed by the agent that called it, not by the agent that runs it.

## Themes

Themes are a closed list of categories that any plan may carry, for discovering and reasoning about
intent. They are neither plans nor deliverables: no plan serves a theme, and a theme has no life of
its own. OCE's impact areas (`.agent/plans/impact-areas.md`) are one such list.

## Links

A strategic plan points upward only, to its initiative. The map of what serves what is generated from
upward links, never kept by hand. There is one exception: a delivery plan names its own work plans, by
`id`, in the fields that step 1 of [the skill](../SKILL.md#applicability) gives, and only
those that have a file.

**A work plan gets its file only when each thing that it waits for can be named by an edge.** Until
then it is a line on its delivery plan's page, which says what it waits for. The line stands under
Intent on a delivery plan that is only named, and under "Settled here" on one written in full. The
command prints only plans that have a file, so it cannot show this one as ready. This holds whether or
not the delivery plan is live, and also where what it waits for belongs to another delivery plan. An
edge can name a work plan or a delivery plan that has a file, or a pull request, as "Waiting" says
[below](#size-and-splitting-of-a-delivery-plan). An edge to a whole delivery plan is right when all of
it is needed; where only a part is, the work plan has no file until an edge can name that part. An edge
to something else, such as an earlier work plan that does have a file, does not name it: when that one
is done, the command prints the work as ready while what it needs is not there.

## Writing a plan's file

- **Its opening** is for a person who reads the page and not the front matter. The first line of text
  is the title as a heading, the same as `title`, letter for letter. Under it stands one paragraph,
  about 80 words, with no labels: the change, then why it matters, then how it will be done, about a
  sentence each. A plan that is only named has it too.
  - The title says what the plan does. "The caps" does not; "No plan can hold more work than its limit"
    does. A better title is written in both places, and a search for the old one finds the pages that
    quote it. The file keeps its name.
  - The summary is in plain words, and needs nothing else open. It names no plan by number alone and
    uses no word that the page explains later.
  - No section repeats it. Where one began with the same sentence, the sentence goes from the section,
    which keeps the detail.
  - The command checks that the heading is there and is the title, and that there is a summary. A
    reviewer judges the rest: from the opening alone, can they say what the plan changes, why, and how,
    and does the plan below bear it out?
- **Its name** is in small letters with hyphens, and ends in plain `.md`. Of a name, a program checks
  only that it ends in `.md`, in small letters or capitals, and that the vision's is `vision.md`. It
  passes over a file named `README.md`, so no plan has that name.
  - An initiative, a strategic plan, a job card, and a plan that `restores` something: a few words that
    say what it is about, such as `library-hours.md`.
  - A delivery plan that serves a strategic plan: that plan's file name and a number, such as
    `library-hours-2.md`. The number is part of the name: the next that no delivery plan of that
    strategic plan has had, and it never changes. The turn in the order is `place`, which may differ.
  - A work plan that serves a delivery plan: that plan's file name and its own `number` in two digits,
    such as `library-hours-2-03.md`. This number is a name too, and says nothing of the order.
- **Links.** In the front matter a plan is named by its `id`. In the text, a link to another plan or
  page is an ordinary Markdown link to its file.
- **What a strategic plan waits for** stands under "Settled here", with the reason, since it has no
  `edges`.
- **An open question** stands under the heading of what it holds up, or under "Settled here" where that
  is a field, such as a criterion. One for the owner begins `Open, for the owner:`, or
  `Open, for <name>:` in a repository that names the person. It stands there alone: no second list
  repeats it. One for anybody else says that it is open, and who answers it. Two records that
  disagree are such a question. Where a work plan, or a delivery plan written in full, cannot start
  before the answer, that is also a wait, and takes an edge.
- **A criterion cited by its number** in the text is cited with a few words that say what it asks, such
  as "criterion 2, that the list prints in the order on the screen".
- **The page that a plan was written from.** Once the plan exists, the plan is the source. The older
  page says so at its head, links to the plan, and keeps only what the plan has no place for; or it
  goes, and what linked to it links to the plan. Where the page was about more than this plan, all this
  is said of the plan's part of it.

## A strategic plan and its delivery plans

- **One parent.** Each delivery plan serves exactly one strategic plan and names which of its criteria
  it advances. One for upkeep serves instead what it restores or keeps, but for a batch of maintenance,
  which serves the strategic plan that it keeps and need not name a criterion (see Upkeep). At its step
  back a delivery plan records who has now done what they could not do before, and did not build it, or
  what the work showed that changes what is done next. Either is an advance; a criterion that only came
  nearer is none.
- **Appetite.** At most four delivery plans, fixed when the strategic plan is written. It may be set
  lower and is never raised. When a strategic plan is split, what the owner is shown says how many
  delivery plans the whole has started, how many its parts now ask for in all, and whether that is
  still worth it. Delivery plans started count, stopped ones included.
- **One at a time.** One delivery plan per strategic plan is live, and at most three are live across
  all strategic plans; only the next is written in full. Work plans within a live delivery plan run
  in parallel, within its width. Each ends with the strategic plan's step back: continue, reshape or stop.
- **A later delivery plan is only named.** Its file has `state: named`, with `id`, `type`, `title`,
  either `serves` with `place` and `advances`, or `restores` alone, and `themes` if it carries any.
  Its page has its opening, which says what the plan is for, and one section, Intent: what it takes
  on and leaves to others, any question
  still open on it, and a line for each work plan that waits without a file. The check refuses every
  other field and heading until the plan is written in full. A plan written in full lists at least one
  pull request, with a work plan that has a file: while no work plan can have one, it stays `named`.
- **What a delivery plan delivers.** A result its users can use, or evidence that changes the
  continue, reshape or stop decision.
- **Tripwires.** Reaching the appetite without the outcome met, or two delivery plans in a row with
  no recorded advance, is a tripwire to reassess the bet, never to extend it. The bet is closed,
  split along conceptual lines into strategic plans that each fit, or dropped and the initiative's
  intent looked at again.
- **Splits that reach an initiative.** A split that would need a new initiative comes to the owner.
  At most three initiatives are active, and at most three strategic plans are active across all of
  them; wherever either limit comes into play, the owner adjudicates.

## Sketch strategic plans and initiatives that are not active

- A sketch strategic plan is a strategic plan that is not active. It has no delivery plans until it
  becomes active.
- A sketch may leave out `appetite`, and nothing else that an active strategic plan must have. So from
  the start it has its criteria with their proofs, at least one review, and text under Outcome, Not
  done, Who gains and When it stops.
- An active initiative may hold sketch strategic plans, its next bets in order.
- At most two initiatives are not active. An initiative that is not active holds only sketch
  strategic plans, at most two.

When an initiative is next planned, each sketch that nobody now means to carry out is taken out, and
the owner is told.

## When the plans cannot fit

When the planning cannot fit these constraints, the owner is brought in to find the underlying
tension that is causing incomplete work to proliferate.

## Size and splitting of a delivery plan

- **Ceiling.** At most 12 named work plans, lettered ones included. It is a ceiling, not a target,
  and strict: every committed version of a plan is checked against it, amendments during a run
  included. One over is a warning, which is a tripwire; two over is an error, which fails the check.
- **Fixes and reruns** are not counted against the ceiling, and have caps of their own: at most two,
  fixes and reruns together, in each work plan, and at most two in the whole delivery plan. Where a
  third would happen at either level, that is a tripwire: a step back and an assessment of the goal.
- **Width.** At most four agents run at once under any one calling agent, whether it is on the
  strong tier or the frontier tier: work plans under a Coordinator, job cards under an Implementer.
  The Coordinator keeps this limit, and no program checks it.
- **Waiting.** A work plan that waits for something outside its plan, such as a person's yes, takes an
  edge of `kind: ordering` to the pull request that will record it, with `result` saying what is
  waited for; `pnpm agent-tools:plans` then prints it as not ready until the edge is taken out. On a
  delivery plan, such an edge holds back every work plan that serves it. How `pull_request` names it:
  - Once it is open, as a draft too: by its web address.
  - Before that: by the `id` of a delivery plan and its own, in quotes, such as
    `"<id of the delivery plan>#answer"`. That delivery plan, which is written in full, lists it in
    `pull_requests` with that `id`, its `repository` and `risk: plain`, before the pull request that
    carries the work that waits. Its `work_plans` names the work plan that waits for it, though this
    pull request carries no work; in every other entry, `work_plans` names only work that the pull
    request carries. The work plan that waits is listed also under the one that carries its changes.
  - Where neither can be done, nothing names it yet (see [Links](#links)).
- **Stages.** At most two, their boundary the midpoint step back. Where more would be needed, the plan
  is split and the split is reviewed.
- **Splitting.** A job that is there twice, or that serves no criterion, is first taken out, when a
  Reviewer who wrote none of the plan agrees. A delivery plan still over the ceiling is split along
  conceptual boundaries into at least two, iterating until each fits.

## When a criterion is missed

This is about work plans and delivery plans.

- **The work stays open** until every criterion is met, unless it is stopped. Work called done that
  turns out to miss one is opened again, and a plan that has started is not put back to `written`. A
  delivery plan does not end while a work plan that serves it is open.
- **Before work is called done**, a Reviewer who did none of it reads each criterion, with its proof
  run as it is written.
- **A criterion or its proof is taken out or loosened**, by new wording too, only when a Reviewer who
  neither planned nor built the work has assessed it critically and found that it was not appropriate.
  The owner is then told; where the owner approved the criterion, the owner decides.
- **Work is stopped** by a decision at a step back, before every criterion is met. It says why it was
  stopped, which criteria are not met, and what would change that decision. The unmet criteria stay in
  the file as they are written. The commit that ends it names what stays in use and who decided. A
  Reviewer who did none of the work first confirms which criteria are not met, that what stays in use
  is fit to stay, and that stopping is right. Where the owner approved an unmet criterion, the owner
  decides. Stopped work never meets an edge, and what is taken up again is a new plan, which counts as
  one.

## Upkeep

- **Upkeep** is work that keeps a delivered thing doing what it was accepted to do, without changing
  its intent or its acceptance criteria. Its classes are critical advisories (a published advisory
  rated critical on something we run; its priority covers only the smallest change that removes the
  exposure), bug fixes (behaviour that worked before is broken) and maintenance (something outside
  changed after acceptance, which the work names, or the work removes what nothing uses).
- **New work** changes what a thing is for or what its users can do, agents and maintainers
  included. A feature is new work, and so is correcting a misalignment of intent already built.
- **The test:** does the work change what the thing is for, or what its users can do? No: upkeep.
  Yes: new work. An item whose answer depends on wording goes to the owner before work starts.
- **A fix is not a bug fix.** A fix repairs the plan's own work and counts against its cap of fixes
  and reruns. A bug fix repairs behaviour that worked before the plan.
- **Upkeep is a kind of work, not a tier, a theme or an initiative.** Each item is bounded and sits
  at the tier its size sets: a closed step is a job card, one repair a work plan, a bounded batch or
  one large change a delivery plan. Upkeep bigger than one delivery plan goes to the owner. There is
  no standing upkeep initiative or plan.
- **What upkeep serves.** It points upward to what it restores or keeps: the accepted criterion of the
  strategic plan that delivered the thing, open or closed, or the thing in use. Except for the batch
  below, it counts against no initiative's caps and no strategic plan's appetite. A bug fix first shows
  that the behaviour worked at an earlier commit or on an earlier day, and now fails.
- **What upkeep takes.** An item the size of a delivery plan takes one of the three live places. One
  the size of a work plan, unless it is maintenance that a live plan needs, takes no place in any
  delivery plan: it takes one of the four agents of the Coordinator who runs it, and has its own two
  fixes and reruns. That Coordinator says whether an item is a repair, upkeep or new work, and not
  the agent that does it. Where no live place or no agent is free, the lowest-priority live work
  yields at the end of the work plan or job card in hand.

### Order of priority

1. **Harm**, damage to people happening now, sits outside the planning structure, and removing it
   is always first, wherever the thing belongs.
2. **Critical advisories, then bug fixes.** They belong to user impact, not to an initiative, and come
   before every initiative.
3. **The initiatives, in the order of their `priority`.** The planning framework's is first. In each,
   maintenance, then features. Inward-facing work counts as features.

A repair of the planning framework waits where a feature would remove what it repairs.

The order guides judgement. Work in hand finishes the work plan or job card it is on, then yields.

### Where an item goes

1. **The plan's own break** is a fix in that plan. A break counts as coming from outside only if it
   also fails on the commit the plan started from; where that is doubtful, it is a fix.
2. **Harm** comes first, by the order.
3. **Upkeep on a paused thing waits.** Its signal (the advisory, the failing check) stays where it
   is and is not copied into a list.
4. **Maintenance** that a live plan's own work needs is a work plan of it, like any other. A batch the
   size of a delivery plan serves the strategic plan that it keeps, while that is open, and counts
   against its appetite with no recorded advance.

An item found with no outside signal is done now, placed in a plan, or not done, with the reason.
Done now is for work that needs no new yes, and for one job no larger than a work plan, whose commit
says what shows that it is done and who checked it. What needs a second job is placed in a plan. The
same thing repaired a third time is a step back: removing the cause is a bet put to the owner.

### Judgement, not machinery

Upkeep is never split, merged, relabelled or reclassified to fit a tier, a cap or the order. The
reviewer of upkeep asks: what behaviour that worked before does it restore, or what outside change
does it answer (a bug fix adds its proof first); can any user now do something they could not
before; was anything moved to fit a cap or the order; did it stop at "restored"?

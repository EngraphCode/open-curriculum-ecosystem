---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# Leave each `id: new` as it is: `pnpm agent-tools:plans --stamp` writes an id in its place, and the `version`. Only where another plan, or another line of this file, points to that id, write it now, in both places: `pnpm agent-tools:plans --ids 5` prints five new ones.
# The front matter has at most 10,000 characters, and the page below it at most 120 lines and 15,000 characters.
# The file lies at `delivery-plans/<name>.md` in the folder of its repository's plans. To check it, run `pnpm agent-tools:plans` with `--root <repository>=<that folder>` for its repository, and for each that its plans are read with.
# With `state: named`, leave out `checkpoints` and `stages`: only the next delivery plan is written in full.
id: new
type: DeliveryPlan
# The name by which people know the plan, the decision record or the thing in use. It is also the heading at the top of the page, letter for letter.
# A plan has exactly one `title`, in words.
title:
# The version of the text of this file. `pnpm agent-tools:plans --stamp` writes it after each change.
# A plan has exactly one `version`. Run `pnpm agent-tools:plans --stamp` with the same roots.
version:
# An area of concern that does not end, by its name on the list of themes of the plan's repository. The lists are in `.agent/ontologies/planning/themes.ttl`, in the repository that the check is run in. Where your repository has none there, take the field out.
# Such as `- practice-and-estate`.
themes:
  -
# What is now intended of the plan.
# The `state` is one of: `named`, `written`, `live`, `yielded`, `done`, `stopped`.
# `named`: Placed in its strategic plan's order with its intent, and not yet written in full.
# `written`: Written in full, and not started.
# `live`: Open for its work.
# `yielded`: Started, and out of its live place until the upkeep that took the place has ended.
# `done`: Ended with every criterion met.
# `stopped`: Ended before every criterion was met.
state:
# Where the work under this plan is paused: since when, and by which record. It stands beside the `state` and is none: the `state` stays as it is, and every limit counts the plan as before. It is not said of an initiative, which is `inactive` where it is not pursued, nor in place of `yielded`, which a delivery plan is while upkeep has its live place. Where the plan is not paused, leave the field out. Take it out when the work goes on, and when the plan ends.
# A plan has one `paused` at most: the pause that holds now. Keep that one, and take the others out.
paused:
  id: new
  # The day from which the work is paused, as the record that paused it gives it.
  # `paused` has two parts, each once: `on`, the day from which the work is paused, as the record gives it, with no time and no zone, such as 2001-02-03, and `path`, the record that paused it, as the repository, `/` and the path from there. Read both from that record. Where no record pauses the plan, take `paused` out.
  on:
  # A file or a folder, as its repository and its path from there, with no pattern in it. It is there already, or a plan that is still to be carried out names it in `writes`.
  # `paused` has two parts, each once: `on`, the day from which the work is paused, as the record gives it, with no time and no zone, such as 2001-02-03, and `path`, the record that paused it, as the repository, `/` and the path from there. Read both from that record. Where no record pauses the plan, take `paused` out.
  path:
# Why the plan was dropped.
# A plan with `state: stopped` or `state: retired` has exactly one `why_dropped`, and any other plan has none.
# Such as `The service that it was for has closed.`.
why_dropped:
# What would change the decision to drop the plan, as something that a reader could see has happened.
# A plan with `state: stopped` or `state: retired` has exactly one `reconsider_when`, and any other plan has none.
# Such as `The service opens again.`.
reconsider_when:
# Each criterion of this plan that is not met, in a plan that is stopped. Any other plan has none.
# Such as `- criterion: ...`.
unmet:
  - id: new
    # The `id` of the criterion that the link leads to.
    # A link has one `criterion`: the `id` of the criterion that it leads to.
    criterion:
# Whether the work is new or is upkeep.
# The `kind` is one of: `new work`, `critical advisory`, `bug fix`, `maintenance`.
# `new work`: Work that changes what a thing is for, or what its users can do.
# `critical advisory`: Upkeep that answers a published advisory, rated critical, by the smallest change that removes the exposure.
# `bug fix`: Upkeep that restores behaviour that worked before. Putting right the plan's own work is no bug fix.
# `maintenance`: Upkeep that keeps a thing in use working while nothing is broken, such as following a change outside, other than a critical advisory, or removing what nothing uses. It changes nothing about what the thing is for or what its users can do: work that does is new work.
kind:
# The plan one level up, for the sake of which this plan exists.
# `serves` has one entry, whose `plan` is the `id` of one strategic plan.
serves:
  id: new
  # The `id` of the plan that the link leads to.
  # A link has one `plan`: the `id` of the plan that it leads to.
  plan:
# What upkeep puts right or keeps, in place of `serves`: a criterion of a strategic plan, or a thing in use.
# `restores` has one entry at most: the `criterion` of a strategic plan, or a `thing` in use, by its `id`.
restores:
  id: new
  # The `id` of the criterion that the link leads to.
  # An entry of `restores` has either one `criterion` or one `thing`, by its `id`.
  criterion:
  # The `id` of the thing in use that the link leads to.
  # An entry of `restores` has either one `criterion` or one `thing`, by its `id`.
  thing:
# The critical advisory, by its number or its address on a public list of advisories.
# A plan with `restores` and `kind: critical advisory` has exactly one `advisory`, and any other plan has none.
# Such as `https://github.com/advisories/GHSA-c2qf-rxjj-qqgw`.
advisory:
# The position in the order of its parent, counted from 1.
# A delivery plan with `serves` has one `place`, a whole number from 1, and one with `restores` has none.
place:
# A criterion of its strategic plan that this delivery plan is meant to bring nearer.
# A delivery plan of new work names in `advances` at least one criterion of its strategic plan, and one with `restores` has no `advances`.
advances:
  - id: new
    # The `id` of the criterion that the link leads to.
    # A link has one `criterion`: the `id` of the criterion that it leads to.
    criterion:
# What is true once the plan is complete.
# It has at least one of `criteria`, with its `id`, its `text` and its `proofs`.
criteria:
  - id: new
    # The words of the criterion.
    # A criterion has one `text`: what is true once the plan is complete, in words.
    text:
    # What shows that the criterion is met. In a work plan and a job card each one that a program gives, a `test`, a `lint` or a `tool`, is in place before the rest of the work starts, in the file that it `runs`.
    # A criterion has at least one of `proofs`, with its `id`, its `kind` and what it `shows`.
    proofs:
      - id: new
        # The means of the proof. On a job card it is one that a program gives: `test`, `lint` or `tool`.
        # The `kind` of a proof is one of: `test`, `lint`, `tool`, `observation`, `human judgement`.
        # `test`: A test of behaviour passes.
        # `lint`: A linter, a type checker or a formatter passes.
        # `tool`: Another program gives the answer.
        # `observation`: An agent looks, and judges what it sees by the criterion.
        # `human judgement`: Only the human engineer can decide it.
        kind:
        # What will be seen if the criterion is met, said before the work begins. It is something about what was made or what people did, and never only that a program ran.
        # A proof has one `shows`: what will be seen if the criterion is met, in words.
        shows:
        # The file that makes the proof when it is run, as its repository and its path from there: the test, the configuration of the linter, or the program.
        # A proof has one `runs` at most: the repository, `/` and the path of the file from there.
        # Such as `open-curriculum-ecosystem/agent-tools/src/plans/command.unit.test.ts`.
        runs:
        # The whole command, as it is typed at the root of the plan's own repository. A path in another repository starts with the name of that one.
        # A proof has one `command` at most: the whole line, as it is typed at the root of the plan's own repository, with no `cd`.
        # Such as `node scripts/count-pairs.mjs notes/pairs.md`.
        command:
# What ends the work before its criteria are met. A delivery plan has at least one. In any other plan give one where something could show that the work is not worth finishing, and otherwise take the field out.
# It has at least one of `stopping_criteria`, with its `id` and its `text`.
# Such as `- text: ...`.
stopping_criteria:
  - id: new
    # The words of the criterion.
    # A stopping criterion has one `text`: what ends the work early.
    text:
# A moment at which the work stops and it is asked whether it is still the right work.
# A delivery plan states its `checkpoints`: one `after first work plan`, at least one `tripwire`, and one `before pull request` for each pull request. One with `state: named` has none yet, and one that is stopped before it is written in full has none.
checkpoints:
  - id: new
    # The moment of the checkpoint.
    # The `when` of a checkpoint is one of: `after first work plan`, `tripwire`, `midpoint`, `before pull request`.
    # `after first work plan`: When the first work plan has ended.
    # `tripwire`: When a stopping criterion of the plan is met.
    # `midpoint`: Between the two stages or, in a plan of one stage and more than one work plan, after the work plan that it names.
    # `before pull request`: When all the work of a pull request is there, and before it is marked ready.
    when:
    # The work plan after which the work stops: the first one or, in a plan of one stage, the one whose end is the midpoint.
    # A checkpoint has one `after` at most.
    after:
      id: new
      # The `id` of the plan that the link leads to.
      # A link has one `plan`: the `id` of the plan that it leads to.
      plan:
    # The stopping criterion of this plan that is the limit of a tripwire.
    # A checkpoint has one `limit` at most.
    limit:
      id: new
      # The `id` of the stopping criterion that the link leads to.
      # A link has one `stopping_criterion`: the `id` of the one that it leads to.
      stopping_criterion:
    # The pull request before which the work stops.
    # A checkpoint has one `before` at most.
    before:
      id: new
      # The `id` of the pull request that the link leads to.
      # A link has one `pull_request`: the `id` of the one that it leads to.
      pull_request:
# The one or two parts into which the work falls. With two, the midpoint is the boundary between them.
# A delivery plan has one or two `stages`. One with `state: named` has none yet, and one that is stopped before it is written in full has none. Where more are needed, split the plan.
stages:
  - id: new
    # The position in the order of its parent, counted from 1.
    # Each has one `place`, a whole number from 1, without quotes.
    place:
    # The pull requests by which the work of the stage is merged.
    # A stage has at least one of `pull_requests`.
    pull_requests:
      - id: new
        # The position in the order of its parent, counted from 1.
        # Each has one `place`, a whole number from 1, without quotes.
        place:
        # A work plan whose changes the pull request carries.
        # A pull request carries at least one of `work_plans`.
        work_plans:
          - id: new
            # The `id` of the plan that the link leads to.
            # A link has one `plan`: the `id` of the plan that it leads to.
            plan:
# A plan of the same level that has to be done before this one can start.
# The `plan` of each entry of `waits_for` is the `id` of another delivery plan.
# Such as `- plan: ...`.
waits_for:
  - id: new
    # The `id` of the plan that the link leads to.
    # A link has one `plan`: the `id` of the plan that it leads to.
    plan:
# A plan of the same level with which this one keeps to one contract. Neither waits for the other.
# The `plan` of each entry of `shares_interface_with` is the `id` of another delivery plan.
# Such as `- plan: ...`.
shares_interface_with:
  - id: new
    # The `id` of the plan that the link leads to.
    # A link has one `plan`: the `id` of the plan that it leads to.
    plan:
# A plan of the same level that changes the same place, so that the two cannot run at once.
# The `plan` of each entry of `conflicts_with` is the `id` of another delivery plan.
# Such as `- plan: ...`.
conflicts_with:
  - id: new
    # The `id` of the plan that the link leads to.
    # A link has one `plan`: the `id` of the plan that it leads to.
    plan:
# The human engineer's agreement to this plan: when it was given, and to which text. The answer to a critical advisory on a thing in use needs none, and neither does a bug fix or maintenance of one that is a work plan or a job card by itself. Until they have agreed, leave the field out.
# A delivery plan has one `agreed` at most. Work goes on under a delivery plan that is agreed, or whose strategic plan is agreed.
agreed:
  id: new
  # The time of the agreement, read from the record of the human engineer's words.
  # `agreed` has one `at`, a time with its zone, such as 2001-02-03T04:05:06Z.
  at:
  # The version of what was agreed to: the plan as it stood, without its `state`, its `requests` and, where it is paused, its `paused`. Write `new` when the human engineer has agreed, and `pnpm agent-tools:plans --stamp` writes the version.
  # `agreed` has one `version`: that of what was agreed to.
  version:
# Each request of the human engineer's that this plan answers, by its `id` in the register of requests. Where it answers none, take the field out. Write none of its words here. The agreement does not cover this field, so a request that is found later is added without a new one. Nor does the version of a job card, which stays the same card.
# Such as `- request: ...`.
requests:
  - id: new
    # The `id` of the request that the link leads to.
    # An entry of `requests` has one `request`: the `id` of the request, a UUIDv7 in lower case, copied from the register of requests. A plan that answers two requests has two entries.
    request:
# A decision record that the plan relies on.
# Such as `- record: ...`.
decision_records:
  - id: new
    # The `id` of the decision record that the link leads to.
    # A link has one `record`: the `id` of the decision record that it leads to.
    record:
# Another document that the plan relies on.
# Such as `- path: open-curriculum-ecosystem/docs/guide.md`.
documents:
  - id: new
    # A file or a folder, as its repository and its path from there, with no pattern in it. It is there already, or a plan that is still to be carried out names it in `writes`.
    # A link has one `path`: the repository, `/` and the path from there.
    path:
---

#

<!--
The title, the same as `title` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then how it will be done. Why it matters stands under `## Why`. Write it for somebody who has nothing else open. No section below repeats it.
Something that matters and is not known is an open question. It stands once, on the page of the delivery plan or the strategic plan that it holds up, and begins `Open, for the owner:`, or says who else answers it.
What the five add here to the plan above: why this part is worth having by itself, who can use what it delivers, before anything later is there, and what that changes for them. Repeat none of what stands above.
-->

## Why

<!--
Why this work is done, for a reader who does not know. That the thing has to be made or changed is the task, and not why. What is made or done stands elsewhere in the plan, what somebody can then do under `Who gains`, and what then changes for people under `Impact`. Where nobody told you the reason and you worked it out yourself, put `Our own reading:` before the first sentence that is yours. One event that you were told of is one event: what you conclude from it for others is your own reading too, and is marked so.
Under `## Why`, write why this work is done. Say what is wrong or missing today, or about to happen, and what follows if nothing is done.
-->

## Intent

<!--
What will be there when the delivery is done. What then changes for people stands under `Impact`.
Under `## Intent`, write what will be there when the delivery is done.
-->

## Who gains

<!--
Who gains from this very piece of work, and what they can then do. Users include the people and the agents who work here.
The page has the heading `## Who gains`, with an entry for each who gains under it. An entry has this form: `- **who**`, and under it, two spaces in, `- **When:** the situation in which they need it`, `- **Value:** what they can then do`, and `- **Happened:** a time when they were in that situation` or `- **Not yet:** what makes you expect that it will happen`. Users include the people and the agents who work here. A line in another form makes no entry.
-->

## Impact

<!--
What changes for people, or in the world, once those who gain can do what the work lets them do. The value is what somebody can do, and the impact is what follows from it. Say what is then so that was not so before, and not the why turned round. Where nobody told you of a gain and you worked it out yourself, put `Our own reading:` before the first sentence that is yours.
Under `## Impact`, write what changes for people, or in the world, once those who gain can do what their `Value` says.
-->

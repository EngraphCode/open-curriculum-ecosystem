---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# For a plan that is only named, keep `id`, `type`, `title`, `themes`, `state`, `serves` or `restores`, and, where it serves, `place` and `advances`, and of the page only the title, the summary and Intent.
# A random UUID in lower case, written once, such as `uuidgen` gives.
id:
type: DeliveryPlan
# The name by which people know the plan. To a reader who knows nothing else of the plan, it says what the plan does or, on a vision, what the repository is for. It is also the heading at the top of the page, letter for letter.
# A delivery plan has exactly one `title`, in words. Put one that is a number in quotes.
title:
# The categories a plan carries, as a list of concepts from its repository's list of themes, for discovering and reasoning about intent. A theme is not something a plan serves. The list is `.agent/ontologies/planning/themes.ttl`, in the repository that the plans command is run in. The command knows no other list, so a plan of another repository leaves `themes` out.
# Each of the `themes` is a name from the repository's list of themes. Write the name alone, or take out the entry that is none.
themes:
  -
# Where the plan is in its life now.
# A delivery plan has exactly one `state`: named, written, live, done or stopped. Mend this first: until then, this plan is judged as one written in full.
# `named`: Placed in its strategic plan's order with its intent, and not yet written in full.
# `written`: Written in full, and not yet open for its work plans to be taken.
# `live`: Open for its work plans to be taken, whether or not one has been, and not ended.
# `done`: Ended with every one of its criteria met.
# `stopped`: Ended by a decision before every one of its criteria was met.
state:
# Why the work was stopped, and which of its criteria are not met.
# A delivery plan with `state: stopped` has one `why`, in words: why the work was stopped and which criteria are not met. One in any other state has none. Add it, mend it or take it out.
why:
# What would change the decision to stop the work.
# A delivery plan with `state: stopped` has one `reconsider_when`, in words: what would change the decision to stop. Name something that a reader could notice has happened, such as "the supplier offers it at no charge", and not "if needed". One in any other state has none. Add it, mend it or take it out.
reconsider_when:
# The plan's position in the order in which its parent's plans are taken up, counted from 1.
# A delivery plan with `serves` has one `place`: a whole number, counted from 1, for its turn among the delivery plans of its strategic plan. One without `serves` has none. Add it, mend it, take it out, or write the `serves` that is missing.
place:
# The plan's parent, at the tier above, for the sake of which it exists. A delivery plan or a work plan has either this or `restores`, and not both. What a plan is served by is worked out from these links, and never written except to place a work plan in a stage, at the midpoint or in a pull request.
# `serves` is the `id` of one strategic plan, and of nothing else: not a plan of another tier, a theme, a file name or a second parent.
serves:
# What upkeep puts right or keeps, in place of a parent: an accepted criterion of a strategic plan, or the thing in use. A plan has either this or `serves`, and not both.
# `restores` is for `kind: bug fix`, `kind: critical advisory` or `kind: maintenance`, and is one thing: a criterion of a strategic plan with `accepted: true`, as the `id` of the plan and its own, such as <id>#c1, or the thing in use, as pkg:npm/name or its web address. Mend it, or write `serves` in its place.
restores:
# Whether the work is new or upkeep. Where a work plan does not say, its delivery plan's answer holds, and so does that plan's `upkeep`. A job card states its own.
# A delivery plan that is more than named has exactly one `kind`: new work, critical advisory, bug fix or maintenance.
# `new work`: Work that changes what a thing is for, or what its users can do, agents and maintainers included.
# `critical advisory`: Upkeep that answers a published advisory, rated critical, on something in use, by the smallest change that removes the exposure.
# `bug fix`: Upkeep that restores behaviour that worked before and no longer does, whatever broke it. The behaviour worked before the plan began: putting right the plan's own work is not a bug fix.
# `maintenance`: Upkeep that answers a change outside, other than a critical advisory, made after the thing was accepted and while the accepted behaviour still holds; or that removes what nothing uses.
kind:
# The fact that calls for this work, when it is a critical advisory or maintenance. It stands in the same plan as the `kind` that it explains. A work plan that leaves `kind` to its delivery plan leaves this out too, and that plan's reason holds for it.
# A delivery plan of `kind: critical advisory` or `kind: maintenance` has one `upkeep`, the reason for the work. One of new work or a bug fix, or with no `kind`, has none. Add it, take it out, or mend the `kind`.
upkeep:
  # Where the advisory is published.
  # The `upkeep` of a critical advisory has one `source`, in words or as an address: where the advisory is published. That of maintenance has none. Add it, mend it or take it out.
  source:
  # The severity that the advisory's publisher gave it.
  # The `upkeep` of a critical advisory has one `rating`, in words: the severity that its publisher gave it. That of maintenance has none. Add it, mend it or take it out.
  rating:
  # What changed, beyond the control of those who maintain the thing, after it was accepted.
  # The `upkeep` of maintenance has either `changed_outside`, one text that says what changed, or `unused`, and not both. That of a critical advisory has neither. Add it, mend it or take it out.
  changed_outside:
  # What the work removes because nothing uses it.
  # `unused`, in the `upkeep` of maintenance, is one text: what the work removes because nothing uses it. The `upkeep` of a critical advisory has none. Mend it or take it out.
  unused:
# A criterion by which the plan is judged complete.
# A delivery plan that is more than named has `criteria`: at least one, each with its `id`, its `text` and its `proofs`.
criteria:
  - id: "#c1"
    # The words of the criterion.
    # A criterion has exactly one `text`, in words: what is true once the work is complete.
    text:
    # A proof that the criterion needs before it counts as met.
    # A criterion has no `proofs`. Give it at least one, with its `kind` and what it `shows`.
    proofs:
      # How the proof is decided.
      # A proof has exactly one `kind`: test, measurement, reading or owner. Look for the proof with none, with two, or with another word.
      # `test`: A program gives the verdict itself, whatever it compares.
      # `measurement`: A program or a person takes a figure or a list, and somebody then sets it against what the criterion asks.
      # `reading`: A named reader, who is not the owner, judges against criteria written beforehand.
      # `owner`: Only the owner can decide it.
      - kind:
        # What will be seen if the criterion is met, said before the work begins.
        # A proof has exactly one `shows`, in words: what will be seen if the criterion is met.
        shows:
        # The role whose judgement decides a proof that is a reading.
        # A proof of `kind: reading` names one `reader`, the role that judges it, in words, and a proof of any other kind has none. Add it, mend it or take it out.
        reader:
# A criterion of its strategic plan that a delivery plan is meant to bring nearer to being met. It states an aim, and not what was achieved. The `id` of each criterion stands under `criteria` in the file of the strategic plan that this plan serves. A plan with `serves` has at least one, but one of maintenance need not have any. A plan without `serves` has none.
# Such as `- <the id of the strategic plan>#c1`.
advances:
  -
# A review of this plan or of its work. A review that every work plan of a delivery plan has is stated by `work_plan_reviews` and nowhere else. A review of a single work plan is stated by that work plan, which states all of its reviews when it restores something.
# A delivery plan that is more than named has `reviews`: at least one, each with its `perspective`, `reviewer` and `moment`.
reviews:
  # The question that the review asks, or the standpoint it takes.
  # A review has exactly one `perspective`, in words: the question that it asks.
  - perspective:
    # The role that makes the review and, where it matters, how capable an agent holds it.
    # A review has exactly one `reviewer`, in words: the role that makes it.
    reviewer:
    # The point in the work at which the review is made.
    # A review has exactly one `moment`, in words: the point in the work at which it is made.
    moment:
    # The pull request concerned: the only one that a review is of, or the one at the far end of an edge. Only a delivery plan holds pull requests. So any other plan names one that is not open yet with the `id` of its delivery plan in front, such as "<id>#A".
    # The `pull_request` of a review is one pull request: its web address or, before it is open, its `id` in quotes, such as "#A", with the `id` of its delivery plan in front where that is another file. Leave it out of a review that is not of one alone.
    pull_request:
# The owner's agreement to this plan. Work whose links upwards reach an agreed plan serves something the owner has ratified.
# A delivery plan has at most one `agreed`, with its `at` and its `where`. Keep one.
agreed:
  # The time at which the owner agreed, read from the record of the words.
  # `agreed` has exactly one `at`: the time of the agreement with its zone, such as 2026-12-20T13:21:47Z. Without it, leave out `agreed`.
  at:
  # The place in which the owner's words of agreement are kept, so that they can be read.
  # `agreed` has exactly one `where`, in words: the place where the words of the agreement are kept. Without it, leave out `agreed`.
  where:
# A review that every work plan of the delivery plan has, stated once here and not on each.
# A delivery plan that is more than named has `work_plan_reviews`: at least one review that each of its work plans gets, with its `perspective`, `reviewer` and `moment`.
work_plan_reviews:
  # The question that the review asks, or the standpoint it takes.
  # A review has exactly one `perspective`, in words: the question that it asks.
  - perspective:
    # The role that makes the review and, where it matters, how capable an agent holds it.
    # A review has exactly one `reviewer`, in words: the role that makes it.
    reviewer:
    # The point in the work at which the review is made.
    # A review has exactly one `moment`, in words: the point in the work at which it is made.
    moment:
    # The pull request concerned: the only one that a review is of, or the one at the far end of an edge. Only a delivery plan holds pull requests. So any other plan names one that is not open yet with the `id` of its delivery plan in front, such as "<id>#A".
    # The `pull_request` of a review is one pull request: its web address or, before it is open, its `id` in quotes, such as "#A", with the `id` of its delivery plan in front where that is another file. Leave it out of a review that is not of one alone.
    pull_request:
# The role that briefs each agent working under the delivery plan, except one that runs a job card, and makes every step back. Who gives out a job card is stated by the card.
# A delivery plan that is more than named has exactly one `briefed_by`, in words: the role that briefs the agents who work under it.
briefed_by:
# A checkpoint the delivery plan keeps. A step back follows every work plan without being listed; listing the first work plan says that its step back also judges it as a sample of the rest.
# A delivery plan that is more than named has `checkpoints`: at least one, and each of them first work plan, tripwire, midpoint or pull request.
# `first work plan`: When the first work plan has ended, taken as a sample of the rest.
# `tripwire`: When a limit that was set as a warning is passed, such as an estimate.
# `midpoint`: When the point set as the middle of the delivery plan is reached.
# `pull request`: When a pull request is ready, and before it opens.
checkpoints:
  -
# The one or two parts into which the delivery plan's work falls, in order: a list with one list of work plans for each. A delivery plan that is more than named has them. Only a work plan that has a file is listed, and its `serves` is this plan. The boundary between two stages is the midpoint.
# Such as `- [<the id of a work plan>, <the id of another>]`.
stages:
  -
# In a delivery plan of one stage that lists more than one work plan, and in no other, the work plan whose end is the middle of the work. It is chosen among those listed in `stages`, which have a file. Work plans that have no file yet are not counted, so it may change when one is added.
# Such as `<the id of a work plan in the stages>`.
midpoint:
# The pull requests by which the delivery plan's work is merged: a list, in the order of merging.
# A delivery plan that is more than named has `pull_requests`: a list of at least one, in the order of merging. An empty list is refused.
pull_requests:
  - id: "#A"
    # The repository concerned: the one a vision is for, which is the one that holds its file, the one a pull request is made to, or the one a changed place is in.
    # Each of the `pull_requests` has exactly one `repository`, by its name alone, with no owner before it, such as open-curriculum-ecosystem.
    # Such as `open-curriculum-ecosystem`.
    repository:
    # The risk of the changes that the pull request carries.
    # Each of the `pull_requests` has exactly one `risk`: plain, ordinary or high.
    # `plain`: A small change, fix or not, whose whole effect can be seen in the change itself, on which little else relies, and which guards nothing.
    # `ordinary`: A change that is neither plain nor high.
    # `high`: A change on which much else relies when it is merged, so that a mistake would spread, or one that guards something, such as a check or a hook. What later work will build on it does not count.
    risk:
    # A work plan whose changes the pull request carries. Only a work plan that has a file is listed. Each pull request has at least one, so leave a pull request out until one of its work plans has a file. A pull request that only records an answer lists the work plan that waits for it.
    # Each of the `pull_requests` has `work_plans`: the `id` of one work plan or more, and of nothing else.
    work_plans:
      -
# The edges that this plan states, as a list of edges. An edge of a delivery plan holds for each work plan that serves it, other than one that the edge points to. An edge that every work plan has is stated on the delivery plan, and on none of them. An empty list says that this plan states none, which is not the same as saying nothing.
# A delivery plan that is more than named has `edges`: a list of what it waits for or shares with another plan. Write `edges: []` where it states none.
edges:
  # Which of the relations the edge states.
  # An edge has exactly one `kind`: ordering, interface or conflict. Look for the edge with none, with two, or with another word.
  # `ordering`: This work needs a result of the other before it can start.
  # `interface`: One of the two provides a contract that the other uses, so both hold to it, and neither waits for the other. If one waits, it is an ordering.
  # `conflict`: Both change the same files or resources, so they cannot run at the same time.
  - kind:
    # The delivery plan or work plan to which the edge runs.
    # An edge has either a `plan`, the `id` of one delivery plan or work plan, or a `pull_request`, and not both. Look for the edge with neither, with both, or with a `plan` of another tier.
    plan:
    # The pull request concerned: the only one that a review is of, or the one at the far end of an edge. Only a delivery plan holds pull requests. So any other plan names one that is not open yet with the `id` of its delivery plan in front, such as "<id>#A".
    # The `pull_request` of an edge is one pull request: its web address or, before it is open, the `id` of its delivery plan with its own after it, such as <id>#A.
    pull_request:
    # What passes between the two: the result waited for in an ordering, the contract shared across an interface, or the place both change in a conflict.
    # An edge has exactly one `result`, in words: what is waited for, what the two share, or what both write.
    result:
# An open issue that is judged at the end of this delivery plan, before its `state` says that it has ended. An issue that has been judged leaves the list, and the message of the commit that takes it out says what became of it. One that is judged at another point stands on the page it is about, and not here. A plan with no open issue leaves the field out.
# Such as `- { seen: The search lists a packet twice, evidence: notes/fourth-meeting.md, reader: Coordinator }`.
issues:
  # What was seen that may be wrong.
  # An issue has exactly one `seen`, in words: what was seen that may be wrong.
  - seen:
    # Where what was seen can be seen again, such as a file, a page or the output of a run.
    # An issue has exactly one `evidence`, in words or as an address: where it can be seen.
    evidence:
    # The role that judges the issue: whether it becomes work or is dropped.
    # An issue has exactly one `reader`, in words: the role that judges it.
    reader:
---

#

<!--
The title, the same as `title` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then why it matters, then how it will be done, about a sentence each. Write it for somebody who has nothing else open. No section below repeats it.
On a plan that is only named, say of how it will be done only what is known so far.
-->

## Intent

<!--
What the delivery plan takes on and what it leaves to others, beyond what the summary says. On a plan that is only named, also what is open and what it waits for.
A delivery plan has a section `## Intent` with text in it, also when it is only named. Add the heading, or write the text under it.
-->

## Who gains

<!--
Each user, among them the people and agents who work on the thing, and what that user can do once the work is complete.
A delivery plan that is more than named has a section `## Who gains` with text in it: each user, and what they can then do. Add the heading, or write the text under it.
-->

## Riskiest assumption

<!--
The belief that would do most to undo the delivery plan if it were wrong, and the work plan that tests it.
A delivery plan that is more than named has a section `## Riskiest assumption` with text in it: the assumption, and the work plan that tests it. Add the heading, or write the text under it.
-->

## When it stops

<!--
What would end the work before its criteria are met, or the reason that nothing would.
A delivery plan that is more than named has a section `## When it stops` with text in it: what would end the work early. Add the heading, or write the text under it.
-->

## Settled here

<!--
Decisions that this plan makes and that no other section or field of it holds, each with its reason. On a work plan, a decision stands here or in Inputs, and never in both. Also an open question that belongs under no other heading, a work plan that waits without a file, and what a strategic plan waits for.
The section `## Settled here` is empty. Write what belongs under it, or take out the heading.
-->

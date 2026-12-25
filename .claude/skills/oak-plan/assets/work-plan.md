---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# A random UUID in lower case, written once, such as `uuidgen` gives.
id:
type: WorkPlan
# The name by which people know the plan. To a reader who knows nothing else of the plan, it says what the plan does or, on a vision, what the repository is for. It is also the heading at the top of the page, letter for letter.
# A work plan has exactly one `title`, in words. Put one that is all digits in quotes.
title:
# The number by which other pages cite a work plan within the delivery plan that it serves. A work plan that serves none has no number, and is known by its `id`. The number is a name, and says nothing of the order of work.
# A work plan with `serves` has exactly one `number`, a whole number from 1 up, without quotes, and one without it has none. Add it, mend it or take it out.
number:
# The categories a plan carries, as a list of concepts from its repository's list of themes, for discovering and reasoning about intent. A theme is not something a plan serves. The list is `.agent/ontologies/planning/themes.ttl`, in the repository that the plans command is run in. The command knows no other list, so a plan of another repository leaves `themes` out.
# Each of the `themes` is a word from the list of themes of this repository. Mend the one that is not, or take it out.
themes:
  -
# The plan's parent, at the tier above, for the sake of which it exists. A delivery plan or a work plan has either this or `restores`, and not both. What a plan is served by is worked out from these links, and never written except to place a work plan in a stage, at the midpoint or in a pull request.
# The `serves` of a work plan is the `id` of one delivery plan, and of nothing else. Look for a second one, for a plan of another tier, or for a file name in its place.
serves:
# What upkeep puts right or keeps, in place of a parent: an accepted criterion of a strategic plan, or the thing in use. A plan has either this or `serves`, and not both.
# Only a work plan of `kind: bug fix`, `kind: critical advisory` or `kind: maintenance` has `restores`, and it restores one thing: a criterion of a strategic plan with `accepted: true`, as that plan's `id`, `#` and its own, or the thing in use, as a package URL (pkg:...) or a web address.
restores:
# Whether the work is new or upkeep. Where a work plan does not say, its delivery plan's answer holds, and so does that plan's `upkeep`. A job card states its own.
# A work plan has one `kind`: new work, critical advisory, bug fix or maintenance. One with `restores` states its own, and one with `serves` may leave it to its delivery plan, if that gives one. Add it here, or mend it.
# `new work`: Work that changes what a thing is for, or what its users can do, agents and maintainers included.
# `critical advisory`: Upkeep that answers a published advisory, rated critical, on something in use, by the smallest change that removes the exposure.
# `bug fix`: Upkeep that restores behaviour that worked before and no longer does, whatever broke it. The behaviour worked before the plan began: putting right the plan's own work is not a bug fix.
# `maintenance`: Upkeep that answers a change outside, other than a critical advisory, made after the thing was accepted and while the accepted behaviour still holds; or that removes what nothing uses.
kind:
# The fact that calls for this work, when it is a critical advisory or maintenance. It stands in the same plan as the `kind` that it explains. A work plan that leaves `kind` to its delivery plan leaves this out too, and that plan's reason holds for it.
# A work plan that itself states `kind: critical advisory` or `kind: maintenance` has one `upkeep`, its reason. One that states another kind, or leaves the kind to its delivery plan, has none. Add it, or take it out.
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
# A work plan has no `criteria`. Give it at least one, with its `id`, its `text` and its `proofs`.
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
# A review of this plan or of its work. A review that every work plan of a delivery plan has is stated by `work_plan_reviews` and nowhere else. A review of a single work plan is stated by that work plan, which states all of its reviews when it restores something.
# A work plan with `restores` states its own `reviews`, since it has no delivery plan above it to state them. Add at least one, with its `perspective`, `reviewer` and `moment`.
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
    # The pull request concerned: the only one that a review is of, or the one at the far end of an edge.
    # The `pull_request` of a review is one pull request: its web address or, before it is open, the `id` of the delivery plan that holds it with its own after it, in quotes, such as "<id>#A". Only in that delivery plan itself is its own `id` enough, such as "#A". Leave it out of a review that is not of one alone.
    pull_request:
# The edges that this plan states, as a list of edges. An edge of a delivery plan holds for each work plan that serves it, other than one that the edge points to. An empty list says that this plan states none, which is not the same as saying nothing.
# A work plan has no `edges`. List what it waits for or shares with other work, or write `edges: []` where there is nothing.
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
    # The pull request concerned: the only one that a review is of, or the one at the far end of an edge.
    # The `pull_request` of an edge is one pull request: its web address or, before it is open, the `id` of its delivery plan with its own after it, such as <id>#A.
    pull_request:
    # What passes between the two: the result waited for in an ordering, the contract shared across an interface, or the place both change in a conflict.
    # An edge has exactly one `result`, in words: what is waited for, what the two share, or what both write.
    result:
# A place the work is allowed to change. What is not named is not to be changed. A job card has either this or `reads_only`, and not both.
# A work plan has no `writes`. List each place that it changes, with its `repository` and its `path` or `search`.
# Such as `- { repository: open-curriculum-ecosystem, path: <a file or folder> }`.
writes:
  # The repository concerned: the one a vision is for, which is the one that holds its file, the one a pull request is made to, or the one a changed place is in.
  # Each place in `writes` has exactly one `repository`, by its name alone, with no owner before it, such as open-curriculum-ecosystem.
  # Such as `open-curriculum-ecosystem`.
  - repository:
    # The file or folder changed, from the root of its repository.
    # Each place in `writes` has either one `path`, in words, or a `search`, and not both. Write one entry for each path.
    path:
    # How the places to change will be found, where they cannot be listed beforehand.
    # The `search` of a place in `writes` is one text: how the places will be found. Write one entry for each search.
    search:
# How long the implementation is expected to take, from the agent's start until the work plan's own proofs pass where it works.
# A work plan has exactly one `estimate_minutes`, a whole number from 1 up, without quotes, such as 8.
estimate_minutes:
# The one agent to which the work plan has been given, so that no other takes it.
# A work plan is carried out by one agent, so it has at most one `taken_by`, written when the work is taken. Of two, keep the one that does the work.
taken_by:
  # The name of the role the agent holds, as the roles are defined where it works.
  # `taken_by` has exactly one `role`, in words: the role in which the agent does the work.
  role:
  # The identifier by which the agent can be found and asked.
  # `taken_by` has exactly one `agent`, as a text: the identifier by which it can be found. Put one that is all digits in quotes.
  agent:
# The time, read from a clock, at which the work plan was last given to its agent or confirmed to be still with it.
# `taken_by` and `taken_at` stand together, or neither does. Write both when the work is taken, with one time and its zone in `taken_at`, such as 2026-12-23T12:28:40Z.
taken_at:
# The end of the work plan. A work plan has finished when it has this, and only then, whoever has taken it.
# A work plan ends once, so it has at most one `closed`, written when it has ended. Of two, keep the one that is true.
closed:
  # The time, read from a clock, at which the work plan ended.
  # `closed` has exactly one `at`: the time at which the work plan ended, with its zone, such as 2026-12-23T12:32:15Z.
  at:
  # How the work plan ended.
  # `closed` has exactly one `as`: done or stopped.
  # `done`: Ended with every one of its criteria met.
  # `stopped`: Ended by a decision before every one of its criteria was met.
  as:
  # Needed at each closing from 28 December 2026: who judged that the work plan may end, an agent other than the one that took it, by the identifier by which it can be found and asked, or `the owner`.
  # `closed` has at most one `judged_by`, in words, written when the work plan ends: who judged that it may end, or `the owner`. Put one that is all digits in quotes.
  judged_by:
  # Needed at each closing from 28 December 2026: what the judge found, in one sentence, with the address of the judge's own words.
  # `closed` has at most one `judgement`, in words, written when the work plan ends: what the judge found, in one sentence, with the address of their own words, from `https://` on.
  judgement:
  # Why the work was stopped, and which of its criteria are not met.
  # `closed` with `as: stopped` has one `why`, in words: why the work was stopped and which criteria are not met. With `as: done` it has none. Add it, mend it or take it out.
  why:
  # What would change the decision to stop the work.
  # `closed` with `as: stopped` has one `reconsider_when`, in words: what would change the decision to stop. Name something that a reader could notice has happened, such as "the supplier offers it at no charge", and not "if needed". With `as: done` it has none. Add it, mend it or take it out.
  reconsider_when:
---

#

<!--
The title, the same as `title` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then why it matters, then how it will be done, about a sentence each. Write it for somebody who has nothing else open. No section below repeats it.
On a plan that is only named, say of how it will be done only what is known so far.
-->

## Job

<!--
What the Implementer is to do, step by step where the order matters. The summary gives it in short.
A work plan has the heading `## Job` with text under it: what is to be done. Add the heading, or write what belongs there.
-->

## Inputs

<!--
What the job is done from: each source by its path, with every number and decision taken from elsewhere, and the constraints that the job puts into effect.
A work plan has the heading `## Inputs` with text under it: what the work starts from, each by its path. Add the heading, or write what belongs there.
-->

## Proof first

<!--
What is made before the rest of the work so that success can be recognised, such as a test that fails or a list to compare with.
A work plan has the heading `## Proof first` with text under it: the proof that is written before the work. Add the heading, or write what belongs there.
-->

## Who gains

<!--
Each user, among them the people and agents who work on the thing, and what that user can do once the work is complete.
A work plan has the heading `## Who gains` with text under it: each user, and what they can then do. Add the heading, or write what belongs there.
-->

## When it stops

<!--
What would end the work before its criteria are met, or the reason that nothing would.
A work plan has the heading `## When it stops` with text under it: what would end the work early, or why nothing would. Add the heading, or write what belongs there.
-->

## Settled here

<!--
Decisions that this plan makes and that no other section or field of it holds, each with its reason. On a work plan, a decision stands here or in Inputs, and never in both. Also an open question that belongs under no other heading, a work plan that waits without a file, and what a strategic plan waits for.
The heading `## Settled here` has nothing under it. Write what this plan decides, each with its reason, or take out the heading.
-->

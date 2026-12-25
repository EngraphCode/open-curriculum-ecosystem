---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# A random UUID in lower case, written once, such as `uuidgen` gives.
id:
type: StrategicPlan
# The name by which people know the plan. To a reader who knows nothing else of the plan, it says what the plan does or, on a vision, what the repository is for. It is also the heading at the top of the page, letter for letter.
# A strategic plan has exactly one `title`, in words. Put one that is all digits in quotes.
title:
# The categories a plan carries, as a list of concepts from its repository's list of themes, for discovering and reasoning about intent. A theme is not something a plan serves. The list is `.agent/ontologies/planning/themes.ttl`, in the repository that the plans command is run in. The command knows no other list, so a plan of another repository leaves `themes` out.
# Each of the `themes` is a word from the list of themes of this repository. Mend the one that is not, or take it out.
themes:
  -
# Where the plan is in its life now.
# A strategic plan has exactly one `state`: sketch, active or closed.
# `active`: Chosen to be pursued now.
# `sketch`: Written down as a possible next bet, and not yet pursued.
# `closed`: The bet has ended, whether or not its outcome was reached.
state:
# The plan's position in the order in which its parent's plans are taken up, counted from 1.
# A strategic plan has exactly one `place`, a whole number from 1 up: its place among the strategic plans of its initiative.
place:
# How much the bet is worth, as the number of delivery plans that may be started for it, those later stopped included.
# A strategic plan has one `appetite`, a whole number from 1 to 4: how many delivery plans it may have. Only a plan with `state: sketch` may leave it out.
appetite:
# The plan's parent, at the tier above, for the sake of which it exists. A delivery plan or a work plan has either this or `restores`, and not both. What a plan is served by is worked out from these links, and never written except to place a work plan in a stage, at the midpoint or in a pull request.
# A strategic plan serves exactly one initiative. Write in `serves` the `id` of that initiative, and of no other plan and no theme.
serves:
# A criterion by which the plan is judged complete.
# A strategic plan has no `criteria`. Give it at least one, with its `id`, `text`, `accepted` and `proofs`.
criteria:
  - id: "#c1"
    # The words of the criterion.
    # A criterion has exactly one `text`, in words: what is true once the work is complete.
    text:
    # Whether a strategic plan's criterion has been judged met. Behaviour that breaks after that is a bug, and not unfinished work. No other plan's criterion carries this: a delivery plan or a work plan that ended as done has met them all.
    # Each criterion of a strategic plan has one `accepted`, which is true or false, and a criterion of any other plan has none. Add it, mend it or take it out.
    accepted:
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
# A strategic plan has no `reviews`. Give it at least one, with its `perspective`, `reviewer` and `moment`.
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
# The owner's agreement to this plan. Work starts only under an agreed strategic plan or delivery plan. For upkeep that `restores` a criterion, an agreed initiative is enough, and upkeep of a thing in use needs no agreement. New work that serves a repair is not upkeep.
# A strategic plan has at most one `agreed`. Keep the one that holds now.
agreed:
  # The time at which the owner agreed, read from the record of the words.
  # `agreed` has exactly one `at`: the time of the agreement with its zone, such as 2026-12-20T13:21:47Z. Without it, leave out `agreed`.
  at:
  # The place in which the owner's words of agreement are kept, so that they can be read.
  # `agreed` has exactly one `where`, in words: the place where the words of the agreement are kept. Without it, leave out `agreed`.
  where:
---

#

<!--
The title, the same as `title` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then why it matters, then how it will be done, about a sentence each. Write it for somebody who has nothing else open. No section below repeats it.
On a plan that is only named, say of how it will be done only what is known so far.
-->

## Outcome

<!--
The one result on which the strategic plan bets, stated closely enough to judge whether it was reached. The summary gives it in short.
The heading `## Outcome` is missing, or nothing stands under it. Write there the one outcome that is bet on.
-->

## Not done

<!--
What a reader could expect of the strategic plan and which is left out on purpose.
The heading `## Not done` is missing, or nothing stands under it. Write there what is left out on purpose, with the reason.
-->

## Who gains

<!--
Each user, among them the people and agents who work on the thing, and what that user can do once the work is complete.
The heading `## Who gains` is missing, or nothing stands under it. Write there each user, and what they can then do.
-->

## When it stops

<!--
What would end the work before its criteria are met, or the reason that nothing would.
The heading `## When it stops` is missing, or nothing stands under it. Write there what would end the bet.
-->

## Settled here

<!--
Decisions that this plan makes and that no other section or field of it holds, each with its reason. On a work plan, a decision stands here or in Inputs, and never in both. Also an open question that belongs under no other heading, a work plan that waits without a file, and what a strategic plan waits for.
Nothing stands under the heading `## Settled here`. Write there each decision that this plan makes, with its reason, or take the heading out.
-->

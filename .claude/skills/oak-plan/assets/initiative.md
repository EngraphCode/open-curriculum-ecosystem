---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# A random UUID in lower case, written once, such as `uuidgen` gives.
id:
type: Initiative
# The name by which people know the plan. To a reader who knows nothing else of the plan, it says what the plan does or, on a vision, what the repository is for. It is also the heading at the top of the page, letter for letter.
# An initiative has exactly one `title`, in words. Put one that is all digits in quotes.
title:
# The categories a plan carries, as a list of concepts from its repository's list of themes, for discovering and reasoning about intent. A theme is not something a plan serves. The list is `.agent/ontologies/planning/themes.ttl`, in the repository that the plans command is run in. The command knows no other list, so a plan of another repository leaves `themes` out.
# Each of the `themes` is a word from the list of themes of this repository. Mend the one that is not, or take it out.
themes:
  -
# Where the plan is in its life now.
# An initiative has exactly one `state`: active, inactive, met or retired.
# `active`: Chosen to be pursued now.
# `inactive`: Kept, and not pursued now.
# `met`: Ended, because the owner judged that the impact had come about.
# `retired`: Ended by the owner without a judgement that the impact had come about.
state:
# How early an initiative's work is chosen when there is a choice between initiatives. The initiative numbered 1 is chosen first.
# An initiative has exactly one `priority`, a whole number from 1 up: its place in the order of initiatives.
priority:
# A review of this plan or of its work. A review that every work plan of a delivery plan has is stated by `work_plan_reviews` and nowhere else. A review of a single work plan is stated by that work plan, which states all of its reviews when it restores something.
# An initiative has no `reviews`. Give it at least one, with its `perspective`, `reviewer` and `moment`.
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
# An initiative has at most one `agreed`. Keep the one that holds now.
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

## The change wanted

<!--
What would be different in the world, in the detail that the summary leaves out.
The heading `## The change wanted` is missing, or nothing stands under it. Write there what is to be different.
-->

## For whom

<!--
The named people for whom the change is wanted.
The heading `## For whom` is missing, or nothing stands under it. Write there the people whom the change is for.
-->

## How it would be seen

<!--
What could be observed if the change had happened.
The heading `## How it would be seen` is missing, or nothing stands under it. Write there what would show that the change has come about.
-->

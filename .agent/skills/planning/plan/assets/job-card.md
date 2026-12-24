---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# In the summary, the change is what the routine leaves behind, and how is its steps in one sentence.
# A random UUID in lower case, written once, such as `uuidgen` gives.
id:
type: JobCard
# The name by which people know the plan. To a reader who knows nothing else of the plan, it says what the plan does or, on a vision, what the repository is for. It is also the heading at the top of the page, letter for letter.
# A job card has exactly one `title`, in words. Put one that is all digits in quotes.
title:
# The categories a plan carries, as a list of concepts from its repository's list of themes, for discovering and reasoning about intent. A theme is not something a plan serves. The list is `.agent/ontologies/planning/themes.ttl`, in the repository that the plans command is run in. The command knows no other list, so a plan of another repository leaves `themes` out.
# Each of the `themes` is a word from the list of themes of this repository. Mend the one that is not, or take it out.
themes:
  -
# The plan's parent, at the tier above, for the sake of which it exists. A delivery plan or a work plan has either this or `restores`, and not both. What a plan is served by is worked out from these links, and never written except to place a work plan in a stage, at the midpoint or in a pull request.
# A job card has exactly one `serves`: the `id` of a work plan, and of nothing else. Look for a missing one, for a second one, for a plan of another tier, or for a file name in its place.
serves:
# Whether the work is new or upkeep. Where a work plan does not say, its delivery plan's answer holds, and so does that plan's `upkeep`. A job card states its own.
# A job card states exactly one `kind` of its own: new work, critical advisory, bug fix or maintenance.
# `new work`: Work that changes what a thing is for, or what its users can do, agents and maintainers included.
# `critical advisory`: Upkeep that answers a published advisory, rated critical, on something in use, by the smallest change that removes the exposure.
# `bug fix`: Upkeep that restores behaviour that worked before and no longer does, whatever broke it. The behaviour worked before the plan began: putting right the plan's own work is not a bug fix.
# `maintenance`: Upkeep that answers a change outside, other than a critical advisory, made after the thing was accepted and while the accepted behaviour still holds; or that removes what nothing uses.
kind:
# The fact that calls for this work, when it is a critical advisory or maintenance. It stands in the same plan as the `kind` that it explains. A work plan that leaves `kind` to its delivery plan leaves this out too, and that plan's reason holds for it.
# A job card of `kind: critical advisory` or `kind: maintenance` has one `upkeep`, its reason. One of any other kind, or with no `kind`, has none. Add it, or take it out.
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
# A place the work is allowed to change. What is not named is not to be changed. A job card has either this or `reads_only`, and not both.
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
# That the routine changes no place at all. A job card has either this, always as true, or `writes`, and not both.
# The `reads_only` of a job card is `true`, without quotes, and nothing else. Where the card changes a place, write `writes` in its stead.
reads_only:
# The role that gives the job card out, and judges what comes back.
# A job card has exactly one `called_by`, in words: the role that calls it, such as Implementer.
called_by:
# How capable an agent the job card needs, by the name of a class of models and not of one model.
# A job card has exactly one `tier`, in words: the capability tier of the agent that it needs, such as light.
tier:
# The whole of what the job card asks for: a list of steps, in the order in which they are carried out.
# A job card has no `steps`, or an empty list of them. Give it at least one, with its `precondition`, `action`, `expected` and `evidence`.
steps:
  # What must be true before the step. Where it is not, the run stops and reports.
  # Each of the `steps` has exactly one `precondition`, in words: what must be true before it.
  - precondition:
    # What the agent does in the step.
    # Each of the `steps` has exactly one `action`, in words: what the agent does.
    action:
    # The state the step should leave, named in advance so that the caller can compare.
    # Each of the `steps` has exactly one `expected`, in words: the state that it should leave.
    expected:
    # What the agent returns from the step for the caller to judge. It is not a verdict.
    # Each of the `steps` has exactly one `evidence`, in words: what the agent returns from it.
    evidence:
# The part of the job card's recognition that a program does.
# A job card has exactly one `scripted_part`: the `script` that does the exact part, and the `match` and `place` that it returns.
scripted_part:
  # The program that is run.
  # `scripted_part` has exactly one `script`, in words: the program that is run.
  script:
  # What the program returns for each thing it found.
  # `scripted_part` has exactly one `match`, in words: what the program returns for each thing it found.
  match:
  # How the program says where each match is, so that it can be checked at its source.
  # `scripted_part` has exactly one `place`, in words: how the program says where each match is.
  place:
# The earlier job card in whose stead this one is used.
# The `replaces` of a job card is the `id` of one earlier job card, and of nothing else. Mend it, or leave it out where there is no such card.
replaces:
---

#

<!--
The title, the same as `title` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then why it matters, then how it will be done, about a sentence each. Write it for somebody who has nothing else open. No section below repeats it.
On a plan that is only named, say of how it will be done only what is known so far.
-->

## Why it is not a script

<!--
What in the job card needs an understanding of language, so that a program could not do it all.
A job card has the heading `## Why it is not a script` with text under it: what in it has to be judged. Add the heading, or write what belongs there.
-->

---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# In the summary, the change is what the repository makes possible, and how is the way it goes about that, with no bet named.
# A random UUID in lower case, written once, such as `uuidgen` gives.
id:
type: Vision
# The name by which people know the plan. To a reader who knows nothing else of the plan, it says what the plan does or, on a vision, what the repository is for. It is also the heading at the top of the page, letter for letter.
# A vision has exactly one `title`, in words. Put one that is all digits in quotes.
title:
# The categories a plan carries, as a list of concepts from its repository's list of themes, for discovering and reasoning about intent. A theme is not something a plan serves. The list is `.agent/ontologies/planning/themes.ttl`, in the repository that the plans command is run in. The command knows no other list, so a plan of another repository leaves `themes` out.
# Each of the `themes` is a word from the list of themes of this repository. Mend the one that is not, or take it out.
themes:
  -
# The repository concerned: the one a vision is for, which is the one that holds its file, the one a pull request is made to, or the one a changed place is in.
# Such as `open-curriculum-ecosystem`.
repository:
# A review of this plan or of its work. A review that every work plan of a delivery plan has is stated by `work_plan_reviews` and nowhere else. A review of a single work plan is stated by that work plan, which states all of its reviews when it restores something.
# A vision has no `reviews`. Give it at least one, with its `perspective`, `reviewer` and `moment`.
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
---

#

<!--
The title, the same as `title` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then why it matters, then how it will be done, about a sentence each. Write it for somebody who has nothing else open. No section below repeats it.
On a plan that is only named, say of how it will be done only what is known so far.
-->

## The vision

<!--
The words that inspire and guide everything done in the repository.
The heading `## The vision` is missing, or nothing stands under it. Write there what the repository is for.
-->

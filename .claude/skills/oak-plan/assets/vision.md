---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# Leave each `id: new` as it is: `pnpm agent-tools:plans --stamp` writes an id in its place, and the `version`. Only where another plan, or another line of this file, points to that id, write it now, in both places: `pnpm agent-tools:plans --ids 5` prints five new ones.
# The front matter has at most 1,000 characters, and the page below it at most 30 lines and 2,000 characters.
# The file lies at `planning-vision.md` in the folder of its repository's plans. To check it, run `pnpm agent-tools:plans` with `--root <repository>=<that folder>` for its repository, and for each that its plans are read with.
# The limit of 2,000 characters holds until plans become data, unless the human engineer's review of the limits changes it first.
id: new
type: Vision
# The name by which people know the plan, the decision record or the thing in use. It is also the heading at the top of the page, letter for letter.
# A plan has exactly one `title`, in words.
title:
# The version of the text of this file. `pnpm agent-tools:plans --stamp` writes it after each change.
# A plan has exactly one `version`. Run `pnpm agent-tools:plans --stamp` with the same roots.
version:
# The repository that the vision is for: the one that holds its file.
# A vision has exactly one `repository`, with its `id`.
repository:
  id: new
# An area of concern that does not end, by its name on the list of themes of the plan's repository. The lists are in `.agent/ontologies/planning/themes.ttl`, in the repository that the check is run in. Where your repository has none there, take the field out.
# Such as `- practice-and-estate`.
themes:
  -
# The human engineer's agreement to this plan: when it was given, and to which text. The answer to a critical advisory on a thing in use needs none, and neither does a bug fix or maintenance of one that is a work plan or a job card by itself. Until they have agreed, leave the field out.
# A vision stands only by the word of the human engineer. Give the time at which they agreed to it, once, in `agreed`. Until they have agreed, leave `agreed` out, put the page to them, and keep it off the main branch: this error stands until then.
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
Under it, one paragraph with no labels, about 80 words: what the repository holds, and whom it is for. The vision itself stands under `## The vision`. Write it for somebody who has nothing else open. No section below repeats it.
Something that matters and is not known is an open question. It stands once, on the page of the delivery plan or the strategic plan that it holds up, and begins `Open, for the owner:`, or says who else answers it. Until there is such a plan, write the question in the description of the pull request that brings this page, and put it to the owner when they are asked to agree to the page.
No plan stands above this one. Its five hold for the whole repository, for as long as it is there: why it exists at all, who gains from everything in it, and what then changes for them.
-->

## Why

<!--
Why this work is done, for a reader who does not know. That the thing has to be made or changed is the task, and not why. What is made or done stands elsewhere in the plan, what somebody can then do under `Who gains`, and what then changes for people under `Impact`. Where nobody told you the reason and you worked it out yourself, put `Our own reading:` before the first sentence that is yours. One event that you were told of is one event: what you conclude from it for others is your own reading too, and is marked so.
Under `## Why`, write why this repository is there. Say what people would have to live with, or go without, if nobody worked on it.
-->

## The vision

<!--
What the repository is for.
The page has the heading `## The vision`, with what the repository is for under it.
-->

## Who gains

<!--
Who gains from this very piece of work, and what they can then do. Users include the people and the agents who work here.
The page has the heading `## Who gains`, with an entry under it for each of the one or two who gain most, since the page is held to 30 lines. An entry has this form: `- **who**`, and under it, two spaces in, `- **When:** the situation in which they need it`, `- **Value:** what they can then do`, and `- **Happened:** a time when they were in that situation` or `- **Not yet:** what makes you expect that it will happen`. Users include the people and the agents who work here. A line in another form makes no entry.
-->

## Impact

<!--
What changes for people, or in the world, once those who gain can do what the work lets them do. The value is what somebody can do, and the impact is what follows from it. Say what is then so that was not so before, and not the why turned round. Where nobody told you of a gain and you worked it out yourself, put `Our own reading:` before the first sentence that is yours.
Under `## Impact`, write what changes for people, or in the world, once those who gain can do what their `Value` says.
-->

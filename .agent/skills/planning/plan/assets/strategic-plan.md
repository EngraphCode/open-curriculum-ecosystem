---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# Leave each `id: new` as it is: `pnpm agent-tools:plans --stamp` writes an id in its place, and the `version`. Only where another plan, or another line of this file, points to that id, write it now, in both places: `pnpm agent-tools:plans --ids 5` prints five new ones.
# The front matter has at most 6,000 characters, and the page below it at most 130 lines and 10,000 characters.
# The file lies at `strategic-plans/<name>.md` in the folder of its repository's plans. To check it, run `pnpm agent-tools:plans` with `--root <repository>=<that folder>` for its repository, and for each that its plans are read with.
# It holds only what stays true across the step backs of its delivery plans.
id: new
type: StrategicPlan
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
# The `state` is one of: `sketch`, `active`, `done`, `stopped`.
# `active`: Pursued now.
# `sketch`: A possible next bet, not yet pursued.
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
# The position in the order of its parent, counted from 1.
# `place` is one whole number from 1, without quotes.
place:
# How much the bet is worth, as the number of delivery plans that may be started for it, those later stopped included.
# `appetite` is one whole number from 1 to 10, without quotes.
appetite:
# The plan one level up, for the sake of which this plan exists.
# `serves` has one entry, whose `plan` is the `id` of one initiative.
serves:
  id: new
  # The `id` of the plan that the link leads to.
  # A link has one `plan`: the `id` of the plan that it leads to.
  plan:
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
# Such as `- text: ...`.
stopping_criteria:
  - id: new
    # The words of the criterion.
    # A stopping criterion has one `text`: what ends the work early.
    text:
# The human engineer's agreement to this plan: when it was given, and to which text. The answer to a critical advisory on a thing in use needs none, and neither does a bug fix or maintenance of one that is a work plan or a job card by itself. Until they have agreed, leave the field out.
# A strategic plan has one `agreed` at most. Work goes on under a strategic plan that is agreed, and its delivery plans need no agreement of their own.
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
What the five add here to the initiative: why this bet is expected to bring its change nearer, who gains from this outcome alone, and what is different once it is there. Repeat none of what stands above.
-->

## Why

<!--
Why this work is done, for a reader who does not know. That the thing has to be made or changed is the task, and not why. What is made or done stands elsewhere in the plan, what somebody can then do under `Who gains`, and what then changes for people under `Impact`. Where nobody told you the reason and you worked it out yourself, put `Our own reading:` before the first sentence that is yours. One event that you were told of is one event: what you conclude from it for others is your own reading too, and is marked so.
Under `## Why`, write why this bet is made. Say what is wrong or missing, and what goes on, or gets worse, for as long as nothing is done.
-->

## Outcome

<!--
The one outcome that is bet on.
The page has the heading `## Outcome`, with one outcome under it.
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

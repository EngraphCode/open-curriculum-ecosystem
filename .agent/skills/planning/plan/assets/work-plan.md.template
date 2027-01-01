---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# Leave each `id: new` as it is: `pnpm agent-tools:plans --stamp` writes an id in its place, and the `version`. Only where another plan, or another line of this file, points to that id, write it now, in both places: `pnpm agent-tools:plans --ids 5` prints five new ones.
# The front matter has at most 6,000 characters, and the page below it at most 40 lines and 4,500 characters.
# The file lies at `work-plans/<name>.md` in the folder of its repository's plans. To check it, run `pnpm agent-tools:plans` with `--root <repository>=<that folder>` for its repository, and for each that its plans are read with.
id: new
type: WorkPlan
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
# The `state` is one of: `open`, `reopened`, `done`, `stopped`.
# `open`: To be carried out.
# `reopened`: To be carried out again: it was called done, and it misses a criterion.
# `done`: Ended with every criterion met.
# `stopped`: Ended before every criterion was met.
state:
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
# `serves` has one entry, whose `plan` is the `id` of one delivery plan.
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
# How long the work is expected to take, from the agent's start until its own proofs pass.
# `estimate_minutes` is one whole number from 1 to 10, without quotes. Work that takes longer is split along its concepts into at least two work plans, as `references/when-a-plan-meets-a-limit.md` of the skill `plan` says.
estimate_minutes:
# A file or a folder that the work changes, as its repository and its path from there, with no pattern in it. What is not named is not changed. A job card names files only, and says `writes: []` where it changes none.
# A work plan names in `writes` each file or folder that the work changes, as the repository, `/` and the path from there. Work that changes no other file, such as a call or a visit, writes down what was done: name the file that it is written in.
# Such as `- open-curriculum-ecosystem/docs/guide.md`.
writes:
  -
# What is settled before the work starts: every choice that the job would otherwise leave to the Implementer.
# Such as `- question: ...`.
decisions:
  - id: new
    # What had to be decided.
    # A decision has one `question`: what had to be decided.
    question:
    # What is decided. Where a measurement settles it, what is decided for each result of the measurement.
    # A decision has one `answer`: what is decided or, where a measurement settles it, what is decided for each result.
    answer:
    # The work plan whose measurement settles the decision, where one does. This work plan waits for it, with no `waits_for` written.
    # A decision has one `measured_by` at most: the work plan whose measurement settles it.
    # Such as `- plan: ...`.
    measured_by:
      id: new
      # The `id` of the plan that the link leads to.
      # A link has one `plan`: the `id` of the plan that it leads to.
      plan:
# What is read before the work starts: each document that bears on what is changed.
# `find_first` lists each document that is read before the work starts, with its `id` and its `path`.
find_first:
  - id: new
    # A file or a folder, as its repository and its path from there, with no pattern in it. It is there already, or a plan that is still to be carried out names it in `writes`.
    # A link has one `path`: the repository, `/` and the path from there.
    path:
# What is brought up to date once the work is done, such as each document that describes what was changed.
# No file is named in `update_after`. Every work plan, a bug fix and a critical advisory among them, names each file that is brought up to date once the work is done, such as a document that describes what was changed. Give each an `id` and a `path`, and name it in `writes` too.
update_after:
  - id: new
    # A file or a folder, as its repository and its path from there, with no pattern in it. It is there already, or a plan that is still to be carried out names it in `writes`.
    # A link has one `path`: the repository, `/` and the path from there.
    path:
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
# A plan of the same level that has to be done before this one can start.
# The `plan` of each entry of `waits_for` is the `id` of another work plan.
# Such as `- plan: ...`.
waits_for:
  - id: new
    # The `id` of the plan that the link leads to.
    # A link has one `plan`: the `id` of the plan that it leads to.
    plan:
# A plan of the same level with which this one keeps to one contract. Neither waits for the other.
# The `plan` of each entry of `shares_interface_with` is the `id` of another work plan.
# Such as `- plan: ...`.
shares_interface_with:
  - id: new
    # The `id` of the plan that the link leads to.
    # A link has one `plan`: the `id` of the plan that it leads to.
    plan:
# A plan of the same level that changes the same place, so that the two cannot run at once.
# The `plan` of each entry of `conflicts_with` is the `id` of another work plan.
# Such as `- plan: ...`.
conflicts_with:
  - id: new
    # The `id` of the plan that the link leads to.
    # A link has one `plan`: the `id` of the plan that it leads to.
    plan:
# The human engineer's agreement to this plan: when it was given, and to which text. The answer to a critical advisory on a thing in use needs none, and neither does a bug fix or maintenance of one that is a work plan or a job card by itself. Until they have agreed, leave the field out.
# A work plan has one `agreed` at most, and only where it is upkeep that stands alone, with `restores`. One that serves a delivery plan goes on under the agreement to that. A bug fix or maintenance of a thing in use needs none.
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
What the five add here to the plan above: what is missing without this one job, who uses what it leaves, often whoever does the next job, and what they need no longer do or go without. Repeat none of what stands above.
-->

## Why

<!--
Why this work is done, for a reader who does not know. That the thing has to be made or changed is the task, and not why. What is made or done stands elsewhere in the plan, what somebody can then do under `Who gains`, and what then changes for people under `Impact`. Where nobody told you the reason and you worked it out yourself, put `Our own reading:` before the first sentence that is yours. One event that you were told of is one event: what you conclude from it for others is your own reading too, and is marked so.
Under `## Why`, write why this work is done. Say what is wrong or missing today, or about to happen, and what follows if nothing is done.
-->

## Job

<!--
What is to be done.
The page has the heading `## Job`, with what is to be done under it.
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

---
# Fill in every value left empty, or take out the field, the entry or the heading where its words let you.
# Then take out these comments and those of the page.
# Put a value that holds a colon and a space in quotes.
# Of a field or a heading, the first line says what it is. The next is what the check answers where it is missing or wrong, or shows a value after `Such as`. Where only some values are allowed, a line for each says what it means.
# Leave each `id: new` as it is: `pnpm agent-tools:plans --stamp` writes an id in its place, and the `version`. Only where another plan, or another line of this file, points to that id, write it now, in both places: `pnpm agent-tools:plans --ids 5` prints five new ones.
# The front matter has at most 5,000 characters, and the page below it at most 60 lines and 4,000 characters.
# Where a card falls short, take its file out, and write a better card with an `id` of its own. A card's file lies in the folder `job-cards`.
id: new
type: JobCard
# The name by which people know the plan, the decision record or the thing in use. It is also the heading at the top of the page, letter for letter.
# A plan has exactly one `title`, in words.
title:
# The version of the text of this file. `pnpm agent-tools:plans --stamp` writes it after each change.
# A plan has exactly one `version`. Run `pnpm agent-tools:plans --stamp` with the same roots.
version:
# What is now intended of the plan.
# Only a card that `restores` something has a `state`, which is one of: `open`, `done`. A card that `serves` a work plan has none: take the field out. A card that is not wanted any more is taken out.
# `open`: To be carried out.
# `done`: Ended with every criterion met.
state:
# Whether the work is new or is upkeep.
# Only a card that `restores` something has a `kind`, which is one of: `critical advisory`, `bug fix`, `maintenance`. A card that `serves` a work plan has none: take the field out. New work is a work plan that `serves` a delivery plan.
# `critical advisory`: Upkeep that answers a published advisory, rated critical, by the smallest change that removes the exposure.
# `bug fix`: Upkeep that restores behaviour that worked before. Putting right the plan's own work is no bug fix.
# `maintenance`: Upkeep that keeps a thing in use working while nothing is broken, such as following a change outside, other than a critical advisory, or removing what nothing uses. It changes nothing about what the thing is for or what its users can do: work that does is new work.
kind:
# The plan one level up, for the sake of which this plan exists.
# `serves` has one entry at most, whose `plan` is the `id` of one work plan.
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
# A job card with `kind: critical advisory` has exactly one `advisory`, and any other has none.
# Such as `https://github.com/advisories/GHSA-c2qf-rxjj-qqgw`.
advisory:
# How long the work is expected to take, from the agent's start until its own proofs pass.
# `estimate_minutes` is one whole number from 1 to 2, without quotes. A longer job is split into more cards.
estimate_minutes:
# A file or a folder that the work changes, as its repository and its path from there, with no pattern in it. What is not named is not changed. A job card names files only, and says `writes: []` where it changes none.
# A job card has `writes`: each file that it changes, as the repository, `/` and the path from there. A card that changes no file says `writes: []`. Where the card `serves` a work plan, each file lies within the `writes` of that plan, and no other card of the plan changes it.
# Such as `- open-curriculum-ecosystem/docs/guide.md`.
writes:
  -
# What the card asks for, step by step. Each path between backticks in the words of a step is written and named in the card as a path in a `command` is.
# A job card has `steps`, and exactly one of them has `recognises`. A list of steps with nothing to recognise is a script: write the script. Where two things have to be recognised, write two cards.
steps:
  - id: new
    # The position in the order of its parent, counted from 1.
    # Each has one `place`, a whole number from 1, without quotes.
    place:
    # What is true before the step. Where it is not, the run stops and reports.
    # A step has one `precondition`: what is true before it.
    precondition:
    # What is done in the step.
    # A step has one `action`: what is done.
    action:
    # What the agent has to recognise in the step, and that no program could. Give one made-up example of each mark that a thing can get, close to the border and not among the things, so that two runners mark the border alike.
    # A step has one `recognises` at most: what the agent has to recognise, and no program could.
    # Such as `A message that reports a fault in a bicycle, in whatever words. 'The lamp goes out when I brake' is marked fault. 'I wish the lamp were brighter' is marked no fault, since the lamp works as it was made.`.
    recognises:
    # The greatest number of things that the agent goes through in the step that recognises something, chosen by whoever writes the card. Where there are more, the run stops before one is judged.
    # The step with `recognises` has one `at_most`, a whole number from 1, without quotes: the greatest number of things that it goes through. No other step has it. Count the things before you choose it. Choose a number well above the count, since it is there to stop a run that meets far more than was planned for, and not to test the count.
    # Such as `40`.
    at_most:
    # The program that does the exact part of the step, as its repository and its path from there. The step's `command` runs it.
    # A step has one `script` at most: the repository, `/` and the path of the program from there.
    # Such as `open-curriculum-ecosystem/agent-tools/src/bin/plans.ts`.
    script:
    # The whole command, as it is typed at the root of the plan's own repository. A path in another repository starts with the name of that one.
    # A step has one `command` at most: the whole line, as it is typed at the root of the card's own repository, with no `cd`. A step with a `script` has one, which runs that script. Each path in it is also named in the card, with the repository before it: as the `script` of a step, as the `runs` of a proof, in `writes` or in `documents`. A file inside a folder that `documents` names counts as named.
    # Such as `node scripts/count-pairs.mjs notes/pairs.md`.
    command:
    # The state that the step leaves, named in advance.
    # A step has one `expected`: the state that it leaves.
    expected:
    # What comes back from the step, for the calling agent to look at. Give its exact form: what stands in it, in which order, and what is left out.
    # A step has one `evidence`: what comes back from it.
    evidence:
# What is true once the plan is complete.
# It has at least one of `criteria`, with its `id`, its `text` and its `proofs`.
criteria:
  - id: new
    # The words of the criterion.
    # A criterion has one `text`: what is true once the plan is complete.
    text:
    # What shows that the criterion is met. In a work plan and a job card each one that a program gives, a `test`, a `lint` or a `tool`, is in place before the rest of the work starts, in the file that it `runs`.
    # A criterion has at least one of `proofs`, with its `id`, its `kind` and what it `shows`.
    proofs:
      - id: new
        # The means of the proof. On a job card it is one that a program gives: `test`, `lint` or `tool`.
        # Each proof of a job card is of kind `test`, `lint` or `tool`, since a program gives it. To look, and to judge what is seen, is the one step that has `recognises`, and whoever called the card looks at the result. Give a proof that a program makes, or put the criterion in the work plan.
        # `test`: A test of behaviour passes.
        # `lint`: A linter, a type checker or a formatter passes.
        # `tool`: Another program gives the answer.
        kind:
        # What will be seen if the criterion is met, said before the work begins. It is something about what was made or what people did, and never only that a program ran. On a job card it is about what the work made.
        # A proof has one `shows`: what will be seen if the criterion is met.
        shows:
        # The file that makes the proof when it is run, as its repository and its path from there: the test, the configuration of the linter, or the program.
        # A proof has one `runs` at most: the repository, `/` and the path of the file from there.
        # Such as `open-curriculum-ecosystem/agent-tools/src/plans/command.unit.test.ts`.
        runs:
        # The whole command, as it is typed at the root of the plan's own repository. A path in another repository starts with the name of that one.
        # Each proof of a job card has one `command`, and needs no `runs`. It is the whole line that gives the proof, as it is typed at the root of the card's own repository, with no `cd`. Each path in it is also named in the card, with the repository before it: as the `script` of a step, as the `runs` of a proof, in `writes` or in `documents`. A file inside a folder that `documents` names counts as named. Each file in `writes`, or a folder that holds it, stands by its path in the `command` of a proof, as a word of its own and not only inside a script in quotes.
        # Such as `node scripts/count-pairs.mjs notes/pairs.md`.
        command:
# What ends the work before its criteria are met. A delivery plan has at least one. In any other plan give one where something could show that the work is not worth finishing, and otherwise take the field out.
# Such as `- text: ...`.
stopping_criteria:
  - id: new
    # The words of the criterion.
    # A stopping criterion has one `text`: what ends the work early.
    text:
# Each request of the human engineer's that this plan answers, by its `id` in the register of requests. Where it answers none, take the field out. Write none of its words here. The agreement does not cover this field, so a request that is found later is added without a new one. Nor does the version of a job card, which stays the same card.
# Such as `- request: ...`.
requests:
  - id: new
    # The `id` of the request that the link leads to.
    # An entry of `requests` has one `request`: the `id` of the request, a UUIDv7 in lower case, copied from the register of requests. A plan that answers two requests has two entries.
    request:
# Another document that the plan relies on.
# Such as `- path: open-curriculum-ecosystem/docs/guide.md`.
documents:
  - id: new
    # A file or a folder, as its repository and its path from there, with no pattern in it.
    # A link has one `path`: the repository, `/` and the path from there.
    path:
---

#

<!--
The title, the same as `title` above, letter for letter.
Under it, one paragraph with no labels, about 80 words: the change, then how it will be done. Why it matters stands under `## Why`. Write it for somebody who has nothing else open. No section below repeats it.
Something that matters and is not known is an open question. It stands once, on the page of the delivery plan or the strategic plan that it holds up, and begins `Open, for the owner:`, or says who else answers it.
-->

## Why

<!--
Where nobody told you the reason and you worked it out yourself, say in the text that it is your own reading. One event that you were told of is one event: what you conclude from it for others is your own reading too, and is marked. Why this work is done, for a reader who does not know. That the thing has to be made or changed is the task, and not why. What is made or done stands elsewhere in the plan, what somebody can then do under `Who gains`, and what then changes for people under `Impact`.
Under `## Why`, write why this work is done. Say what is wrong or missing today, or about to happen, and what follows if nothing is done.
-->

## Who gains

<!--
Who gains, and what they can then do. Users include the people and the agents who work here.
The page has the heading `## Who gains`, with an entry for each who gains under it. An entry has this form: `- **who**`, and under it, two spaces in, `- **When:** the situation in which they need it`, `- **Value:** what they can then do`, and `- **Happened:** a time when they were in that situation` or `- **Not yet:** what makes you expect that it will happen`. Users include the people and the agents who work here.
-->

## Impact

<!--
What changes for people, or in the world, once those who gain can do what the work lets them do. The value is what somebody can do, and the impact is what follows from it. Where nobody told you of a gain and you worked it out yourself, say in the text that it is your own reading.
Under `## Impact`, write what changes for people, or in the world, once those who gain can do what their `Value` says.
-->

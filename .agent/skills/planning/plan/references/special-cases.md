# Plan: before you write, and work that needs one thing more

Part of [the `plan` skill](../SKILL-CANONICAL.md). Read the first four parts before you write a plan, and the rest when the work is one of the kinds that it names.

## Before you write

Put these questions to the plan. A record that goes against the owner's standing word can pass several reviews, and then be quoted back as their authority.

- Is each thing that it records as decided in line with the owner's standing word?
- Does a standing limit forbid it? The author asks, and the reviewer again, before it is called complete. A plan is never looser than the policy that it cites, at any step.
- Could the work, or what a later decision adds to it, reach the project's limit for asking about spending? Say so in the plan: the owner decides before it starts.
- Does each proof show our own behaviour, and not that a vendor's product works or that a setting is set?
- Does each outcome name a signal that can be seen? If nothing exists to see it, say so, and simulate nothing.
- Will the hooks, CI, lint and the test runner find each new file under its name and in its place?
- Who reads each new ledger, register, log or other record, and what decision does that change? Leave out one that has no reader, or whose only use is to show that work was done. A link that a reader follows to do work is no such record.
- Where it probes: which adversary does it assume, and has it an end that can be reached?

**If one fails,** mend the plan by the decision lenses. Bring to the owner only what the lenses leave open, a plan that goes against their standing word, or a mend that changes what the work is for or a plan they have already agreed to. Where the data refutes a premise that they had approved, bring it back to them, and do not reshape it in silence.

## Checked at the source

Take what a platform or a vendor can do from its own latest pages at the time of use, never from memory, from installed code alone or from our earlier notes, and note the version. Otherwise a plan can pin a call that the vendor does not have, or set out to build what is already running, and reviews can pass it all the same.

- **Check each outside call, name, key, value and path** when you write it, for the version in the lockfile, again when it is carried out, and at a major upgrade while a live plan names it. A difference is written down as a departure, never cured by a hack.
- **Neither installed nor published:** write the shape as expected, and let the job that adds it settle it.
- **Say where a named skill or tool lives:** in the repository, on one computer, in a plugin or with the vendor.
- **That a feature exists does not say that it covers your case.** Check how many values it takes and in what combination, and read the MUST or SHOULD of a specification and not its example. "By construction" is checked on every package that it names.
- **Before you encode a refusal,** test each case, with the exact spelling, in the real repository.
- **Of what is deployed,** ask the running system before you write or judge the plan, and put its answer in the plan's evidence.
- **Before a plan rests on what an account can do,** read what it was granted, and prove a right to write by one write on something throwaway. One refused attempt does not show what it may do, and a read does not show that it can write. Check how often, in which direction and at which layer a thing applies.
- **A saved page,** or a picture of one, is cited with its date.

## Small by design

Cut the work into small pull requests when you shape it, in the plan, the ticket or the brief, before a branch exists. All work goes in small, safe pull requests: five changed files is normal, ten acceptable, twenty a problem. A large change draws round after round of review, and splitting it late costs more.

- **Past 10 files, cut again before you branch.** One small story for each branch, cut from the current default branch and merged or closed within hours, never days. If it outgrows its story, stop and split.
- **Not too small either:** a very small pull request costs more than it brings, since some costs are the same at every size. Changes that share a story go as one pull request, never one for each line or row. Go over the size only where the proof cannot be divided; that it is convenient is no such proof.
- **The size excuses no triage and no review round,** and these do not excuse the size. Generated files and moves to an archive do not count. A script that writes files is a story apart from code that only renders.
- **No part says as true what only a later part will make true.** A new ruling of the owner's first lands in a pull request of its own, the day it is given. When it is later moved to its lasting home, the move goes in one pull request with its neighbours. List what came in as concepts, their rulings first.
- **Count the authored files** when you take up a branch, after a merge of the default branch, before you widen the work, and before a large commit or a handoff: `pnpm agent-tools:branch-touched-files`. It only counts and stops nothing, and itself warns only at 50, 100 and 150.
- **Above 10, write down** where the work stands, what it is for, the shortest way there and what can be split off. **At 20, stop widening,** save, and give a split plan to the Coordinator, or to whoever started you.
- **Keep one bounded piece of work to a worktree,** and retire one with no work in progress. A branch that builds ahead on another of your own lives no longer than that one's landing and its own. Look at any branch older than a working day, whoever holds it. Where the number of open pull requests stays at the limit for more than a working day, tell your Coordinator.

## Ask again of what is left

At each boundary ask of every item that is left what it serves, who uses it, what breaks without it, and whether it rests on the owner's word, a measured defect or mere momentum. Drop openly what has no answer. Steps that each look sound can still add up to days of plans and machinery that serve nothing.

- **Ask at the start too whether the work need exist at all,** and again whenever a step grows sub-steps, a finding asks for new machinery or a fix outgrows its first size: what is it for, before you size the larger one? Take the simpler form where it is enough. An imagined case is no second consumer: build for the cases in hand. This never delays factoring code out.
- **What stands in the owner's own words stays,** and goes back to them before it is dropped. What was derived from a ruling stays while the ruling holds. Momentum, symmetry and unproved polish wait for evidence.
- **A yes marks a moment and locks nothing,** and a yes to one part is a yes to that part only. This holds for work in flight too: a yes on a card does not settle work whose card never said what it is for.
- **A change of scope is written in the plan,** never made in silence: a new plan in place of the old under `tiers/`, a dated amendment in an older `*.plan.md`.
- **A follow-up is said in one sentence and left,** unless you can name the proven problem that it would cure. When a small change meets friction, drop the change, and do not take the friction to the owner as a question.
- **Where a principle is sharpened while work is in hand, or a plan has come to break one, the principle wins.** Reshape the work, and never offer to carry on with the old shape or to stretch it.
- **Before you spend on a fleet, a ceremony or a mechanism,** write in one sentence the end that the owner wants, and ask whether the work still serves it.

### "Later" is no state

Each finding, and each row of a register, is fixed, deleted or, rarely, given a place in a plan. "Later", "owed", and "recorded" with no next act and holder, are no state: to say them without a mechanism is to ignore the thing.

- **A row may also be** folded into another that is named, stated anew, or closed because it is done already or was never work. One that is rejected goes with its reason.
- **Work is live, with a gate that the owner agreed, or is removed by their decision.** Their yes to a bundle is no yes to a clause in it that puts work on hold.
- **Write "B blocks A",** and not "A is acceptable until B". An honest wait names what ends it, and that is an event that somebody or something reads.
- **No stopgap.** Work may land in stages when each state that lands is right by itself. A simpler first form needs the owner's word for that very case, and is then replaced whole.
- **No test asserts a known defect as intended,** since every later reader takes it as settled.
- **A document's status is never a wait for the owner.** A real gate of theirs is named at the step that it holds.

## Work that needs one thing more in its plan

- **It builds something, or joins with a vendor:** what was searched, what exists already, the vendor's own among it, and why that does not serve. PDR-031 says which builds need this. Under `tiers/` it is a decision of the work plan that builds, in its `p:hasDecision`. Where it writes code or a test, the plan also names the skill `write-code` for whoever builds it.
- **It gives anybody a command to run:** the criterion is proved by running those exact words in a throwaway place, with a harmless stand-in for whatever could do harm, and with one step made to fail.
- **It delivers data:** how large the data is, and whether it is kept in git or thrown away.
- **It applies "all of" a list:** a decision recorded for each item, and work sized to what is distinct in them, not to their number. At the end each entry is read against what was done, and not the count alone.
- **It changes a live setting or shared state:** for each step, what forbids it, what races it, what it leaves behind, and what its literal words allow; and everything that reads or writes the same thing, scheduled jobs included.
- **It is a job card:** five answers from somebody who did not write it, before the first run. The check passes a card that would fail them, and two runners then bring back two results. Where an answer is no, the card is replaced by a better one.
  1. Does the step with `p:recognises` ask one question and no second?
  2. Would two runners mark a thing on the border alike? The card gives one worked example of each mark, made up and not among the things.
  3. Does a proof look at what the card made, and not only show that a program ran?
  4. Is the form of what comes back exact: what stands in it, in which order, and what is left out?
  5. Does each command read only what the card names, and write only what `p:writes` names, with no variable, pattern or gap left to fill?

## The commands and the files of a job card

The runner runs each `p:command` as it stands and writes only the files that `p:writes` names, so a card says all of both.

- **Of a card, only its `p:answersRequest`, and the `p:state` of a repair by itself, are ever edited:** a better card is a new file. The old one is taken out where main does not have it, and else it stays, since a card cannot be stopped yet. If one that stays writes a file that the better card writes too, stop the work plan once its delivery plan is `live`, as [ending a plan](ending-a-plan.md) says, and write a new one that holds the better card and names the stopped one in `p:conflictsWith`. Until then the work plan stays `open`.
- **No two cards of one work plan write the same file.**
- **`p:command` is the whole line,** with every argument. It runs at the root of the card's own repository, so a path in it leaves that
  repository's name off, and needs no `cd`. A path in another repository keeps the name of that one. A step that has a `p:script` runs it in its `p:command`.
- **`p:writes` names each file,** and never a folder. A card that changes no file says `p:leftEmpty "writes"`.
- **Each file in `p:writes` stands in the `p:command` of a proof,** by its own path or by that of a folder that holds it. The proof has a `p:command`,
  and names in `p:runs` the file that it runs. `p:command` is what is run.
- **Each path that a step or a command speaks of is one that the card names:** in `p:writes`, in `p:hasDocument`, as a `p:script`, or in the `p:runs` of a
  proof. A folder in `p:hasDocument` covers what lies in it.
- **A card with a step that writes code or a test** names `.agent/skills/domain-craft/write-code/SKILL-CANONICAL.md` in its `p:hasDocument`, with
  the repository's name before it, and that step tells the runner to read it first.

The check sees that the path of a file stands in the command of a proof. It cannot see whether that command reads the file, which question 3 asks, nor a file named
with no folder before it in a command, nor what a variable, a pattern or a word in quotes stands for, which question 5 asks.

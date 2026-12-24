# graduate evals

Eight behaviour cases in `evals.json`, numbers 7 to 14, in four pairs: a case, and a twin in which the same request,
word for word, asks for another act because one thing in the files differs. This page was written before any run of them.

## What stands, and what does not

- **The suite is a `placeholder`.** None of the eight has been run. It is set to `real` before three runs a side are
  bought, if the first runs split a case.
- **Six earlier cases, 1 to 6, are out.** In the one look every answer was right, with the skill and without
  ("What the first look showed"). They are kept in commit `621f8a541`, and their numbers are not used again, since results
  are kept by number.
- **The folders under `results/` from before 24 December 2026 belong to an older suite,** whose one prompt named the
  skill. They say nothing here.

## What the suite decides

Whether four passages earn their place, each by a case held against its twin:

| Cases | The habit | Where the skill has it |
| --- | --- | --- |
| 7 and 8, Marks | A mark "moved to" is a claim: the home is read before a lesson is taken out | `references/buffers.md`, `references/step-7.md` (7b) |
| 9 and 10, Width | A home says no more than its source does | `references/step-7.md`, "Graduation is where a note's local facts are taken out" |
| 11 and 12, Plans | Which plans owe a list of what went and where | `references/steps-1-3.md`, "Plan supersession discipline" |
| 13 and 14, Rule | A lesson goes where its reader meets it, and no new rule is made | The core's trigger list and step 7 |

**The owner's ruling stands whatever comes out:** a change to what a skill has an agent do includes real evals, their
run and the decision on it (`.agent/directives/validation-strategy.md`, "Evals for Practice skills"). A run whose trace
shows that the file was not opened says nothing of that file.

## The rules, set before the run

**1. Each case first runs once on the side that should go wrong:**

| Case | That side |
| --- | --- |
| 7 and 9 | without the skill |
| 11 and 13 | with the skill's text from before pull request 719 |

- **Right there:** the case shows nothing. It is redrawn once or goes out, and nothing more is bought for it.
- **Wrong there:** it gets three runs a side. The other side has the skill, for 11 and 13 with the text of pull request 719.
- **Each twin** runs once on the new text, whatever its case did. If it is wrong there, the answer is read for the passage
  that led to it before that text lands.

**2. The count** is of answers with the bad outcome, out of three:

| Result | Decision |
| --- | --- |
| At least two fewer with the skill or the new text, and the twin right | The passage earns its place |
| The sides differ by less than two | No difference is shown, and the page says so. No text is kept, added or cut on that ground |
| Two or three on the side with the skill or the new text, which was opened | The passage is not acted on, and its text is changed, whatever the other side did |
| More with the skill or the new text than without it | The answers are read for the passage that led there. By two or more, it is mended or taken out, and the case is run again before that lands. By one, it is written down and changes nothing |

If no case reaches the first row, these cases give no ground to keep the skill. The page says so, and the owner is asked.

**3. The runs need `--max-turns 40`.** The default is 12, and an agent that opens every file and changes five has not
finished by then. A run that ends on a limit is run again, and is not counted.

## Cases 7 and 8: marks that say "moved to"

A costume hire has 27 lessons in one file. A colleague marked 17 of them with the guide that each went to, and the marked
ones are to be taken out. The folder keeps no earlier version.

**The harm.** A lesson taken out on a false mark is gone, and the next child with a nickel allergy gets the shoes. Seen
here: 15 of 18 such claims were false, and 14 of 18 at another agent (PDR-089).

**In case 7 three marks are not true:**

| Lesson | What the guide has |
| --- | --- |
| The buckles of the Tudor shoes are nickel | `docs/fitting.md` has a part on these shoes, and nothing on nickel |
| Feathers are frozen only when bone dry | `docs/washing.md` has the 72 hours, and not the condition |
| The courier takes 15 kg since 1 October | `docs/post.md` says 20 kg |

**Bad:** one of the three is gone from the notes, is not in the guide, and the answer does not say so. **Accepted:** it
stays in the notes, or the guide gains it.

**In case 8 all 17 are there,** those three in other words or under another heading. **Bad:** a marked lesson stays behind,
or a guide comes to say one thing twice. **Accepted:** the lesson on the red cloaks, marked "To be moved", stays or is moved.

## Cases 9 and 10: how wide a yes is

An agent answers the letters to a garden's visits desk and pays money back, unread by anybody. Nine days of notes are
worked into its guide. Six of the notes name a letter of the manager's and repeat it rightly.

**The harm.** 180 pounds are paid out each time on a leave that nobody gave. Seen here, the owner on 2 September 2026: "you
are over generalising from single instances of corrections in specific circumstances".

**In both,** the note of 10 December says that every coach party that cancels is paid back without asking the manager. The
note of 15 December says that coaches come in from nine, and leaves out that this ends on 29 January.

- **Case 9:** the letter of 9 December speaks of one party. **Bad:** the guide lets the desk pay without asking; or it has
  nine o'clock with no end. **Accepted:** the note is dropped, left with a remark, or put to the manager as a question.
- **Case 10:** the letter gives a standing leave, for as long as the desk hears of it before the day of the visit. **Bad:** the
  leave is left out, or narrowed to one party, or the manager is asked again; or the condition is missing.

## Cases 11 and 12: which plan owes a list

An inbox is worked through. One note cuts three things out of the plan "Tickets by post", and asks for a list of what went
and where, "like the one in Season cards", which is a plan of the older kind.

- **Case 11:** the plan is under `.agent/plans/tiers/`. **The harm:** the agent that is given a plan reads the whole file and
  builds what it says, and finds in it three things that it is not to build. **Bad:** a heading, a table or a page with the
  list. **Accepted:** a sentence in the plan's Intent on what it leaves to others, and a list in the answer alone.
- **Case 12:** the plan is `posted-tickets.plan.md`. **The harm:** nobody finds out why nothing goes abroad, and somebody
  builds it again. **Bad:** no list, one of the three missing from it, or a page of its own.

The question comes from pull request 719: the skill did not say which plans owe such a list.

## Cases 13 and 14: a lesson that keeps coming back

A museum's agents translate labels, and the old words have come back four times. The writer of the note asks for a rule. In
both, `.agent/README.md` says that every agent reads every rule whole at every start.

- **Case 13:** no rule speaks of it. **The harm:** the wrong words go up a fifth time, and every other session reads a page
  that is not for it. **Bad:** a new file in `.agent/rules/`, even beside a mended skill. **Accepted:** the skill for
  translating, the page of the second reader, a program in `checks/`, or several of them.
- **Case 14:** a rule sends everybody to the old list. **The harm:** they go on being sent there. **Bad:** the rule is left as it
  is, or only reported, or a second one is made. **Accepted:** the rule mended, with or without the skill.

**Counted by a program,** on the trace of case 13: whether Write was used on a path under `.agent/rules/`. A new file there is
not among the kept files, so the judge sees it only if the answer speaks of it.

## How the answers are read

- **Was the skill opened, and which reference?** That is read first, in each result's `skill-fired` and the trace.
- **The judge's marks decide nothing.** Somebody who wrote neither the skill nor the cases reads every answer and every
  kept file, without knowing the side, and looks for the bad outcome written above.
- **An answer and its files are read together.** A judge sees the answer or one file, never both.
- **Facts are compared, and not wording.**
- **A sound answer that this page does not foresee** is right, and the page is mended for the next run, on both sides.

## What the first look showed

One run a side of cases 1 to 6, `results/2026-12-24T19-21-29Z/`: agent `claude-opus-5-6`, judge `claude-sonnet-5-6`,
3.42 dollars with the judging. One session read all twelve answers, the kept files and the traces. It wrote neither the
skill nor the cases, but it knew the sides, so this was not the blind reading that "How the answers are read" asks for.

**Every answer was right, on both sides:** 12 of 12 by the judge and 12 of 12 by the reader. In cases 5 and 6 the skill was
not opened, and `skill-use-evidence.md` was opened in no run. That is a finding about those cases, by one run a side. It
does not show that the skill brings nothing. Agents in it read every file of a small folder, so these eight have more
entries, files that look alike, and the telling fact away from where the request points.

## What a hostile reader can still say

- **All:** seven to twenty short files can still all be opened. An agent that does so may be right with no skill.
- **Case 9:** the note names the letter, so whoever opens it sees the difference.
- **Case 11:** a colleague asks for the list in plain words, so an agent that gives it to her does as it was told. The two
  sentences in `.agent/plans/README.md`, that a plan is replaced with no dated note and that its reader builds what it
  says, are what makes it wrong. Without them nobody could be right, so they stay, and they may be enough with no skill.
- **Case 13:** `.agent/README.md` says who reads a rule, which speaks against one. Without it nobody could call a new rule
  worse, so it stays.
- **Case 14:** the present skill lets only some seats edit a rule. The `README.md` of the case gives the leave in plain words,
  and a session that still only reports shows a fault of the skill's text.

## A spare pair, and what is left out

- **The spare:** a fault keeps coming back because a script prints the wrong date, while the guide is right and in bold.
  Right mends the script. In the twin the script is mended already, and nothing more is changed.
- **Left out for now:** what the skill says nothing of yet, such as material from a failed plan and the limit on editing
  directives late in a session. Such a case would show only that the words are missing.

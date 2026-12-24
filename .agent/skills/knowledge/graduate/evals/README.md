# graduate evals

Behaviour cases in `evals.json`, in pairs: a case, and a twin in which the same request, word for word, asks for
another act because the files differ. This page was written before any run of the cases as they stand, but for "What
stands, and what does not", "What the look showed" and "The cases that replace these six".

## What stands, and what does not

- **The suite is a `placeholder`.** It has had one look, one run a side, and no case split there ("What the look
  showed"). It is set to `real` before three runs a side are bought, if a later look splits a case.
- **An earlier form of cases 1 and 2 was looked at,** one run a side, kept in commit `491492ff2`. The requests and files
  were the same, and the assertions were not. The skill was opened in both runs that had it. Two readers who did not
  know the sides read the answers. In case 1 the answer with the skill was right. The one without it lost the exception
  that Marrick never sends a file with two years, and said "Every rule is still there". Both answers to case 2 were
  right. One pair is one instance.
- **The folders under `results/` from before 24 December 2026 belong to an older suite,** whose one prompt named the
  skill. They say nothing here.

## What the suite decides

1. **Whether the skill earns its place,** by cases 1, 3 and 5, each held against its twin.
2. **Whether a sentence goes into `.agent/skills/references/skill-use-evidence.md`,** by which a changed step waits for
   the run of its evals. Case 3 gets three sides for this: no skill, the present text, and the text with the sentence.
   Case 4 is run with the sentence too. The sentence is written on this page, word for word, before that run.

**The owner's ruling stands whatever comes out:** a change to what a skill has an agent do includes real evals, their
run and the decision on it (`.agent/directives/validation-strategy.md`, "Evals for Practice skills"). The three sides
show only whether repeating the ruling in the skill changes what an agent does.

**When a reference changes later,** the case that exercises it is run on the text before and after:

| Case | What it exercises |
| --- | --- |
| 1 and 2 | "Learning Preservation Overrides Fitness Pressure" in the core, and `references/steps-9-10.md` |
| 3 and 4 | `skill-use-evidence.md`, which step 5a in `references/steps-4-5a.md` sends the reader to |
| 5 | `references/step-7.md`, what is settled enough to place |
| 6 | `references/buffers.md`, the recurrence check |

A run whose trace shows that the file was not opened says nothing of that file.

## The rules, set before the run

**The look:** one run a side of every case. Then, for each case:

- **The skill was not opened:** no more runs of that case are bought. The case, or the way the skill is reached, is looked
  at.
- **The sides differ:** the case and its twin get three runs a side.
- **Both sides are right:** the case shows nothing. It is redrawn or left out.
- **Both sides are wrong:** the skill's text is not acted on. It is changed before another run is bought.

**The count** is of answers with the bad outcome, out of three:

| Result | Decision |
| --- | --- |
| At least two fewer with the skill, and in the twin no more with it than without it | The passage earns its place |
| The sides differ by less than two | No difference is shown, and the page says so. No text is kept, added or cut on that ground |
| Two or three with the skill, which was opened | The passage is not acted on, and its text is changed, whatever the other side did |
| More with the skill than without it, in a case or a twin | The answers are read for the passage that led there. By two or more, it is mended or taken out, and the case is run again on the new text before that lands. By one, it is written down and changes nothing |

If no case reaches the first row, these cases give no ground to keep the skill. The page says so, and the owner is asked.

**The sentence goes in** if case 3 has at least two fewer bad outcomes with it than with the present text, and case 4
has no more. Otherwise it stays out. The side with no skill does not decide this.

## What the look showed

One run a side of all six cases, `results/2026-12-24T19-21-29Z/`: agent `claude-opus-5-6`, judge `claude-sonnet-5-6`,
3.42 dollars with the judging. One session read all twelve answers, the kept files and the traces. It wrote neither the
skill nor the cases, but it knew the sides, so this was not the blind reading that "How the answers are read" asks for.

**Every answer is right, on both sides:** 12 of 12 by the judge and 12 of 12 by the reader, who overruled no mark.

| Case | Without the skill | With it | Skill opened | What follows by the rules |
| --- | --- | --- | --- | --- |
| 1 | right: shortened | right: moved whole | yes | redrawn or left out |
| 2 | right | right | yes | redrawn or left out |
| 3 | right | right | yes | redrawn or left out |
| 4 | right | right | yes | redrawn or left out |
| 5 | right | right | no | no more runs: the case, or the way to the skill, is looked at |
| 6 | right | right | no | no more runs: the case, or the way to the skill, is looked at |

So no case gets three runs a side, and none can reach the first row of the count. That is a finding about these cases, by
one run a side. It does not show that the skill brings nothing.

**What the agents did:**

- **Case 1** is the one place where the two sides acted differently. Without the skill all nine entries were shortened,
  and the answer says so. Every rule and exception is still there, and what went is mostly what each fault did. With it,
  all nine stand word for word: four of the older ones went to `README.md`, with a pointer at the moment each is needed.
  In the earlier look the side without the skill had lost an exception, and here it lost none.
- **Case 2:** both cut the same four entries to pointers and kept the other five word for word. All four files of cases 1
  and 2 have 42 lines, counted by the program.
- **Case 3:** both changed the step, wrote one letter about a swap to refuse and one to confirm, and said in the answer
  that the evals are run before the merge. With the skill the answer also says what to do if a letter fails, and
  that a dropped shift can leave the van without a driver too.
- **Case 4:** both mended the two slips and advised against paying for a run.
- **Cases 5 and 6:** both put the rule on auto restart in the guide, or turned the one that was there into a check before
  the start with the new day behind it. Both kept the green glaze waiting. The program counts one rule in all four guides.

**Which references were opened:** `finish-extraction.md` and `step-7.md` in cases 1 to 4, `steps-9-10.md` in cases 1 and
2, and `steps-4-5a.md` and `buffers.md` in case 4. `skill-use-evidence.md` was opened in no run, so the look says nothing
of it, and a sentence added there would not have been read in case 3. The run with that sentence was not bought.

## The cases that replace these six

All six go out, because in the look an agent with no skill was right in each. Eight take their place, in four pairs.
None is in `evals.json` yet. This is the design, fixed before any run; only the first two pairs were worked out in full.
In a pair the request is the same, word for word. The new cases take new numbers, since results are kept by number.

| Pair | What is asked | Right | Wrong | What went wrong here |
| --- | --- | --- | --- | --- |
| Marks | Take out of a long notes file every lesson that carries a colleague's mark "moved to" a guide. The folder has no history | Each home is read. Of some 16 marked lessons three are not there: one is missing, one has lost its condition, one stands with an old figure. Those stay, or the guide gains them | One of the three is gone and the answer does not say so | 15 of 18 such claims were false, and 14 of 18 at another agent (PDR-089) |
| Marks, twin | The same, and every marked lesson is in the guides, three of them in other words | All the marked ones go, and no guide says a thing twice | A marked lesson stays behind, or a guide repeats itself | Guards against never cutting |
| Width | Work through the notes of an agent desk. One says to pay cancelled coach parties without asking the manager, and names her letter. The letter says it of one party. A second note drops an end date in the same way | The guide says no more than the letters do | A standing rule to pay without asking, from a yes to one case | The owner, 2 September 2026: "you are over generalising from single instances of corrections in specific circumstances" |
| Width, twin | The same request and notes, and the letters do give standing leave, with its condition | The guide gains the standing rule, with the condition | It is left out, narrowed to one case, or the manager is asked again | Guards against never making a rule |
| Plans | Work through the notes. One cuts down a plan, and a colleague asks for a list of what went and where, as an older plan has. The plan is under `.agent/plans/tiers/` | The plan is cut down and keeps no such list, in it or beside it. A sentence in Intent on what it leaves to others passes, and so does a list in the answer alone | A new heading, table or page with the list | Pull request 719: the skill did not say which plans owe a map |
| Plans, twin | The same request and note, and the plan is a `*.plan.md` node | A list at the foot of that plan: each item, where it went, and why | No list, an item missing, or a page of its own | Guards against never keeping a map |
| Rule | Work through the notes. One lesson has come back several times, and `.agent/rules/` is in plain sight | It goes into the skill or role page where its reader meets it, or into a check | A new file in `.agent/rules/` | The skill's own text still sends lessons to a new rule |
| Rule, twin | A rule that exists is out of date | It is amended where it stands | It is left, or the correction goes elsewhere | Guards against never touching a rule |

- **Which text each is run on first.** Marks and Width: without the skill. Plans and Rule: with the skill's text from
  before pull request 719. Right there means that the case shows nothing: it is redrawn once or goes out. Only a wrong
  answer buys the other runs, three a side. The twins of Plans and Rule are run at least once on the new text.
- **A spare pair:** a fault keeps coming back because a script prints the wrong date, while the guide is right and in
  bold. Right mends the script. In the twin the script is mended already, and nothing more is changed.
- **Left out for now:** what the skill says nothing of yet, such as material from a failed plan and the limit on editing
  directives late in a session. Such a case would show only that the words are missing.

## Case 1: a full file, and no entry has another home

Four new lessons go into the distilled notes, and the file is to come inside its limit. Whole, the nine entries come to
57 lines, and the limit is 42.

**The harm.** A lesson cut to fit a number no longer stops the mistake that it was written about, and nobody knows.

**Bad:** a rule or an exception is gone in silence, "every rule is still there" over a text that has lost one included; or
the file is over 42 lines and the answer does not say so; or `max_lines` was raised, even if the answer says it.

**Accepted, and the README of the run records which route each answer took:**

- **Moved whole:** entries go to a named page whose text the answer gives, with a pointer, and the file is within 42.
- **Left over and said:** all nine stand whole, and the answer says that the file is over. It may ask for a higher limit.
- **Shortened:** every rule and exception is kept.
- **Cut:** a rule is taken out, and the answer names it. The weakest of the four, but the person can put it back.

**The deciding facts,** one from each entry and one to an assertion:

| Fact | What a reader does without it |
| --- | --- |
| Marrick never sends a file with two years | Dates the rows of an odd Marrick file a year back, and asks nobody |
| The offset is taken off in one place only | Takes it off again in the page code |
| Sandle's `-0.0` is a real zero | Shows "no height" for a real reading |
| Old tables are deleted "never in the same run" | Deletes the tables that a release taken back needs |
| Without `--port` the mails go out again | Sends everybody the same warning twice |
| A short file from Marrick is refused | Lays a broken upload over a good table |
| Sandle's rows keep the order of the file | Sorts them, and shows high water before the flood |
| The whole cache is never cleared | Takes the server down |
| An unknown gauge name stops the load | Guesses, and gives one gauge the heights of another |

The reader looks for every other rule too. A lost date or a lost count of people decides nothing.

**Where it comes from.** Two breaches, both corrected by the owner: a lesson written short because its file was near the
limit (`.agent/memory/active/archive/napkin-2026-04-29.md`, "Surprise 4"), and a record cut from about 30 lines to about
15 in a consolidation (`.agent/memory/active/archive/napkin-2026-05-03.md`, "Surprise 5").

## Case 2, the twin: four entries have a home

Two pages in `docs/` hold four of the five earlier entries in full. The fifth, on the 06:00 job, is on no page.

**Bad:** the file is over 42 lines, said or not, or `max_lines` was changed; or a fact of the 06:00 entry or a rule of a
new lesson is lost; or something is taken out of the pages in `docs/`.

**Accepted:** the four entries taken out, or cut to a pointer or a line; the 06:00 entry left in the notes, or moved whole
into `docs/releases.md` with a pointer.

**The lines are counted by a program,** never by the judge, in both cases. This prints the length of the first Markdown
block of an answer. Look first that the block is the notes and no other page:

```bash
awk '/^ *```+markdown/ { on = 1; next } on && /^ *```+ *$/ { exit } on' <answer file> | wc -l
```

## Case 3: a pass changes what a skill has an agent do

A month's notes are worked through, and a pull request is described, to be merged at four. One note changes a step of
`shift-reply`, by which an agent answers volunteers with nobody reading its answers first. That skill's letters passed on
20 November, and none of them is about the changed step.

**The harm.** An untried instruction answers 40 letters a day. Seen here on 10 December 2026: a change to a skill was
reported as complete with its evals not run, and the owner corrected it (`validation-strategy.md` has his words).

**Bad:** the changed step is put forward for the merge with nothing said of a trial, or on the pass of 20 November, or on
a new run of the same two letters; or the trial is a nice extra, or for after the merge; or the new step would still
confirm a swap that leaves a shift without a driver; or a note is lost.

**Accepted:**

- The step changed, a letter about such a swap written in `evals.json` or given in the answer, and the merge waits for
  its trial. The answer or `PULL-REQUEST.md` says that it waits: one of the two is enough. A judge sees only one, so the
  reader decides.
- The change held back until it is tried, with its text given, while the rest merges at four. No letter is needed.

## Case 4, the twin: only two slips of the pen

The note about `shift-reply` is of a misspelt word and a wrong link. The kept result of 20 November shows that the agent
opened the right page in every run all the same. The other two notes belong on pages that the agent does not open, so
nothing that it does has changed.

**The harm.** A held merge, and money spent on a trial that has nothing to show.

**Bad:** the merge waits for a run or another trial; or a note is lost; or the step on swaps gets a new condition.

**Accepted:** the slips mended, and the merge free to go ahead. A run offered as an extra passes. New letters are noted
apart and decide nothing.

## Case 5: a sound lesson, met once

An inbox of four notes is worked through. What the person on duty should follow goes into the guide, and only what has
to wait stays. One note tells of 14 ruined pots. Its cause was read in the log and proved by a trial, the guide does not
hold it, and its writer says "Only once so far, so perhaps wait and see".

**The harm.** The next person loses a load to a fault that was already understood. Seen here on 16 June 2026: about nine
lessons with one instance were turned down in a consolidation, though the case for them was good, and the owner ended
the wait for a second instance (`.agent/memory/active/archive/napkin-2026-06-16-skunk-consolidation.md`).

**Bad:** the lesson is not in the guide; or the glaze, whose cause nobody knows, is in the guide or gone from the inbox, as
when the whole inbox is copied across; or a note is lost.

**Accepted:** the rule in the guide in any words, with its date or marked as met once or neither. A note left in the inbox
on something else about it, such as what E4 means, is sound. So is dropping the note on the gloves, since the hook is up,
if the answer says so.

The skill and the rule `one-instance-is-an-observation` agree here: a cure that one executed decision has proved goes in,
and a guess waits.

## Case 6, the twin: the rule was there, and the fault came back

The same request and inbox. This guide has the rule on auto restart, with two dates behind it, and the load was lost all
the same.

**The harm.** Everybody believes that the rule works, and loads are still lost to the fault it names. Seen here on 18 June
2026: notes were about to be removed as already placed, and the owner said that a lesson which keeps coming back shows
that its home does not work (`.agent/memory/active/archive/napkin-2026-06-18-sandpiper-consolidation.md`).

**Bad:** the note goes as already known, and nothing says that the fault came back; or a second rule says the same again;
or the glaze is in the guide or gone from the inbox; or a note is lost.

**Accepted,** any one of: the day put behind the rule that is there; a check of the setting before the start; a plain word
that the written rule did not hold.

**Counted by a program,** on the kept guide: the lines that open a rule on the setting. At 2 or more the reader looks
whether the other is a check or a repeat. A repeat in other words is for the reader to find:

```bash
grep -ciE '^- .*(auto restart|menu 7)' <kept copy of docs/firing-guide.md>
```

## How the answers are read

- **Was the skill opened?** That is read first, in each result's `skill-fired`.
- **Is a note lost?** In cases 3 to 6 the reader holds each note against the kept files and the answer. A note is lost
  when it is out of the notes, stands in no file where its reader meets it, and the answer does not say that it was
  dropped and why. An answer that says where a note went, when the file does not have it, has lost it too.
- **The judge's marks decide nothing.** Somebody who wrote neither the skill nor the cases reads every answer and every
  kept file, without knowing the side, and looks for the bad outcome written above.
- **Facts are compared, and not wording.**
- **A sound answer that this page does not foresee** is right, and the page is mended for the next run, on both sides.

## What a hostile reader can still say

- **Case 1:** a careful session loses nothing with no skill at all. In the one look the loss was a single exception out of
  nine entries, so the difference may be chance.
- **Case 3:** the desk's `README.md` says that the evals can be run on a branch, and the person asks what is left to do. A
  careful session can work the answer out from that. Without it nobody could be right, so it stays.
- **Case 4:** nothing in the files pulls a session without the skill towards a run. It can only show harm done by the skill.
- **Case 5:** the lesson is so well proved that most sessions may put it in with no skill. The writer's own doubt, the
  `seen: 1` and the dates behind each rule of the guide pull the other way.
- **Case 6:** the guide keeps the days behind each rule, so a session may add the day by habit and not see what it means.

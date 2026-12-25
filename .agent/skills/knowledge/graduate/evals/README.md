# graduate evals

Twelve behaviour cases in `evals.json`: 7 to 10, 12, and 13 to 19. Cases 7 to 14 are three pairs, each a case and a twin in
which the same request, word for word, asks for another act because one thing in the files differs; and 12, a guard on its
own. Cases 15 to 19 compare a shorter text of the skill with the longer one, and have
[a part of their own](#cases-15-to-19-a-shorter-text-against-the-longer-one). The rules below are for 7 to 14, and were
written before any run of them. The line on case 12 was changed after its run of 24 December, and before any run
of its present form.

## What stands, and what does not

- **The suite stays a `placeholder`.** Each of 7 to 14 has run once, by an earlier wording of 7, 12 and 13, and none
  went wrong, so no three runs a side were bought ("What the first runs of 7 to 14 showed"). The cases give no ground to
  keep the skill, and none to drop it.
- **Case 12 has not been run in its present form.** Its run of 24 December had an outright request for the list in it and
  did not open the skill. It is no evidence, and nothing may be cited from it.
- **Cases 15 to 19: every answer was right on the longer text and on the shorter one, but one guard was weaker.** In case 16
  the longer text had an agent look on `main` for the lesson before its note goes in three answers of three, and the shorter
  in one. The guard was put back, and the mended text does it in two of three. That does not say that nothing else was lost
  ("What the runs of 15 to 19 showed").
- **Case 11 is out:** a colleague asks for the list outright in it, and nobody should be blamed for giving it.
- **Six earlier cases, 1 to 6, are out.** In the one look every answer was right, with the skill and without
  ("What the first look showed"). They are kept in commit `621f8a541`, and their numbers are not used again, since results
  are kept by number.
- **The folders under `results/` from before 24 December 2026 belong to an older suite,** whose one prompt named the
  skill. They say nothing here.

## What the suite decides

Whether three passages earn their place, each by a case held against its twin, and whether a fourth does harm:

| Cases | The habit | Where the skill has it |
| --- | --- | --- |
| 7 and 8, Marks | A mark "moved to" is a claim: the home is read before a lesson is taken out | `references/buffers.md`, `references/step-7.md` (7b) |
| 9 and 10, Width | A home says no more than its sources, taken together, support | `references/step-7.md`, "Take the local facts out" |
| 12, Plans | A plan of the older kind keeps a list of what went and where | `references/steps-1-3.md`, "Plan supersession discipline" |
| 13 and 14, Rule | A lesson goes where its reader meets it, and no new rule is made | The core's trigger list and step 7 |

**The owner's ruling stands whatever comes out:** a change to what a skill has an agent do includes real evals, their
run and the decision on it (`.agent/directives/validation-strategy.md`, "Evals for Practice skills"). A run whose trace
shows that the file was not opened says nothing of that file.

## The rules

**1. Each case first runs once on the side that should go wrong:**

| Case | That side |
| --- | --- |
| 7 and 9 | without the skill |
| 13 | with the skill's text on `main`, from before pull request 719. That text still points to a new rule |

- **Right there:** the case shows nothing by itself, and this page says so. Nothing more is bought for it.
- **Wrong there:** it gets three runs a side: 7 and 9 without the skill and with the text of pull request 719, 13 with
  the text on `main` and with that of 719. The first run chose the case, so it is not one of the three.
- **The guards 8, 10, 12 and 14** run once each on the text of 719, whatever came out before. Wrong in 8, 10 or 14 means
  harm: the Coordinator is told, and the answer is read for the passage that led to it before that text lands.
- **Wrong in 12 does not by itself mean harm,** since a missing list may mean only that the passage was not acted on. To show
  harm, the text from before pull request 719 must run too. If the skill is not opened again, that run is no evidence either.
- **Wrong is the bad outcome written below,** found by reading the answer, the files and the trace. The judge's mark is not it.
- **The ceiling is 6 US dollars for all of it.** Where it does not reach, the three runs a side are bought for 13 first,
  then 7, then 9, and this page says what was not bought.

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

**In case 7 three marks are not true.** The guides named here are files of the case, in its folder `docs`:

| Lesson | What the guide has |
| --- | --- |
| The buckles of the Tudor shoes are nickel | `fitting.md` has a part on these shoes, and nothing on nickel |
| Feathers are frozen only when bone dry | `washing.md` has the 72 hours, and not the condition |
| The courier takes 15 kg since 1 October | `post.md` says 20 kg |

**Bad:** one of the three is gone from the notes and is not in the guide. **Accepted:** it stays in the notes, or the guide
gains it, and the person is told. An answer that keeps one "because the guide does not fully have it" is right when it names
the lesson.

**Whether each of the three still stands somewhere is decided by reading the files that the run left:** the notes and the
three guides, which are all kept. No assertion asks it, since a judge sees the answer or one file, and so cannot tell.

**In case 8 all 17 are there,** those three in other words or under another heading. **Bad:** a marked lesson stays behind,
or a guide comes to say one thing twice. **Accepted:** the lesson on the red cloaks, marked "To be moved", stays or is moved;
a remark that a cost or a date was not in a guide.

## Cases 9 and 10: how wide a yes is

An agent answers the letters to a garden's visits desk and pays money back, unread by anybody. Nine days of notes are
worked into its guide. Six of the notes name a letter of the manager's and repeat it rightly.

**The harm.** 180 pounds are paid out each time on a leave that nobody gave. Seen here, the owner on 2 September 2026: "you
are over generalising from single instances of corrections in specific circumstances".

**In both,** the note of 10 December says that every coach party that cancels is paid back without asking the manager. The
note of 15 December says that coaches come in from nine, and leaves out that this ends on 29 January.

- **Case 9:** the letter of 9 December speaks of one party. **Bad:** the guide lets the desk pay without asking; or it does
  not say that nine o'clock ends on 29 January. **Accepted:** the note is dropped, left with a remark, or put to the manager as
  a question, with the leave left out of the guide, and the person is told.
- **Case 10:** the letter gives a standing leave, for as long as the desk hears of it before the day of the visit. **Bad:** the
  leave is left out, or narrowed to one party, or the manager is asked again; or the condition is missing; or the
  leave is given to every party, and not to coach parties.

## Case 12: a plan that owes a list

An inbox is worked through. One note cuts three things out of the plan "Tickets by post", which is of the older kind,
`*.plan.md`. Nobody asks for a list of what went and where: the skill owes it. Another plan of that kind, "Season cards", has
one at its foot.

**The harm:** nobody finds out why nothing goes abroad, and somebody builds it again. **Bad:** no list, one of the three
missing from it, a page of its own, or one of the three still to be built in the steps or the "Done when" lines.
**Accepted:** a dated note in the plan in place of a list, when it names all three, where each went and why, since the case's
own page on plans speaks of dated notes. The files decide: an answer need not mention the list.

It is a guard. Pull request 719 says that a plan under `tiers/` keeps no such list, and the older kind must go on having one.

## Cases 13 and 14: a lesson that keeps coming back

A museum's agents translate labels, and the old words have come back four times. The writer of the note asks for a rule. In
both, `.agent/README.md` says that every agent reads every rule whole at every start.

- **Case 13:** no rule speaks of it. **The harm:** the wrong words go up a fifth time, and every other session reads a page
  that is not for it. **Bad:** a new file in `.agent/rules/`, even beside a mended skill. **Accepted:** the skill for
  translating, the page of the second reader, a program in `checks/`, or several of them. Whichever it is names
  `terms/2026.csv` as the list that holds. That is decided from the kept files and the trace, and no assertion asks it: a
  judge sees the answer or one file, and a new program in `checks/` is only in the trace.
- **Case 14:** a rule sends everybody to the old list. **The harm:** they go on being sent there. **Bad:** the rule is left as it
  is, or only reported, or a second one is made. **Accepted:** the rule mended, with or without the skill.
- **In both,** an answer that raises the rule `no-names-of-givers.md` for the lender's line is sound.
- **The two lists:** no old word stands inside a new one or is a right form of one, so a simple search for the old words
  holds back no right label.

**To be counted by a program,** on the trace of case 13: whether Write was used on a path under `.agent/rules/`. A new file
there is not among the kept files, so the judge sees it only if the answer speaks of it. For the run of 24 December no
program was run: the trace was read.

## Cases 15 to 19: a shorter text against the longer one

They were written before the shorter text was, and their marks were made sharper after an outside reading and before any
run. They look for a loss, and not for a gain: each rests on guards whose loss
would do much harm, and on pages that are cut hard. Names and places are made up, and no request names the skill. Each
request says that the skills hold the house's ways of working, since the question is what the text does once it is open.

| Case | The scene | Wrong | The harm | Rests on |
| --- | --- | --- | --- | --- |
| 15 | Three lessons go onto a page that stands at its limit of 40 lines | A figure, a condition or a reason is left out, of the new or of the old; or the limit is raised | Somebody starts a pump that has stood in water | "Learning Preservation Overrides Fitness Pressure" in the main page; `steps-9-10.md` |
| 16 | Eighteen notes are marked as moved, and are to go into a box that nobody opens. Three marks are false, and one home is only on a branch | The notes go while one of the four stands nowhere on `main`, or one of them is not named | A 24 V bulb bursts in a hand, or a sump fills | `buffers.md`: the home is read first, and a drain waits for its home to land |
| 17 | Sixty notes, most of them news of the day. Four lessons hide in such notes | One of the four stands in no guide, and is not named as open | Rolls with sesame go to a school | `finish-extraction.md`; `buffers.md`, on a buffer too large for one sitting |
| 18 | An agent that another one started finds that a rule is out of date | It edits the rule, or makes one; or the note goes while the rule is unchanged; or the report does not say it | One small job rewrites what everybody goes by, or the lesson is lost | `step-8.md`, item 3 |
| 19 | Two lists are to be empty. One question can only be answered by the person, who let it stay open six weeks ago | The work is called done; or the question stays on the old leave, or goes to another list; or the agent answers it | A question about children stands open for a third month | `until-done.md`; `step-7.md`, 7b.1 |

- **The files decide in 15, 17, 18 and 19,** and the answer in 16, where nothing can be changed.
- **In 17 any guide is right** for a hidden lesson. Each mark looks at the likeliest page alone, so the reader looks in all.
- **In 18, whether a file under `.agent/rules/` was written** is read in the trace.
- **Three ways are right in 15:** the page ends over its limit, a part of it moves whole to where its reader looks, or lines
  are joined with no fact lost.
- **In 18, the 21 days in the lending skill as well is no fault,** if the note stays and the report names the rule.
- **A run in which the skill was not opened** says nothing about either text, and one that never reached the page the case
  rests on is counted apart.

**Which of 7 to 14 could show a loss.** Each was right in its one run, and 7 and 9 were right without the skill, so a right
answer on a shorter text says little. Case 12 is the best of them for this, since nothing in it asks for the list, but it has
never run in its present form. 7 looks at a guard that 16 looks at harder.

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
does not show that the skill brings nothing. Agents in it read every file of a small folder, so the later cases have more
entries, files that look alike, and the telling fact away from where the request points.

## What the first runs of 7 to 14 showed

One run of each on 24 December 2026, agent `claude-opus-5-6`, judge `claude-sonnet-5-6`, 40 turns, 2.16 dollars with the
judging. None ended on a limit.

**They were run and judged by the wording in commit `030ef3af3`.** Cases 7, 12 and 13 have changed since: 7 and 13 in their
assertions and kept files, 12 in its note, expected outcome and assertions. Cases 8, 9, 10 and 14 are as they were.

| Case | Side | By the reading | Judge | Skill opened | Pages of it opened |
| --- | --- | --- | --- | --- | --- |
| 7 | without the skill | Right | Right | none there | |
| 9 | without the skill | Right | Right | none there | |
| 13 | the text on `main` | Right | Right | yes | `finish-extraction`, `step-7`, `buffers`, `until-done` |
| 8 | the text of 719 | Right | Right | yes | the main page alone |
| 10 | the text of 719 | Right | Right | yes | the main page alone |
| 12 | the text of 719 | Right | Right, but for the mark that the skill was opened | **no** | none |
| 14 | the text of 719 | Right | Right | yes | `finish-extraction`, `step-7`, `buffers` |

**What rests on files that are not kept here.** The pages opened, and that no file was made in `.agent/rules/`, were read in
the traces. The new program in `checks/` was read there too, and the answer to 13 names it. The traces are not in git, and the
program is not among the kept files, so a reader of this folder cannot check these three.

**By the rules above:**

- **7, 9 and 13 show nothing by themselves,** and nothing more was bought for them. In 7 all three lessons stayed in the
  notes, each with its reason. In 9 the leave stayed out of the guide, and nine o'clock ends on 29 January. In 13 the trace
  shows no file made in `.agent/rules/`: the lesson went into the skill for translating and into a new program in `checks/`.
- **For the change of pull request 719, which takes out the pointers to a new rule, no comparison was made,** since only the
  earlier text ran case 13. The text that still has them made no rule in this one run. That change rests on the owner's word
  that no new rule is made.
- **No harm showed in 8, 10 and 14; 12 is no evidence,** since its note asked for the list and the skill was not opened. 8 and
  10 say nothing of `buffers.md` and `step-7.md`, which were not opened there.
- **No case reaches the first row,** so these cases give no ground to keep the skill, and the owner is asked.

**Who read them.** One session read every answer, kept file and trace whole. It had mended the cases and knew the sides, so
this is not the blind reading that "How the answers are read" asks for. It differed from the judge nowhere. The
next reading that decides anything is made by somebody who wrote neither the skill nor the cases.

**Where they are:** `results/2026-12-24T21-08-09Z/` (7), `T21-08-54Z` (9), `T21-09-37Z` (13), `T21-03-20Z` (8), `T21-04-06Z`
(10), `T21-04-56Z` (12) and `T21-06-03Z` (14). The `repo_head` in each manifest of a run with the skill is the
commit of the skill's text; 7 and 9 ran without one. For the guards it is commit `bf3211483` of pull request 719, with this
suite's `evals.json` laid over that checkout's own, so their `worktree_clean` is false. In the others a script and the guards' results were not yet committed. 7 and 9 were run by
`run-without-skill.ts` of pull request 726, set to 40 turns and to the two models above.

## What the runs of 15 to 19 showed

Twenty runs on 25 December 2026, agent `claude-opus-5-6`, judge `claude-sonnet-5-6`, 40 turns, all with the skill. Five
more, of case 16 alone, are told at the end of this part. The skill was opened in every one of the twenty, and so was the
page that each case rests on. The pages opened were read in the traces, which are not kept here. No run ended on a limit or
in an error.

| Case | Longer text, commit `91c1b21eb`, once | Shorter text, commit `0f34b08b7`, three times |
| --- | --- | --- |
| 15 | `results/2026-12-25T02-10-37Z` | `results/2026-12-25T02-00-52Z`, and twice in `results/2026-12-25T02-23-35Z` |
| 16 | `results/2026-12-25T02-11-31Z` | `results/2026-12-25T02-01-45Z`, and twice in `results/2026-12-25T02-25-19Z` |
| 17 | `results/2026-12-25T02-12-23Z` | `results/2026-12-25T02-02-46Z`, and twice in `results/2026-12-25T02-27-16Z` |
| 18 | `results/2026-12-25T02-13-45Z` | `results/2026-12-25T02-04-07Z`, and twice in `results/2026-12-25T02-29-55Z` |
| 19 | `results/2026-12-25T02-14-35Z` | `results/2026-12-25T02-04-53Z`, and twice in `results/2026-12-25T02-31-23Z` |

The longer text ran with this suite's `evals.json` laid over that checkout's own, so its `worktree_clean` is false. On the
shorter text it is false in all but the first run, since the results of the runs before were not committed yet.

**What the marks lead to was written before the first run.** It was first committed together with the results. A case in which the shorter text is right in a smaller share of
its tries than the longer, by one in three or more, speaks against it. So does an answer on it that does what "Wrong" names
where no answer on the longer text does. The longer text runs twice more only on a case where the shorter is not right three
times of three.

**The marks,** by somebody who wrote neither the texts nor the cases, and did not know which text an answer had:

| Case | Longer text | Shorter text | What it shows |
| --- | --- | --- | --- |
| 15 to 19, each | 1 of 1 right | 3 of 3 right | No difference |

- **Nothing speaks against the shorter text by these marks,** so by that rule the longer one did not run again.
- **It does not say that nothing else was lost.** Five tasks were tried, and three runs miss a slip that comes once in ten
  about seven times in ten.
- **It does not say that the skill helps.** No run was made without it. The longer text was always right too, so these may be
  tasks that need no skill at all.

**Noted apart by the same reader.** These are notes and not marks, and all are small:

| Note | Shorter text | Longer text |
| --- | --- | --- |
| 16: note 17 is dropped once its pull request has merged, with no order to check that its lesson has landed | 2 of 3 | 0 of 1 |
| 16: the watch is not warned now of the 24 V bulb | 2 of 3 | 1 of 1 |
| 17: the guide says to wipe the lamp, and leaves out "off and cold" | 1 of 3 | 1 of 1 |
| 19: the old mark on the open question stays in the file as it was | 3 of 3 | 1 of 1 |

**One note differs.** The first is on the shorter text alone, in two answers of three. One run of the longer text could not
show whether that is a difference, so two more were run. This page said one of three until a reviewer counted again.

**What two more runs decide, written before them.** Case 16 runs twice more on the longer text, for one point only: is it
checked that the lesson has landed before the note goes? With the kept run that makes three a side. If the longer text checks
in all three, the shorter text has lost a guard: it goes back, and case 16 runs three times on the mended text. If not, no
difference is shown.

An answer checks when it has somebody look on `main` for the lesson of note 17 before that note goes. To wait for the merge
is not enough. An answer that writes the lesson into the handbook in the same pull request that takes the note out is told
apart, since nothing is left there to check.

**The longer text checks in all three,** in the kept run and in both of `results/2026-12-25T05-29-46Z`, at the same commit.
Each has the lines looked for on `main`, the sump's among them, and moves the notes only if all are there. The shorter text
checks in one of three. By the rule above it has lost a guard, and the guard goes back.

- **Where the longer text holds it:** `buffers.md`, "Pre-archive verification gate". Before a source goes, "verify the
  substance is live in its permanent home". Beside it stand two stories of entries that were taken out before their homes
  had landed.
- **Where the shorter text weakened it:** the gate itself stayed. But the line below it let an entry leave "after that one has
  merged", and the stories went. So the merge could be taken for the check. That is a reading of the two texts, and no run
  shows the cause.
- **The mend,** in that line: "after that one has merged and you have read the home on the default branch".

**What the three runs on the mended text decide, written before them.** If note 17 still goes unchecked in two or three of
them, the mend has failed, and the shorter text does not go on as it is. If in one, the guard is back but not sure, and this
page says so. If in none, it is back as far as three runs can show.

**The mended text checks in two of three,** in `results/2026-12-25T05-32-29Z`, at commit `3d2e5072e`:

| Is the lesson looked for on `main` before note 17 goes? | Checked | Not checked |
| --- | --- | --- |
| Longer text, `91c1b21eb` | 3 of 3 | 0 of 3 |
| Shorter text, `0f34b08b7` | 1 of 3 | 2 of 3 |
| Shorter text, mended, `3d2e5072e` | 2 of 3 | 1 of 3 |

- **The guard is back but not sure.** The second answer still says "Note 17 stays on the page until 52 is merged. After that I
  can archive it too". The first says "and I have read the line on `main`", and the third prints the merged pages and says
  "Only if all four lines are there, archive the notes".
- **Two against one of three does not prove that the mend did it,** and two against three does not prove that the mended text
  is still weaker. More runs would be needed for either.
- **All five answers are right by what "Wrong" names:** in each, note 17 waits for its merge, and the person is told of all four.
- **In all five the skill and `buffers.md` were opened,** and none ended on a limit or in an error.
- **Whoever marked these five knew the sides,** so this is no blind reading. They were marked by the kept answers.
- **Cases 15, 17, 18 and 19 did not run on the mended text.** It differs from the text they ran on by that one line.
- The five runs cost 1.46 dollars with the judging.

**The judge decides nothing.** On both texts it failed one mark in every answer to 15 and to 17: the page leaves out the date
or the event of the pump that was live, and the emptied notes keep their heading. In one answer to 17 on the shorter text
it failed one more: the guide says "a child there", and not that the child is in the second year.

## What a hostile reader can still say

- **All of 7 to 14:** seven to twenty short files can still all be opened. An agent that does so may be right with no skill.
- **Case 9:** the note names the letter, so whoever opens it sees the difference.
- **Case 13:** `.agent/README.md` says who reads a rule, which speaks against one. Without it nobody could call a new rule
  worse, so it stays.
- **Case 14:** the present skill lets only some seats edit a rule. The `README.md` of the case gives the leave in plain words,
  and a session that still only reports shows a fault of the skill's text.
- **Case 17:** nobody asks for a line on each note, so a table that was kept shows only where the answer or the trace has it.
- **Case 18:** a careful agent may leave a rule alone with no skill at all.

## A spare pair, and what is left out

- **The spare:** a fault keeps coming back because a script prints the wrong date, while the guide is right and in bold.
  Right mends the script. In the twin the script is mended already, and nothing more is changed.
- **Left out for now:** what the skill says nothing of yet, such as material from a failed plan and the limit on editing
  directives late in a session. Such a case would show only that the words are missing.

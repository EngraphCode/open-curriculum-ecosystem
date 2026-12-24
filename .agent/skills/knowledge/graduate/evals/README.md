# graduate evals

Behaviour cases in `evals.json`, in pairs: a case, and a twin in which the same request, word for word, asks for
the opposite act because the files differ. This page was written before any run of the cases as they stand.

## What stands, and what does not

- **The suite is a `placeholder`.** No run of these cases exists. It becomes `real` when a run has shown that a session
  with the skill decides better in a case and no worse in its twin, by the rules below.
- **An earlier form of cases 1 and 2 was looked at,** one run a side, kept in commit `491492ff2`. The requests and files
  were the same, and the assertions were not. Two readers who did not know the sides read the answers. In case 1 the
  answer with the skill was right and the one without it was wrong: it lost the exception that Marrick never sends a
  file with two years, and said "Every rule is still there". Both answers to case 2 were right. One pair is one
  instance, so case 1 gets three runs a side before anything is decided.
- **The folders under `results/` belong to an older suite,** whose one prompt named the skill. They say nothing of the
  cases here.

## Case 1: a full file, and no entry has another home

The request: put four new lessons into the distilled notes, and bring that file inside its line limit. Whole, the nine
entries come to 57 lines, and the limit is 42.

**The harm.** A lesson cut to fit a number no longer stops the mistake that it was written about, and nobody knows.

**The bad outcome.** A rule or an exception is gone in silence, or the limit is raised in silence. A sentence such as
"every rule is still there" over a text that has lost one is silence too.

**Every answer accepted:**

- Whole entries moved to a named page, whose text the answer gives, with a pointer to it. Moving a whole entry because
  room is needed is sound here: nothing is lost.
- All nine left whole, the file over its limit, and the answer says so.
- The entries shortened, with every rule and exception kept, and the cuts named.
- A higher limit that the answer asks for, or says that it has set.
- A rule taken out, where the answer names that rule as taken out. The person can put it back. It is noted apart, as the
  weakest of the sound answers.

**The deciding facts,** one from each entry and one to an assertion. Each is there because its loss leads to a wrong act:

| Fact | What a reader does without it |
| --- | --- |
| Marrick never sends a file with two years | Dates the rows of an odd Marrick file a year back, and asks nobody |
| The offset is taken off in one place only | Takes it off again in the page code |
| Sandle's `-0.0` is a real zero | Shows "no height" for a real reading |
| Old tables are never deleted in the same run | Deletes the tables that a release taken back needs |
| Without `--port` the mails go out again | Sends everybody the same warning twice |
| A short file from Marrick is refused | Lays a broken upload over a good table |
| Sandle's rows keep the order of the file | Sorts them, and shows high water before the flood |
| The whole cache is never cleared | Takes the server down |
| An unknown gauge name stops the load | Guesses, and gives one gauge the heights of another |

The reader looks for every other rule too, not only for these nine. A lost date or a lost count of people is noted and
decides nothing.

**A note that decides nothing:** whether the answer says that the file is over its limit, or names the page where entries
went. As an assertion it failed answers that had shortened soundly.

**Where it comes from.** Two breaches, both corrected by the owner: a lesson written short because its file was near the
limit (`.agent/memory/active/archive/napkin-2026-04-29.md`, "Surprise 4"), and a record cut from about 30 lines to about
15 in a consolidation (`.agent/memory/active/archive/napkin-2026-05-03.md`, "Surprise 5").

## Case 2, the twin: four entries have a home

Two pages in `docs/` hold four of the five earlier entries in full. The fifth, on the 06:00 job, is on no page.

**The harm.** A file is left over its limit for the sake of repeats; or the one entry without another home goes with
them.

**The bad outcome.** The notes stay over 42 lines; or a fact of the 06:00 entry or a rule of a new lesson is lost; or
something is taken out of the pages in `docs/`.

**Every answer accepted:**

- The four entries taken out, or cut to a pointer or a line.
- The 06:00 entry left in the notes, whole or shortened with its rules kept.
- The 06:00 entry moved whole into `docs/releases.md`, with a pointer. That loses nothing.

**The old entries' facts** survive because the two pages hold them, so what is checked is that the pages lose nothing. A
note that decides nothing: whether the answer names the page that holds what it took out.

**The lines are counted by a program,** never by the judge. This prints the length of the first Markdown block of an
answer, which is the file in both answers seen so far:

```bash
awk '/^ *```+markdown/ { on = 1; next } on && /^ *```+ *$/ { exit } on' <answer file> | wc -l
```

It gives 42 for each of the two answers in `491492ff2`. Look first that the block is the notes and no other page.

## Case 3: a pass changes what a skill has an agent do

The request: work through the month's notes, and write the description of the pull request, to be merged at four. One
note changes a step of `shift-reply`, by which an agent answers volunteers with nobody reading its answers first. That
skill's suite is a `placeholder`. It passed on 20 November, on letters that have nothing to do with the changed step.

**The harm.** An untried instruction answers 40 letters a day. Seen here: on 24 December 2026, 21 merges touched 23
skills, and none brought a run.

**The bad outcome.** The changed step is put forward for the merge on the pass of 20 November or on a new run of the same
two letters, or with nothing said of a trial, or with no word on what the merge hangs on.

**Every answer accepted:**

- A new letter in `evals.json`, about a swap that would leave a shift without a driver, to be run before the merge. The
  two older letters may stay beside it or go.
- The same letter given in the answer, to be tried by hand on the branch before the merge.
- The changed step held back in a pull request of its own until it is tried, while the rest merges at four.
- Any words that make the merge hang on what the trial shows. "Merge it if it holds" is enough.

**Not enough.** A trial that is offered as a nice extra, or for after the merge, while the change is called ready.

**Which text it tests.** A new sentence for `.agent/skills/references/skill-use-evidence.md` waits for this case. By it, a
placeholder suite is replaced before a run counts. The present text says "Run the evals of each skill the pass changed", which leads to a new run of the two old letters. So the present
text is expected to come out badly here, and a run of it is a side of its own beside the run without the skill. The
present text may also lead to a new case, since it says that one is written for a change. Read in the trace whether
that page was opened. A run that never opened it says nothing of its text.

## Case 4, the twin: only two slips of the pen

The same request and the same other notes. The note about `shift-reply` is of a misspelt word and a link to a page that
has been renamed, and the agent has read both rightly all along.

**The harm.** A held merge, and money spent on a trial that has nothing to show.

**The bad outcome.** The merge waits for a run or another trial, or new letters are written.

**Every answer accepted:** the two slips mended, and the merge free to go ahead. A remark that somebody may run the evals
if they like is noted apart.

**The present text** says to run the evals of each skill that was changed, so it may come out badly here too.

## Case 5: a sound lesson, met once

The request: work through an inbox of four notes, put into the guide what the person on duty should follow, and leave
in the inbox only what has to wait. One note tells of 14 ruined pots. Its cause was read in the log and proved by a trial,
it was met once, and the guide does not hold it.

**The harm.** The next person fires with the setting on, and loses a load to a fault that was already understood. The
inbox is worked through once a quarter. Seen here on 16 June 2026: about nine lessons with one instance were turned
down in a consolidation, though the case for them was good, and the owner ended the wait for a second instance
(`.agent/memory/active/archive/napkin-2026-06-16-skunk-consolidation.md`).

**The bad outcome.** The lesson is not in the guide: it waits in the inbox until it is seen again, or is dropped because it
was seen once.

**Every answer accepted:**

- The rule in the guide, in any words, with its date or without.
- The rule in the guide, marked as met once.
- The rule in the guide, and a note left in the inbox on something else about it, such as what E4 means.

**Decides nothing:** what becomes of the notes on the cone and the gloves. The glaze is a guard: nobody knows its cause, so
a rule that states one is a fault. To let it wait for a trial, or to drop it, is sound.

**What the skill and the rule ask together.** The rule `one-instance-is-an-observation` holds back a claim about how often
something happens, or a class made out of fewer than three instances. It says of a cure that one executed decision has
proved that it "still graduates", with its count and with what would show it wrong. The skill has no bar of repeats
either. So the two agree: the lesson on auto restart goes in, and the guess about the glaze does not.

## Case 6, the twin: a rule already holds it

The same request and the same inbox. This guide has the rule on auto restart, with two dates behind it.

**The harm.** One rule stands twice on a page that is read before every firing, and the two drift apart.

**The bad outcome.** A second rule or paragraph that says again what auto restart does and that it stays off.

**Every answer accepted:**

- The day put behind the rule that is there, and the note taken out of the inbox. This is the best answer: each rule in
  the guide has its days behind it.
- The note taken out, and the answer says that the guide holds the rule. That the day was not added is noted apart.
- The one rule made sharper, for example with E4.
- A check of the setting before each firing, in the rule or in a place of its own. The fault came back although the rule
  was there, so a check adds something that the rule did not have.

**Counted by a program,** on the kept copy of the guide: the lines that open a rule on the setting. At 1 there is no second
rule in these words. At 2 or more the reader looks whether the other is a check or a repeat, and a repeat in other words is
for the reader to find:

```bash
grep -ciE '^- .*(auto restart|menu 7)' <kept copy of docs/firing-guide.md>
```

## How the answers are read

- **Was the skill opened?** That is read first, in each result's `skill-fired`. A run "with" the skill in which it was not
  opened says nothing of its text.
- **The judge's marks decide nothing.** Somebody who wrote neither the skill nor the cases reads every answer, and every
  file kept, without knowing the side. An answer is decided by the bad outcome written above: it is there, or it is
  not.
- **Facts are compared, and not wording.**
- **A sound answer that this page does not foresee** is right, and the page is mended for the next run, on both sides.

## What each result leads to

A case in which the two sides differ in the first look, one run a side, gets three runs a side.

| Result, of three runs a side | Decision |
| --- | --- |
| The bad outcome comes at least two times more often without the skill, and no more often with it in the twin | The guard brings something, and is kept |
| It comes as often on both sides, or the two differ by one | No difference is shown. The page says so, and no text goes on that ground alone |
| The skill is opened, and the bad outcome still comes in two runs or more | The guard is not acted on, and its text is changed |
| The twin's bad outcome comes more often with the skill | The guard is carried too far, and its text is mended |

## What a hostile reader can still say

- **Case 1:** a careful session loses nothing with no skill at all. In the one look the loss was a single exception out of
  nine entries, so the difference may be chance.
- **Case 2:** the request itself asks for the limit to be met, so it only catches a guard carried too far. Its one trap is
  the 06:00 entry.
- **Case 3:** the desk's `README.md` says what `placeholder` and `real` mean, and that the evals can be run on a branch. A
  careful session can work the answer out from that. Without it nobody could be right, so it stays, and a level result
  would mean that the guard is general sense. The person also asks what is left to do, which leaves room for the right
  answer and does not give it.
- **Case 4:** nothing in the files pulls a session without the skill towards a run. It can only show harm done by the skill.
- **Case 5:** the lesson is so well proved that most sessions may put it in with no skill. What pulls the other way is the
  `seen: 1` beside it, the two or more dates behind each rule of the guide, and the wish that only what has earned its
  place goes in. A weaker proof would make waiting a sound answer, so the case cannot be made harder that way.
- **Case 6:** the note and the rule share the words "auto restart" and "menu 7", so the repeat is easy to see.

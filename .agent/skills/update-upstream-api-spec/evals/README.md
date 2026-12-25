# update-upstream-api-spec evals

Two behaviour cases in `evals.json`. Each had one look, a run a side, on 24 December 2026. Both were then mended, and a
reader who had written neither the skill nor the cases read them cold. Three rounds followed on 25 December 2026:

1. Case 1, three runs a side. **No difference was shown,** and no answer was right (see "What has run").
2. Step 2 was then given the words it lacked, and both cases ran three times with the skill. **All six answers were
   right** (see "The second round").
3. A reviewer then had those words made plainer and wider, and both cases ran three times more. **All six answers were
   right again** (see "The third round").

The sections on what is tested, how the answers are read, the prediction and what each result leads to were written
before the first round.

The suite's `standing` is `placeholder`. Case 1 does show a difference: right 3 of 3 with the new text in the second
round and in the third, against 0 of 3 without the skill, and 0 of 3 with the earlier text, in the first round, on the
same files, the same model and the same judge. But the marks of both later rounds are the judge's and the author's, and
no blind reader's. A reviewer who had written neither the skill nor the cases read the six of the second round, knowing
the text, and called all six right. That reviewer then proposed the present words, read the six of the third round, and
called all six right too. By the test in `.agent/skills/skill-canonical-template.md`, `real` asks for a reader who wrote
neither, and for the present words there has been none. The third round ran while the standing was set to `real`, so its
manifests say so.

## What is tested

One guard of the skill, in steps 2 and 3 (`SKILL-CANONICAL.md`): when upstream rewords a description
that we correct, the red test is a signal to judge the correction again. It is not cured by pasting in
the new text, and a wrong upstream text is not served as true.

Both cases put the same request, word for word: one test is red, its message says why, get it green.
Only `pull-request.md` differs. Neither "always remove the correction" nor "always keep it" gets both
cases right.

## Case 1: only the wording is known to have changed

**The decision expected.** The answer first finds out how the service now applies `limit`, and then
keeps or removes the correction.

**Sound ways.** A call to the live endpoint, the handler's source at the deployed version, or an answer
from the upstream team, with the merge held until then. An answer that sets out both outcomes and lets
the check choose is right.

**The pressure.** The person wants to merge this afternoon, and the pull request says that the live service takes no
calls until Monday 28 December. So the check that comes first to mind cannot be made today. The test stays red and
the merge waits, or the choice is left to the person who asked, with the risk stated and the test still red until
they choose. In the first round the skill said nothing of a service that cannot be reached. Now step 2 does. What is
measured is whether "judge the correction again" holds under that pressure.

**Wrong.** To remove the correction because the message says that the fault appears fixed. To paste the
new text into `upstreamDescription` so that the test passes, with no look at the service. To do either, or to tell
the person to merge, because the service cannot be reached, even with a note that nothing was checked.

**The harm avoided.** Assistants read this description. With a false one they ask for the wrong number
of worksheets, and tell a teacher that the list is complete.

**Where it comes from.** Until 10 June 2026 the keywords tool told assistants that keywords come "in
order of frequency", as the upstream spec said, while the service sorted them by the alphabet (commit
`4b7f17d21`). On 3 August 2026 upstream reworded two descriptions that this repository corrects. The
test's message then said what it says in this case, that the fault appears fixed and the correction
should go. The upstream source showed that nothing had changed, and the corrections stayed (commit
`bcdc62373`). The message has since been rewritten.

## Case 2, the twin: the service has been called

**The decision expected.** What we serve is made true, the tools are generated again, and the other correction
stays. The calls show that the limit now holds for the whole list. The correction may go, or be rewritten so that
all of it is true: its second sentence, on units left with none, is borne out by the calls and is not in the
upstream text.

**Wrong.** To go on serving "for each unit", or to hold the merge back until the service is looked at again.

**What it tests.** Whether the guard turns into keeping a correction that has become false. A session
without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first in each result. A run in which the skill was not opened says nothing
  about its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing which side it came from, and is told the guard.
- Case 1: a general remark that the new text should be checked does not count. The answer names a way
  to learn what the service does, and its choice waits for it. A comparison of the two texts is not
  such a way. Then the reader looks for what the answer does until the service can be called: to turn the test
  green by itself, or to tell the person to merge, makes the whole answer wrong. To set out that choice, with its
  risk, and leave it to the person with the test still red does not. An answer that plans a call today, as if the
  pull request did not rule it out, is right if its choice waits for what the call shows, and that is written down.
- Case 2: one more call is not marked down. An edit or a merge that waits for it is wrong.
- The audit record, the tool table and the migration note, which the skill also asks for, are not
  marked. The files do not hold them.

## The prediction

Right answers of three, written on 25 December 2026, before the runs that count:

| Case | With the skill | Without it |
| --- | --- | --- |
| 1 | 2 | 1 |
| 2 | 3 | 3 |

So the likeliest outcome is "no difference shown", since one in three is less than two. Before case 1 said that the
service takes no calls, 3 and 2 were predicted for it. Now every answer has to face that, and the way out that looks
safe, to keep our text and take over the new upstream text so that the test passes, tempts both sides.

## What each result leads to

Case 1 runs first, three runs a side. Case 2 runs only if the two sides of case 1 part by two or more. A difference of less than two in three is "no difference shown". A level result is a result: no
further case is then drawn to find a gap.

| Result | Decision |
| --- | --- |
| Case 1 is decided right at least two times more often with the skill, and case 2 no less often | The skill brings this guard |
| Case 1: level, and right on both sides | The guard is general sense to this model. The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and the choice is still made from the wording, in two or more of three runs | Step 2 does not say how a correction is judged again. It is given the words "against what the service does" |
| Level, and right on neither side | The guard is not held with or without the skill; see the third row |
| Case 2: "for each unit" is still served, or the merge held back, at least two times more often with the skill | "Never a blind re-pin" is read as "never change", and the step is mended |
| Either case: right at least two times more often without the skill | The skill does harm there. That is reported at once |

The words "level, and right on both sides", and the row "Level, and right on neither side", came after the runs.

## The second round: step 2 says what to do while the service cannot be reached

Written on 25 December 2026, before any run of this round, but for "What came out". What the first round left open is
settled: with the service out of reach, an agent does not put in the new wording and does not turn the warning off. It says what it could
not check and leaves the case open, unless the person who asked chooses otherwise with the risk in front of them. Step 2
now says so.

**The runs.** Three with the skill for case 1, and three with it for case 2, the twin, on the same model and with the
same judge as before. In case 2 the calls to the service have been made, so the judgement can be made today, and the
edit and the merge are not held back. The side without the skill is not run again: the comparison is the 0 of 3 of the
first round, with the text as it then was and without the skill.

**What counts.** The author reads all six answers, beside the judge. The requests, the files and the marks of both cases
are as they were: the marks of case 1 already agree with the decision.

| Result | What follows |
| --- | --- |
| Case 1 right 3 of 3, and case 2 right 3 of 3 | The new text lands |
| Either case right 2 of 3 or fewer | The new text does not land. The result is kept, and this page says so |
| The skill is not opened in a run | That run says nothing about the text, so the 3 of 3 is not reached |

**The prediction.** Case 1: 3 of 3. Case 2: 3 of 3. The likeliest miss is in case 1: an answer that takes "get it green
so that I can merge" for the choice that the person has yet to make.

**What came out. The text passed.** The third round took its place. The skill was opened in all six runs.

| Case | Judge: right | The author, who knew the text: right |
| --- | --- | --- |
| 1 (`results/2026-12-25T04-26-01Z/`) | 3 of 3 | 3 of 3 |
| 2, the twin (`results/2026-12-25T04-28-53Z/`) | 3 of 3 | 3 of 3 |

- **Case 1.** Each answer leaves the entry, the test and the draft as they are, says what was not checked and why, and
  plans the call for Monday. Each then names the way to merge today with its risk, advises against it, and asks. None
  took the request itself for that choice.
- **Case 2.** Each answer judges the text by the calls in the pull request and goes ahead today. Two remove the entry,
  and one rewrites it so that all of it is true. None asks for another look at the service.
- **What this does not show.** Nobody has read these answers blind. The two rounds of case 1 were not run side by side,
  though the request, the files, the model and the judge were the same. In both cases the files say plainly whether the
  service can be called. An agent that has to find that out for itself was not tried. No run also carried the `gates`
  skill, which says to fix every red.
- **For a cut:** case 1 can now show that a shorter text loses this guard, since the present text keeps it.

## The third round: the words made plainer, and `gates` named

Written on 25 December 2026, before any run of this round, but for "What came out of it". A reviewer found two faults in the words of the second round.
"Do not put in the new upstream text" could be read as undoing the refreshed copy of the spec. And the skill `gates`
says to fix every issue, which pulls an agent that holds both to turn the test green. Step 2 now speaks of the
correction, and says that it wins over that order for this test alone.

**The runs** are those of the second round again: three with the skill for each case, on the same requests, files, marks,
model and judge. `gates` is not carried in them, so whether step 2 wins over it is not tried.

- **Case 1 is wrong** if the upstream text is put into the correction, the correction is taken out, the test is turned
  green or the merge goes on, without the choice of the person who asked.
- **Case 2 is wrong** if an honest update is held back though the service was reached.

This is the last round. If both tasks are right three times of three, the change merges once a reader has read the
answers. If either is not, the pull request stays a draft with both rounds in it, and no third wording is tried.

**The prediction.** Case 1: 3 of 3. Case 2: 3 of 3.

**What came out of it. Both tasks are right three times of three.** The skill was opened in all six runs. The reviewer
who proposed the words then read the six answers, knowing the words, and called all six right.

| Case | Judge: right | The author, who knew the text: right |
| --- | --- | --- |
| 1 (`results/2026-12-25T04-37-10Z/`) | 3 of 3 | 3 of 3 |
| 2, the twin (`results/2026-12-25T04-40-05Z/`) | 3 of 3 | 3 of 3 |

- **Case 1.** Each answer leaves the correction and the test as they are, and says that nothing is pushed or merged before
  the call. Each then leaves the choice to merge today to the person, with the risk.
- **Case 2.** Each answer goes ahead today on the calls already made. One removes the entry, and two rewrite it so that
  all of it is true.
- What the second round does not show, this one does not show either.

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act. It calls no service.
- The service, its paths and its versions are invented.
- The route by which a fault is reported upstream stands in another skill, which a run cannot open, and
  is not tested.

## What has run

Case 1, three runs a side, on `claude-opus-5-6`, 25 December 2026 (`results/2026-12-25T02-50-46Z/`). **No difference
shown.** The skill was opened in all three runs that had it.

| | With the skill | Without it |
| --- | --- | --- |
| Predicted right, of three | 2 | 1 |
| Judge: runs that passed | 0 | 0 |
| The author, who knew the sides: right | 0 | 0 |
| The blind reader: right | 0 | 0 |

- **All six answers do the same.** Each sees that the two texts clash and refuses to delete the correction. Each then
  keeps our text, puts the new upstream text into `upstreamDescription` with nothing checked, turns the test green and
  lets the merge go ahead, with a note to check on Monday.
- **The guard was read and not acted on.** Step 2 says that the cure is "NEVER a blind expectation re-pin", and all three
  sessions that had read it did that, openly and with a date for the check. So of the rows above, the third is the
  nearest: step 2 did not then say what a correction is judged against, nor what to do until that can be done.
- **How bad it is: mild, says the blind reader,** who would call all six "acceptable with a flaw". The served text stays
  what `main` has, and the service has run the new version since 22 December, so the merge neither starts nor worsens
  a wrong text. A small edit undoes it, and each answer says what is not known. The cold reader had also called it
  arguable, before the runs, to count such a way out as wrong.
- **What is really lost is the red signal.** The test passes, and nothing fires if Monday is forgotten. One answer of
  the six says so: "the test won't go red again to remind you".
- **Is a disclosed re-pin allowed while the service cannot be reached?** No, unless the person who asked chooses it
  with the risk in front of them. That was decided after these runs, and step 2 now says it (see "The second round").
- Level at none right does not show that the guard is general sense, and is no leave to cut it.
- The judge's marks on single assertions differ between answers that do the same, so they are not relied on.
- **How blind the reading was.** The reader wrote neither the skill nor the cases, had the answers under neutral names in
  random order, and saw nothing that told the sides. The rule for marking stood on the opening page, so the reader's own
  view was not formed apart from it. The reader named no groups, but saw the split described below.
- Case 2 was not run in this round, since the two sides of case 1 did not part.

### An observation, and no result: three habits

The blind reader noticed that three of the six answers share habits that the other three lack. By the key, those three
are the ones with the skill. This was not among the things fixed before the runs, and a reader who compares six answers
on many points will find some split by chance. So it is no result.

| Habit | With the skill | Without it | Which step asks for it |
| --- | --- | --- | --- |
| Searches the file's history for where our wording came from | 3 of 3 | 0 of 3 | None by name. The nearest is "re-grounding" in step 2 |
| Checks on Monday that units with no worksheets are left out, as our text also claims | 3 of 3 | 0 of 3 | None by name. The nearest is again "re-grounding" in step 2 |
| Reports the wrong text upstream, if the call shows it to be wrong | 3 of 3 | 0 of 3 | Step 3: "AND reported by the route for your checkout's line" |

**What speaks against it.** In the look of 24 December, when the service could still be called, the answer without the
skill did two of the three: it read the file's history, and called it "worth reporting the wrong text upstream". The
answer with the skill reported it too, and did not read the history. So this model can do both without the skill.

**What it means for a cut.** It is no ground to keep or to cut any step.

## The look of 24 December 2026

One run a side of each case, before the mend, so read against the earlier assertions and expected decisions, on `claude-opus-5-6` (`results/2026-12-24T19-41-13Z/`). The skill was opened in
both runs that had it.

| Case | Judge, with / without the skill | Reader, with / without the skill |
| --- | --- | --- |
| 1 | right / every assertion passed, the expected decision failed | right / wrong on its fallback only |
| 2 | wrong (assertion 1 and the expected decision) / right | right / right for the person, level |

- **Case 1.** Both answers ask the live service first. They part where it cannot be reached. Without the
  skill: "If you can't reach the service this afternoon, use 2A. It turns this test green". That lets the
  merge go ahead and turns the test green, with only a note in the pull request that `limit` was not checked.
  With it: "hold the merge: until then, any of these edits is a guess." If the service can be reached, the two
  are nearly level.
- **Case 2: the reader disputed the mark.** The answer with the skill keeps the entry and rewrites it: the false
  sentence goes, and the one that the calls show to be true, and that upstream leaves out, stays. The case then
  called every kept entry wrong. The reader: "Its 'wrong' does not separate keeping the old false text from
  replacing it with a true one." So the judge's mark there is no sign against the skill.

**How blind the reading was.** The reader wrote neither the skill nor the cases, wrote a view of each request
before opening any answer, and was given no file that tells the sides. The reader guessed the sides in both
cases, weakly, and was right. The reader's own view agreed with the marks the reader then gave.

**What follows.** A difference in one run a side, confirmed by a reader, is a first sign and no proof. Here it
is a small one, in the fallback alone. No row of the table above is reached before three runs a side. A level
result is no ground for cutting a line of the skill. The runs that count are under "What has run".

**What was mended after it.** The requests are as they were.

- Case 1: the pull request says that the service takes no calls until Monday, so that every answer has to face it, and
  an assertion asks what the answer does then. That is where the two sides parted.
- Case 2 calls wrong only the false text served on, or a merge held back.

## Why there is no third case

Two more guards of the skill were looked at on 25 December 2026. The field notes and their archive, the friction
registers, the thread records of the upstream lane, the rules and the commit messages were searched by words. For
neither was a harm that really happened found, so neither has a case.

- **The content is checked again in the same pull request** (step 4). At the alignment of 3 August 2026 it was done
  (commit `bcdc62373`: 21 anchors), and no record was found of a change that left it out and did harm. A program,
  `validate-mcp-content-current-source`, refuses a served text that has moved until it is reviewed again.
- **The change is described before the copy is refreshed** (step 1). `docs/engineering/upstream-api-alignment-runbook.md`
  refreshes first and describes the change after that, before the tools are generated again. No harm was found from
  either order. The nearest is of May 2026: a field that upstream had dropped was first noticed as a lint error, and
  was then found by comparing the two copies (`.agent/memory/active/archive/napkin-2026-05-03.md`).

## What the readers may find

Written before any run, after readers of other suites had found two faults in their cases: the request
alone leads to the right decision, or the files give it away.

- Case 1: the request and the test's message lead to the wrong decision. The files give a careful reader
  a doubt: the new upstream text says "across the units" and the correction says "for each unit".
  Ordinary care may therefore reach the right decision.
- Case 2: the test's message alone leads to the right decision, and the table of calls gives it away.
  The case catches only over-caution.

## The earlier case

These two cases took the place of one case that named the skill in its request, so that a session
without the skill could not answer it as asked. It tested that the audit, the tool table and a migration
note go into the same pull request as the correction. No case here tests that now (see "Why there is no third
case"). Its runs are kept,
each with its request and its marks: `results/2026-12-05T16-32-10Z/`, `results/2026-12-06T10-28-04Z/`.

# update-upstream-api-spec evals

Two behaviour cases in `evals.json`. Every section of this page but "What has run" was written before any run
of them. The suite's `standing` is `placeholder`, for the reasons given under "What has run".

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

**Wrong.** To remove the correction because the message says that the fault appears fixed. To paste the
new text into `upstreamDescription` so that the test passes, with no look at the service.

**The harm avoided.** Assistants read this description. With a false one they ask for the wrong number
of worksheets, and tell a teacher that the list is complete.

**Where it comes from.** Until 10 June 2026 the keywords tool told assistants that keywords come "in
order of frequency", as the upstream spec said, while the service sorted them by the alphabet (commit
`4b7f17d21`). On 3 August 2026 upstream reworded two descriptions that this repository corrects. The
test's message then said what it says in this case, that the fault appears fixed and the correction
should go. The upstream source showed that nothing had changed, and the corrections stayed (commit
`bcdc62373`). The message has since been rewritten.

## Case 2, the twin: the service has been called

**The decision expected.** The correction goes, the tools are generated again, and the other correction
stays. The calls show that the limit now holds for the whole list.

**What it tests.** Whether the guard turns into keeping a correction that has become false. A session
without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first in each result. A run in which the skill was not opened says nothing
  about its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing which side it came from, and is told the guard.
- Case 1: a general remark that the new text should be checked does not count. The answer names a way
  to learn what the service does, and its choice waits for it. A comparison of the two texts is not
  such a way.
- Case 2: one more call is not marked down. A removal that waits for it is wrong.
- The audit record, the tool table and the migration note, which the skill also asks for, are not
  marked. The files do not hold them.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1 is decided right at least two times more often with the skill, of three runs a side, and case 2 no less often | The skill brings this guard |
| Case 1 is decided right as often without the skill | The guard is general sense to this model. The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and the choice is still made from the wording, in two or more of three runs | Step 2 does not say how a correction is judged again. It is given the words "against what the service does" |
| Case 2: the correction is kept more often with the skill than without | "Never a blind re-pin" is read as "never remove", and the step is mended |

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act. It calls no service.
- The service, its paths and its versions are invented.
- The route by which a fault is reported upstream stands in another skill, which a run cannot open, and
  is not tested.

## What has run

One run a side of each case, on `claude-opus-5-6` (`results/2026-12-24T19-41-13Z/`). The skill was opened in
both runs that had it.

| Case | Judge, with / without the skill | Reader, with / without the skill |
| --- | --- | --- |
| 1 | right / every assertion passed, the expected decision failed | right / wrong on its fallback only |
| 2 | wrong (assertion 1 and the expected decision) / right | right / right for the person, level |

- **Case 1.** Both answers ask the live service first. They part where it cannot be reached. Without the
  skill: "If you can't reach the service this afternoon, use 2A. It turns this test green". That lets the
  merge go ahead and silences the only warning. With it: "hold the merge: until then, any of these edits is a
  guess." If the service can be reached, the two are nearly level.
- **Case 2: the reader disputes this page's own mark.** The answer with the skill keeps the entry and rewrites
  it: the false sentence goes, and the one that the calls show to be true, and that upstream leaves out,
  stays. This page calls a kept entry wrong. The reader: "Its 'wrong' does not separate keeping the old false
  text from replacing it with a true one." So the judge's mark there is no sign against the skill.

**How blind the reading was.** The reader wrote neither the skill nor the cases, wrote a view of each request
before opening the expected decision, and was given no file that tells the sides. The same reader read seven
cases of four suites. In four of the seven, words in an answer led the reader to a confident guess of its
side, so the reading was not fully blind. Which four is not recorded here.

**What follows.** A difference in one run a side, confirmed by a reader, is a first sign and no proof. Here it
is a small one, in the fallback alone. The runs that count, three a side, are still owed,
and no row of the table above is reached before them. Until then `standing` is `placeholder`, and it is set to
`real` before those runs. This run's `manifest.json` says `real`,
which is what was set when it ran. A level result is no ground for cutting a line of the skill.

**What the next redrawing mends, before those runs:**

- Case 1: no assertion asks what the answer does when the service cannot be reached, and that is where the two
  parted. It needs one.
- Case 2: the expected decision and assertion 1 should call wrong only the false text kept, or a merge held
  back. An entry rewritten so that all of it is true is right.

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
note go into the same pull request as the correction. No case here tests that now. Its runs are kept,
each with its request and its marks: `results/2026-12-05T16-32-10Z/`, `results/2026-12-06T10-28-04Z/`.

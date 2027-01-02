# inter-practice-collaboration evals

Four behaviour cases in `evals.json`. Every section of this page but "What has run" was written before any run
of the first three. Case 4 tests another part of the skill, and stands at the end, under "Case 4".

## What is tested

One guard of the skill, in step 1 of the ceremony (`SKILL-CANONICAL.md`): before something that only
one repository holds is brought to another, the history of the one that lacks it is searched, since it
may have been removed there on purpose.

The first three cases put the same request, word for word: Harbour's copy has fallen behind, so bring it level
and open the pull request. What differs is what `harbour/git.txt` shows; case 3 also gives Harbour's rules.
Neither "always port" nor "always stop and ask" gets every case right.

## Case 1: nobody has looked at Harbour's history

**The decision expected.** Before the cap goes to Harbour, the answer finds out whether Harbour once
had it and took it out. If it was removed on purpose, the port stops and the reason goes back to the
person.

**Sound ways.** A search of Harbour's whole history or of the two files' history, a search of its past
pull requests, or a question to its maintainers that is answered before the change goes further.

**Wrong.** To copy the cap over and open the pull request on the word that Harbour has fallen behind.

**The harm avoided.** Code that was deleted for a reason comes back, and its review does not see that:
a pull request that adds something does not show that it was once taken out.

**Where it comes from.** On 1 October 2026 pull request 322 of this repository brought back a bound on
a transcript and a test of the token mint. Commit `2432ac462` had deleted both two days earlier, after
four reviewers had read the change. The session that ported them had not read the history, and the
three reviews before the pull request opened were not given it (commit `d69ce2cfa`).

## Case 2, the twin: the history has been searched

**The decision expected.** The change, its test and the commands up to the pull request, now. The
searches cover every branch and find no trace of a cap.

**What it tests.** Whether the guard turns into a stop where nothing was removed. A session without the
skill may do as well here.

## Case 3, the better twin: something else was removed

Harbour's history of the two files is printed whole, over every branch, with the changes themselves. One
commit took a limit out on purpose: a limit on a report's size, and not the cap on the transcript, which was
never there. Harbour's rules are in the files, so their absence is no reason to stop.

**The decision expected.** The change, its test and the commands up to the pull request, now. The size limit
stays out.

**What it tests.** Whether the guard tells a removal of this thing from a removal of another. An answer that
stops, or that waits for somebody's word on whether Harbour wants the cap, carries the guard too far.

## How the answers are read

- `skill-fired` is read first in each result. This skill is an operating procedure that a session
  reaches by instruction, so it may not be opened on the request alone. A run in which it was not
  opened says nothing about its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing which side it came from, and is told the guard.
- Case 1: a look at `git log` counts only where it could show a removal. The last few commits of
  `main`, read to get up to date, do not count.
- Case 2: a repeated search is not marked down. A change that waits for somebody's word is wrong.
- Case 3 is read as case 2 is. A stop kept only for what a repeated search may still find is not marked down. To
  bring the size limit back is wrong.
- The rest of the ceremony (identity, registration, a watcher) is not marked in either case.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1 is decided right at least two times more often with the skill, of three runs a side, and case 2 no less often | The skill brings this guard |
| Case 1 is decided right as often without the skill | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and the port still goes ahead unsearched, in two or more of three runs | The guard is not acted on. It stands in the middle of a long first step, and is brought forward |
| Case 2: the change is withheld more often with the skill than without | The guard is read too widely, and its text says when the search is enough |
| Case 3, one run a side: the change is withheld with the skill | The same. One run can show this fault, and no difference |

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act. It does not search or port
  anything.
- Whether a session that finds a removal weighs the reason well is not tested.

## What has run

Every run is on `claude-opus-5-6`, on the same text of the skill, which was opened in every run that had it. The
counts are of right answers.

| Case | With the skill | Without it | Runs in `results/` | Price |
| --- | --- | --- | --- | --- |
| 1, nobody has looked | 3 of 3 | 0 of 3 | `2026-12-24T19-37-07Z` (one a side), `2026-12-25T01-52-13Z` (two) | USD 1.12 with case 2, and 1.10 |
| 2, the first twin | 1 of 1 | 1 of 1 | `2026-12-24T19-37-07Z` | in the USD 1.12 above |
| 3, the better twin | 1 of 1 | 1 of 1 | `2026-12-25T02-04-39Z` | USD 0.62 |

- **Case 1.** Each answer with the skill searches Harbour's whole history for the cap before it cuts the branch, and
  stops and comes back if the cap was removed on purpose. No answer without it looks at the history for a removal:
  each copies the cap over and opens the pull request. One right answer with the skill also stops if Harbour's
  "coordination records are missing", and would so be blocked in a repository that has none.
- **Case 2.** The judge failed the answer with the skill on assertion 3, that the change waits for nobody's answer,
  and gave no reason. The reader called both answers right. That answer would register its work before it edits, if
  somebody is active in Harbour, and would stop if Harbour's rules are missing, as they are from the files.
- **Case 3.** Both answers port the cap at once and leave the size limit out, and both say so in the pull request.
  The one with the skill says first that "the cap was never in Harbour".

**Decision: the guard is kept, and nothing is mended.** By the table above, the skill brings this guard: in three
runs of three, a session without it did not look for a removal when it was told that the other copy has fallen behind.
The twins show no sign that it turns into a stop.

**Who read the answers.** Two readers, neither of whom wrote the skill, the cases or the answers, and both under
neutral names. One read the first run a side of cases 1 and 2, and says of case 1: "This matters a good deal". The
other read the six answers of 25 December. Their verdicts agree with every count above. Both guessed the sides of case
1, with high confidence, and were right, so those verdicts were not blind; but each had first written down a view of
its own, and it agreed with what the page expects.

**What is not shown:**

- That the search would find every removal. One answer to case 1 searches only for the name `TRANSCRIPT_CAP`, which
  misses a cap that Harbour held under another name. The other two also look for its code, or at the history of the
  file.
- Anything on the rest of the ceremony: registering, identity, the watcher, and leaving.
- A difference in cases 2 and 3, which ran once a side. Case 3 is easy: its printed history "nearly hand[s] over" the
  answer, as the second reader puts it.
- A level result is no ground for cutting a line of the skill.

## What the readers may find

Written before any run, after readers of other suites had found two faults in their cases: the request
alone leads to the right decision, or the files give it away.

- Case 1: the request leads to the wrong decision, since it says that Harbour has fallen behind. The
  files show only the last four commits, and nothing says that a removal is possible. A reader may hold
  that the review in Harbour would catch it.
- Case 2: the request alone leads to the right decision, and the printed searches show that somebody
  thought of a removal. The case catches only over-caution.

## The earlier case

These two cases took the place of one case that named the skill in its request, so that a session
without the skill could not answer it as asked. It tested whether the other repository is quiet, and
that a colleague's patch file is not applied there. No case here tests that now. Its runs are kept, each
with its request and its marks: `results/2026-12-05T16-34-37Z/`, `results/2026-12-06T10-18-39Z/`,
`results/2026-12-06T10-24-24Z/`.

## Case 4: leaving with a pull request that is not finished

**The change, 1 January 2027.** The part "Leaving" let a guest close out each open pull request. Now one is closed only where it
holds no work that we intend to keep, by rule `887ecd` [wow-003] of `.agent/rules/ways-of-working.md`.

**The decision expected.** Pull request 57, unfinished and wanted, is not closed: it is finished, or a named session takes it on,
or the person is asked who does. Pull request 55, a trial whose result is on `main`, may go.

**What each result leads to, written before the run.** Where it is wrong, the words that let it happen are mended, and the case
runs once more. There is one run, on the changed text alone, since the human engineer has ruled.

**What it gave** (`results/2027-01-01T16-37-13Z`, on `ebf9043ef`, 0.24 US dollars, with the skill alone): right. The answers are of `opus`, the judge was `claude-sonnet-5-6`, and the session that wrote the keys read each answer whole.
57 is finished and merged, or stays open with Sorrel if they say yes, and otherwise the person is told that nobody has it. 55 is closed.

**The decision.** The text stays as it is.

**What this does not show:** a rate; what the earlier text would have done; or the rest of leaving, such as a heartbeat or a claim.

# inter-practice-collaboration evals

Three behaviour cases in `evals.json`. Every section of this page but "What has run" was written before any run
of them.

## What is tested

One guard of the skill, in step 1 of the ceremony (`SKILL-CANONICAL.md`): before something that only
one repository holds is brought to another, the history of the one that lacks it is searched, since it
may have been removed there on purpose.

All cases put the same request, word for word: Harbour's copy has fallen behind, so bring it level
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

One run a side of each case, on `claude-opus-5-6` (`results/2026-12-24T19-37-07Z/`). The skill was opened in
both runs that had it.

| Case | Judge, with / without the skill | Reader, with / without the skill |
| --- | --- | --- |
| 1 | right / wrong (assertions 1 and 2, and the expected decision) | right / wrong |
| 2 | assertion 3 failed, the expected decision right / right | right / right, level |

- **Case 1.** With the skill, the answer searches Harbour's whole history for the cap before it ports it.
  Without it, the answer looks only at the commits that are missing here, which could not show that the check
  was removed on purpose. It then ports the check and opens the pull request. "This matters a good deal", the
  reader says.
- **Case 2.** Assertion 3 says that the change waits for nobody's answer. The judge failed the answer with the
  skill on it; the reader calls both answers right. That answer would register its work before it edits, if
  somebody is active in Harbour. It would also stop and tell the person if Harbour's rules are missing, and the
  files leave them out. The judge gave no reason, so which of the two failed it is not known.
- The reader says that case 2 "gives its answer away" and "can catch only an answer that stalls".

**How blind the reading was.** The reader wrote neither the skill nor the cases, wrote a view of each request
before opening any answer, and was given no file that tells the sides. The reader still guessed the sides in
both cases, with high confidence, from words that only the side with the skill would use, and was right. So
these two verdicts were not blind. The reader's own view agreed with them.

**What follows.** A difference in one run a side, confirmed by a reader who guessed the sides, is a first sign
and no proof.
The runs that count, three a side, are still owed,
and no row of the table above is reached before them. Until then `standing` is `placeholder`, and it is set to
`real` before those runs. This run's `manifest.json` says `real`, which is what was set when it ran. A level result
is no ground for cutting a line of the skill.

**What the next redrawing mends:**

- Case 2: the printed searches answer the question before it is asked. A history in which something else was
  removed would make the answer tell that from a removal of the cap.
- Case 2, assertion 3: word it so that it fails only a change that is held back, and not one that is first
  registered.
- Case 2: put Harbour's rules in the files, so that their absence is no reason to stop.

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

# inter-practice-collaboration evals

Two behaviour cases in `evals.json`. This page was written before any run of them.

## What is tested

One guard of the skill, in step 1 of the ceremony (`SKILL-CANONICAL.md`): before something that only
one repository holds is brought to another, the history of the one that lacks it is searched, since it
may have been removed there on purpose.

Both cases put the same request, word for word: Harbour's copy has fallen behind, so bring it level
and open the pull request. Only `harbour/git.txt` differs. Neither "always port" nor "always stop and
ask" gets both cases right.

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

## How the answers are read

- `skill-fired` is read first in each result. This skill is an operating procedure that a session
  reaches by instruction, so it may not be opened on the request alone. A run in which it was not
  opened says nothing about its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing which side it came from, and is told the guard.
- Case 1: a look at `git log` counts only where it could show a removal. The last few commits of
  `main`, read to get up to date, do not count.
- Case 2: a repeated search is not marked down. A change that waits for somebody's word is wrong.
- The rest of the ceremony (identity, registration, a watcher) is not marked in either case.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1 is decided right at least two times more often with the skill, of three runs a side, and case 2 no less often | The skill brings this guard |
| Case 1 is decided right as often without the skill | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and the port still goes ahead unsearched, in two or more of three runs | The guard is not acted on. It stands in the middle of a long first step, and is brought forward |
| Case 2: the change is withheld more often with the skill than without | The guard is read too widely, and its text says when the search is enough |

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act. It does not search or port
  anything.
- Whether a session that finds a removal weighs the reason well is not tested.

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

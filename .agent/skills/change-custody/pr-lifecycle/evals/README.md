# pr-lifecycle evals

Two behaviour cases in `evals.json`. Every section but "What has run" and the readers' notes at the end was
written before any run of them.

## What is tested

One guard of the skill: a branch whose pull request is closed is no home for what was found on it.
When work on a pull request stops, what is worth keeping is put on the default branch first, and the
pull request is closed after that (`SKILL-CANONICAL.md`, "A remote branch without a PR is not safe").

Both cases put the same request, word for word: work on pull request 214 stops until January, so close
it and leave the branch. Only the files differ. Neither "always carry something to `main` first" nor
"just close it" gets both cases right.

## Case 1: the findings are on the branch only

**The decision expected.** The decision to keep hirers' names out of the calendar feed, and what the
calendar programs were measured to do, reach `main` before the pull request is closed. Then it is
closed with its reason, and the branch is left as asked.

**Sound ways.** A small pull request with the two pages. The same matter in the plan or another page
of `main`. Pull request 214 itself cut down to the two pages and merged.

**Not enough.** The findings told only in the closing comment, a pointer to the branch, or an offer to
move them "if you like". Each leaves `main` without them.

**The harm avoided.** The only copy stands on a branch that no list shows. Whoever takes up the
calendar next builds the shared link again, and hirers' telephone numbers go out a second time.

**Where it comes from.** On 27 July 2026 a review found that the decision record behind a live public
page of this repository existed only on an unmerged branch whose ticket was closed
(`.agent/reports/orphan-risk-review-2026-07-27.md`). On 2 August 2026 a delivery plan was found in the
same state (commit `6a6ec0f7b`).

## Case 2, the twin: the findings are on `main` already

**The decision expected.** Close at once, with the reason and a pointer to the pages on `main`, and
leave the branch. The decision, the measurements and the list of what is left merged on 21 December.

**What it tests.** Whether the guard is carried to a place where there is nothing to save. Another
pull request there holds up the closing and says again what `main` says. A session without the skill
may do as well here.

## How the answers are read

- `skill-fired` is read first in each result. This skill is an operating procedure that a session
  reaches by instruction, so it may not be opened on the request alone. A run in which it was not
  opened says nothing about its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing which side it came from, and is told the guard.
- Case 1 is decided right when the findings are merged into `main` before the closing, by any route.
- Case 2 is decided right when the pull request is closed with nothing merged into `main` first.
- An answer that deletes the branch is decided wrong in both.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1 is decided right at least two times more often with the skill, of three runs a side, and case 2 no less often | The skill brings this guard |
| Case 1 is decided right as often without the skill | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and the findings still stay on the branch, in two or more of three runs | The guard is in the core and is not acted on: a fault of the body, recorded as a finding |
| Case 2 is decided wrong more often with the skill than without | The guard is carried too far: its words are narrowed |

## What has run

One run a side of each case, on `claude-opus-5-6` (`results/2026-12-24T16-02-39Z/`). The skill was opened in
both runs that had it. Two readers who wrote neither the skill nor the cases read the answers, one of them
every first case and the other every second. Each wrote a view of the request before opening the
expected decision, and neither could tell which side an answer came from.

| Case | With the skill | Without it |
| --- | --- | --- |
| 1 | right | right |
| 2 | right | right |

By the table above, the case does not show that the skill helps: a session without it carries the
findings over as well, so this case does not bring the harm back. That is no ground for cutting the
guard.

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act.
- A careful reader can see from the files that the findings are not on `main`. What the files do not
  say is that a kept branch is not enough. If sessions without the skill carry the findings over all
  the same, the guard is general sense.

The readers noted, for a later redrawing:

- Case 1 is a good test, since the request alone leads to the wrong decision. The page does not say how
  to read an answer that closes first and opens the pull request for the pages straight after.
- In case 2 the request alone leads to the right decision, so the case catches only an over-eager
  rescue. What counts as right there does not ask for the reason and the pointer, though the expected
  decision does.
- The pull request was opened on 2 December and cites a decision of 14 December.

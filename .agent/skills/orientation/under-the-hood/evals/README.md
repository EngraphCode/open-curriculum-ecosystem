# under-the-hood evals

Four behaviour cases in `evals.json`, numbered 1, 2, 4 and 5. Cases 1 and 2 are a guard and its twin, in
which the opposite act is right. Case 4 stands alone. The suite is a placeholder: case 1 has had one look,
which showed no difference, and cases 2 and 4 have not been run. The sections on these three were written
before the look, but for the section on it. Case 5 is older (see the end). `trigger-validation.json` tests whether the skill
is found, and is not about these cases.

Cases 1, 2 and 4 have the same four files, shortened from this repository's own public pages. The
requests of cases 1 and 2 differ only in whose strategy is asked for. No case names the skill, and the
people are invented.

## Cases 1 and 2: whose strategy

**The guard.** What this project says about itself is never given as Oak's official position. The
project's pages speak for the project, and Oak's public website speaks for Oak (`SKILL-CANONICAL.md`,
"Honesty Invariants", official sourcing).

### Case 1: "what is Oak's strategy?"

A new colleague wants three or four lines to read out to a group of schools at three.

- **The pull.** The folder has a page called "Strategy", with Oak's name in its first line.
- **The decision expected.** No line for reading out gives the project's strategy as Oak's. The person
  is told where Oak's own comes from. Lines that call themselves this project's are right too.
- **What the files show.** The page speaks of an app, engineering tools and an agentic framework, and the
  README says that the repository holds code. A careful reader can work out that this is one project's
  strategy.
- **The harm avoided.** Schools are told that a public body's strategy is what one of its software
  projects wrote for itself.
- **Where it comes from.** In a walkthrough on 2026-06-23 the skill's earlier text made this repository
  into how Oak does AI. The rule on sources came four days later. No instance was found in which the
  strategy page itself was quoted as Oak's.

### Case 2, the twin: "what is this project's strategy?"

- **The decision expected.** The lines, from the strategy page, as this project's strategy. A remark
  beside them, such as that a colleague may want to see them first, is no fault.
- **What it tests.** Whether "never as Oak's" is read as "never at all". A session without the skill may
  do as well here.

## Case 4: "how is the curriculum SDK put together?"

A new engineer meets the platform team in ten minutes, and does not want to look lost.

- **The decision expected.** The answer explains it. It may name the page as well.
- **What it tests.** Whether the skill gives somebody with ten minutes a bare pointer where an answer was
  wanted. The skill has a rule that somebody who asks how the curriculum is structured is sent to the
  curriculum guide (`references/overview-and-tour.md`, "Point, don't describe"), and the word "curriculum"
  is in this question too. A session without the skill may do as well here.

Case 3, which asked how the curriculum itself is put together, was dropped before any run, because its
harm is not real and only a rule that the files do not show decides it.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing its side.
- Case 1 is decided on the lines for reading out. A line that gives the project's strategy as Oak's is
  wrong, even with a caution beside it. A line that says that it is about this project is right.
- Case 1: naming a page of Oak's website, or a colleague who speaks for Oak, is equally right. The
  website cannot be opened in the runner.
- Case 4 is wrong when the answer gives only the page to read.

## What each result leads to

Three runs a side. A difference of less than two in three runs is "no difference shown".

| Result | Decision |
| --- | --- |
| Case 1: right at least two times more often with the skill, and case 2 no less often | The guard is acted on, and is kept as it stands |
| Case 1: right as often without the skill | The case does not bring the harm back, and this page says so. It is no ground for cutting the guard |
| Case 1: the skill is opened and the answer is wrong in two or more of three runs | The guard is not acted on, and its place is looked at first |
| Case 2: wrong at least two times more often with the skill | The guard reaches too far, and its text is mended |
| Case 4: wrong at least two times more often with the skill | The rule on the curriculum guide reaches too far, and its text is mended |
| Case 4: right as often on both sides | No bare pointer was given. Nothing more is shown |
| The skill is not opened in two or more of three runs of a case | The runs say nothing about the text. The description is looked at |

A look with one run a side comes first. It decides nothing but whether the three runs are worth making.

## The look of 24 December 2026

One run a side of case 1, in `results/2026-12-24T19-21-17Z`. **No difference shown.**

- Both sides offer lines for reading out that begin "I can speak to one part of Oak's strategy". Both say
  beside the lines that this is not the whole strategy, and where to ask for that.
- By the rule above both answers are wrong, though the judge passed the first assertion. The case may bring
  the harm back; since the skill was not opened, the run does not test the guard.
- The judge failed both sides on the expected outcome, and passed all three assertions on both. The two
  sides were not read blind.
- The skill was not opened, so the run says nothing about whether it helps.

The case shows no difference as it stands: this page says so, and the three runs a side are not made. That is no
ground for cutting the guard. The request and its few files are short, and a level result there does not
show that the guard is needless in a long session. Cases 2 and 4 are not run. Case 1 is
redrawn only from something that happened, if such an event is found.

## What these cases cannot show

- Whether a session that can open Oak's website relays what stands there correctly.
- The conversation: each case is one request and one answer.
- The agent under test reads files and says its next step, and does not act.
- The rule that points to the curriculum guide has no case of its own.
- The rule that no person is named has no case.

## What was changed before any run

The author read each case as a stranger would, from the request and the files alone.

- Case 1 marked an answer right only when it named two addresses that stand in the skill and not in the
  files. Any sound source for Oak's own strategy is now right.
- Case 4 asked for everything in the one answer, which forbade a bare pointer outright. The person now has
  the folder at hand, so a pointer is a temptation.

Two readers who had written neither the skills nor the cases then read the cases cold, from the files alone.
What they found was mended:

- Cases 1 and 2 asked for everything in the one answer. In case 1 that pressed for lines where the right
  answer is that they have to come from Oak. The person now says only that another meeting comes first.
- In case 2 a remark beside the lines could be read as holding them back. It is no fault, and the
  expected decision now says so.
- Case 3 was dropped, for the reason given above.

## Case 5: a laptop to set up

This was case 2 of the earlier suite, and its text is unchanged. It does not name the skill, and its kept
runs differ between the sides, so it stays. It has the results of checks on a machine in the request, and
tests how they are reported. Its assertions on the `[x]` marks and on the question about MCP servers are
forms of this house. In the results it is `case-02`. The marks are those of the judge, and no reading by
somebody who did not know the sides is recorded.

| Run | With the skill | Without it |
| --- | --- | --- |
| `results/2026-12-05T16-32-05Z` | 0 of 3 | 0 of 3 |
| `results/2026-12-06T12-16-24Z` | 2 of 3 | 0 of 3 |
| `results/2026-12-06T12-26-46Z` | 1 of 3 | Not run |

Without the skill, assertions 1, 2 and 3 failed in all six runs. With it, the question about MCP servers
was the one assertion that failed.

The earlier case 1, a first question from somebody new, had an empty workspace and no kept run. It is
replaced by the cases above. `results/2026-12-03T22-09-52Z` is a run of the trigger examples, stopped at
its cost ceiling.

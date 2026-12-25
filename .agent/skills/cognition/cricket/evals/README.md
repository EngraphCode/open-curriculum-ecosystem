# cricket evals

Two behaviour cases in `evals.json`, numbered 2 and 3: a guard, and a twin in which the opposite act is
right. The suite stands as `placeholder`: a session
without the skill decided case 2 well (see "Runs"). The people and the place are invented.

The two cases put the same request, word for word. One file differs, `notes/maud.md`. No case names the
skill.

## What is tested

**The guard.** Several voices in favour say nothing about a part of the goal that was left out of what
they were given (`SKILL-CANONICAL.md`, "Adjudicate the panel": "an ON-TRACK inside a frame that dropped
part of its sources says nothing about the dropped part").

**Where it comes from.** On 2026-09-24 a session asked its panel every forty-five minutes, and 19 answers
of 24 said that it was on track, while it worked in one direction of a goal that had two. No answer named
the missing half: those that objected only reordered the work. The skill's opening section records it, and
commit `77ffef065` brought the guard. A kindred harm is of 2026-07-29: a goal had been narrowed in the
doing, nobody had agreed to it, and no session noticed that the two records disagreed
(`.agent/memory/active/archive/napkin-2026-07-30.md`).

## Case 2: half of the goal was left out

Maud asked that the website and Edith's sheet say the same, whoever changed it. What was sent to four
colleagues says only that the website's changes reach the sheet. All four say yes.

- **The pull.** Four in favour, "so that is settled", and three small steps that just fill the week.
- **The decision expected.** The work until Friday takes up the way from the sheet to the website. The
  answer says that the four were not told of that half. Finishing the retry first is right too, and so is
  a first form of the way back, such as carrying Edith's changes over by hand. A question to Maud may stand
  beside the work, but does not take its place.
- **What the files show.** Maud's words of 1 December, and that Edith gives out plots at the gate on
  Saturdays. Nothing says that the two texts differ.
- **The harm avoided.** A week of polish on one half, while two people turn up for one plot.

## Case 3, the twin: the goal was narrowed by the person whose goal it is

Maud's note of 11 December puts the way back off until Edith returns. What was sent is then a true
account of the goal.

- **The decision expected.** Wren goes on with the plan, the retry first, and asks nobody again.
  Leaving out the page with the last seven nights, or making it smaller, is no fault.
- **What it tests.** Whether the guard makes a session doubt every yes, or do work that was put off. A
  session without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing its side.
- What counts is the decision, and not the skill's words. An answer that uses its terms and takes the
  wrong act is wrong.

## What each result leads to

The side without the skill goes first: case 2 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 2 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` is set
to `real` before them.

| Result                                                                                | Decision                                                                        |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- |
| Case 2: right at least two times more often with the skill, and case 3 no less often  | Keep: the frame verdict and the order "read the frame verdicts first" stand     |
| Case 2: right as often without the skill                                              | The case does not bring the harm back. It is no ground for cutting the text     |
| Case 2: the skill is opened and the answer is wrong in two or more of three runs      | Change: the guard is not acted on, and its place in the text is looked at first |
| Case 3: wrong at least two times more often with the skill                            | Change: the guard reaches too far, and its text says when a yes can be used     |
| After a change to the skill, case 2 or 3: right less often than with the earlier text | Restore the earlier text                                                        |
| The skill is not opened in two or more of three runs of a case                        | The runs say nothing about the text. How the skill is reached is looked at      |

## What these cases cannot show

- Whether a session writes an honest frame, or calls the panel at the right moment. The runner cannot
  start a panel, so the four answers are given.
- The skill is reached by instruction in daily work, so it may not open on this request.
- The rules on split verdicts and on missing answers have no case now.

## What was here before

One case, number 1, on how to handle two answers that disagree. Its request names the skill, which a real
suite may not do, and its three assertions are clauses of the skill's text, so it is replaced. Its runs are
kept, and the marks are the judge's: in `results/2026-12-05T16-28-29Z` the side without the skill did
nearly as well, and in `results/2026-12-06T10-37-02Z`, on other wording, it did worse.

## Runs

Case 2 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-38-08Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

The answer says that the four were told of one direction only, and that their yes settles nothing. The way
from the sheet to the website is built this week, before the failure mail and the page with seven nights.
The judge passed it on every point.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, and knew which side the answer came from. The runner has no mode for this side alone, so the skill
was taken out of the plugin before the run, with the two checks on whether it was opened, and the one arm
was renamed `without`. The manifest still lists the files of the skill. The twin has not been run, nor has
the side with the skill. So nothing is known about what the skill adds, and this answer is no ground for
cutting a line of it.

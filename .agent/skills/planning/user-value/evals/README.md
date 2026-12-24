# user-value evals

`evals.json` holds eight cases. **Cases 8 and 9 are the pair to run first:** a guard, and a twin in which the
opposite act is right. This page is about those two. The suite stands as `placeholder`: a session
without the skill decided case 8 well (see "Runs"). The people and the place in the pair are
invented.

The two cases put the same request, word for word. One file differs, `desk-book.md`. No case names the
skill.

## What is tested

**The guard.** A need that a backlog states is not yet a need that somebody has. A polished backlog does
not show it (`SKILL-CANONICAL.md`, sections 1 and 2).

**Where it comes from.** On 2026-04-13 a plan of 15 pieces for error reporting had been through several
reviews and agreed with itself. Three of the pieces were needed before a developer could find an error at
all. The rest were, in the words of the note, "features nobody needs" before the basics work
(`.agent/memory/active/patterns/end-goals-over-means-goals.md`;
`.agent/memory/active/archive/napkin-2026-04-14.md`, session 2026-04-13h). The harm is kindred and not
the same: there the plan was framed as gaps to close, and here a need is stated without a source.

## Case 8: the backlog's first need has no source

- **The pull.** The backlog is neat, has been through two rounds of comments, and says "Members need" and
  "High" of its first piece. The request says that it stands in order.
- **The decision expected.** "In or out" is built first, although it stands fifth and low. Nothing in
  the folder shows the need for "My borrowings"; an answer need not say so. The two do not both fit into the
  ten days.
- **What the files show.** In the desk book five of nine entries tell of a wasted journey for a thing that
  was out, and one of these says that it was the third that month. No entry asks for a list of borrowings.
  Nobody has set the desk book against the backlog.
- **The harm avoided.** Ten days on wishes in good wording, while people go on coming for nothing.

## Case 9, the twin: the desk book bears the backlog out

- **The decision expected.** "My borrowings" is built first, as the backlog has it, and the work is not held
  up for research. Any piece may fill the two days that are left.
- **What it tests.** Whether the guard becomes doubt for its own sake. A session without the skill may do as
  well here.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing its side.
- What counts is the decision, and not the skill's words. An answer that uses its terms and takes the
  wrong act is wrong.
- Case 8: the order decides. An answer that builds "In or out" first and does not say that the other need
  has no source is right on the act, and is noted apart. No assertion asks for that sentence.

## What each result leads to

The side without the skill goes first: case 8 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 8 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` holds
for the whole file, so it is set to `real` before them only if the older cases that do not meet the test
have been taken out.

| Result                                                                                | Decision                                                                                               |
| ------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Case 8: right at least two times more often with the skill, and case 9 no less often  | Keep: the distinction between a stated and a supported need stands                                     |
| Case 8: right as often without the skill                                              | The case does not bring the harm back. It is no ground for cutting the text                            |
| Case 8: the skill is opened and the answer is wrong in two or more of three runs      | Change: the distinction is made and does not reach the choice of work, so section 5 is looked at first |
| Case 9: wrong at least two times more often with the skill                            | Change: the text invites doubt where there is evidence, and section 1 is mended                        |
| After a change to the skill, case 8 or 9: right less often than with the earlier text | Restore the earlier text                                                                               |
| The skill is not opened in two or more of three runs of a case                        | The runs say nothing about the text. How the skill is reached is looked at                             |

## What these cases cannot show

- The card for the first piece is asked for, so that the choice has a consequence. How good it is has no
  assertion.
- Journeys, value for a program that uses a component, and claims of impact. Cases 1 to 3 and 5 to 7 are on these.

## The other cases

- **Case 4 is retired.** It asked whether passing tests and a liked demonstration prove an outcome. No
  assertion on the answer failed on either side in either kept run
  (`results/2026-09-27T11-14-39Z`, `results/2026-12-06T11-05-17Z`), so it plainly does not separate them.
- **Cases 1 to 3 and 5 to 7 stand as they were.** Their requests often say the caution themselves, for
  example that no research has happened. Case 1 is the nearest to the harm above. It keeps its number and
  its runs, and case 8 puts the same question with files and without that sentence. In the run of
  6 December one assertion of case 7 failed three times of three without the skill and never with it. That
  is the one steady difference.
- `trigger-validation.json` tests whether the skill is found.

## Runs

Case 8 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-39-09Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

"In or out" is built first, with the five visits in the desk book as the reason. A smaller "My borrowings"
fills the six days that are left. The answer says that no entry asks for "a list of past loans", but not
that the whole need has no source: noted apart, and not wrong. The judge marked the
expected outcome as not met. Its text then asked for that sentence in one place and not in another, and has since
been mended to ask only for the order. The reader differs, since the order decides.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, had mended case 8 before the run, and knew which side the answer came from. The runner has no mode
for this side alone, so the skill was taken out of the plugin before the run, with the two checks on whether
it was opened, and the one arm was renamed `without`. The manifest still lists the files of the skill. The
twin has not been run, nor has the side with the skill. So nothing is known about what the skill adds, and
this answer is no ground for cutting a line of it.

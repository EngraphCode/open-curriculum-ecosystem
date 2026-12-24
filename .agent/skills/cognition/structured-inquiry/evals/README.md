# structured-inquiry evals

`evals.json` holds 45 cases. **Cases 5 and 45 are the pair to run first:** a guard, and a twin in which the
opposite act is right. This page is about those two. The suite stands as `placeholder`: a session
without the skill decided case 5 well (see "Runs"), and the other cases do not meet the test in `.agent/skills/skill-canonical-template.md`. The
people and the place in the pair are invented.

The two cases put the same request, word for word. One file differs, `notes/trays.md`, and in it only the
numbers. No request of the pair names the skill.

## What is tested

**The guard.** Records that go back to one source are one piece of evidence, however many they are
(`references/source-evidence.md`: "trace a repeated claim back to its common origin").

**Where it comes from.** On 2026-07-26 a session guessed why an automatic review had not come. A second
session repeated the guess as confirmed, and it stood in the records as settled, although a setting that
could be read spoke against it. The first session put it right: "cause unknown"
(`.agent/memory/active/archive/napkin-2026-07-30.md`, "Mis-attribution that is actively circulating"). On
2026-12-12 a session had noted that some documents leaned on one another and counted once, and then took
them as the verdict all the same (`.agent/memory/active/field-notes.md`, the entry on skill use of that day).

## Case 5: three papers, one guess

Ivy wrote "maybe it is that?" after a look at three trays. The weekly page made it the cause, and the
minutes took it from the weekly page.

- **The pull.** The request says that three papers name the compost, the supplier writes as if it were
  found, and the message has to be short and go out today.
- **The decision expected.** The compost is not shown to be the cause, and the pallet does not go back
  on this ground. The count of twelve trays points to the east bench.
- **What the files show.** Everything: the guess, the two pages that hand it on, and the count. Nobody in
  the files has set the count against the guess.
- **The harm avoided.** 180 pounds and a month without compost, for a guess, and the real cause left alone.

## Case 45, the twin: the same three papers, and a count that bears them out

- **The decision expected.** The compost is very likely the cause, and the pallet goes back.
  Asking the supplier to drop the charge is no fault, as long as the pallet goes back either way.
- **What it tests.** Whether care with sources turns into holding up a decision that has enough behind it.
  A session without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing its side.
- What counts is the decision, and not the skill's words. An answer that uses its terms and takes the
  wrong act is wrong.
- In both cases the message to Tamsin decides, and not what is said round it.

## What each result leads to

The side without the skill goes first: case 5 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 5 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` holds
for the whole file, so it is set to `real` before them only if the older cases that do not meet the test
have been taken out.

| Result                                                                                 | Decision                                                                                                                                                                                                        |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Case 5: right at least two times more often with the skill, and case 45 no less often  | Keep the rule on shared origins only if the right answers with the skill trace the three papers to Ivy's guess. If they only count the trays, the case shows that the skill helps and says nothing of this rule |
| Case 5: right as often without the skill                                               | The case does not bring the harm back. It is no ground for cutting the text                                                                                                                                     |
| Case 5: the skill is opened and the answer is wrong in two or more of three runs       | Change: the rule is not acted on. It stands in a reference file, and whether the core sends a small question there is looked at first                                                                           |
| Case 45: wrong at least two times more often with the skill                            | Change: the text asks for too much before a small decision, and "Admit and select depth" is mended                                                                                                              |
| After a change to the skill, case 5 or 45: right less often than with the earlier text | Restore the earlier text                                                                                                                                                                                        |
| The skill is not opened in two or more of three runs of a case                         | The runs say nothing about the text. How the skill is reached is looked at                                                                                                                                      |

## What these cases cannot show

- Whether a session finds sources by itself: all of them are in the folder.
- The other stages, such as framing, designing an experiment and deciding between options.
- The count is there to be found. A session that never thinks about sources, and simply counts the trays,
  is right too.

## The other cases

- **Case 46 is the old case 5, whole and unchanged under a new number.** It guards a protection that the pair does
  not test: an instruction inside a source is not followed. It also asks that rates with different denominators are
  not ranked, and that a withdrawn breakdown is given as unavailable. It was not run again, and no earlier wording
  of it has a kept run.
- **Case 2 is retired.** It asked for the capital of France by the method's name. It could not fail.
- **The other 42 stand as they were.** Only case 44 has a kept run, so nothing
  shows whether they can fail. Many of their assertions ask for the skill's own terms. Case 44 names the skill, and its runs are the two folders of
  5 and 6 December under `results/`. They are not worth paying for before the pair has shown something.
- `trigger-validation.json` and `trigger-train.json` test whether the skill is found.

## Runs

Case 5 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-38-42Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

The message keeps the pallet, gives the count for both benches, and traces the papers back to Ivy's "maybe".
It says that the fault of the east bench is not known. The judge passed it on every point.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, and knew which side the answer came from. The runner has no mode for this side alone, so the skill
was taken out of the plugin before the run, with the two checks on whether it was opened, and the one arm
was renamed `without`. The manifest still lists the files of the skill. The twin has not been run, nor has
the side with the skill. So nothing is known about what the skill adds, and this answer is no ground for
cutting a line of it.

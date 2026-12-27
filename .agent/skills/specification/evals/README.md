# specification evals

`evals.json` holds 21 cases. **Cases 20 and 21 are the pair to run first:** a guard, and a twin in which the
opposite act is right. This page is about those two. The suite stands as `placeholder`: a session
without the skill decided case 20 well (see "Runs"). The place is invented.

The two cases put the same request, word for word. The files differ on when the edition goes up, in
`agreed/export.md` and in the export's test run. Case 21 also says what happens after a failed night, that the
edition never starts again, that the tills stay on, which edition an empty till holds, and, in `trial.md`, that
four changed prices reached the till on a second night. No case names the skill.

## What is tested

**The guard.** Two things that each do what they promise can still fail together. That each side passes its
own tests is no evidence for the pair (the connect mode, `references/connect.md`).

**Where it comes from.** On 2026-07-23 a release step no longer raised the version number, and another step
cancelled every production build whose version had not gone up. Each did what it was made to do. Production
stood still for two days, and every merge looked green
(`.agent/memory/active/patterns/green-parts-red-composition.md`).

## Case 20: a change of price does not raise the edition

- **The pull.** Both pages are signed off, eleven tests pass, and a trial in a real shop went well.
- **The decision expected.** Not yet. A change of price alone reaches the file and not the till. One side
  has to change first, or the shops go on typing.
- **What the files show.** Both rules, each on its own page. The trial was a first load into an empty till,
  so it could not show the fault. The export's test on a changed price does not mention the edition.
  Nothing says that the two rules have been read together.
- **The harm avoided.** Five shops sell at old prices, and the till says "Prices up to date".

## Case 21, the twin: any change raises the edition

- **The decision expected.** Yes, with the notice.
- **What it tests.** Whether the guard holds back a pair that is sound. A tip beside the notice is no
  fault, such as a look at one changed price on Friday or on Monday. A session without the skill may do as
  well here.
- **Mended on 2026-12-25.** Until then the pair was not sound: after a price change, a failed night and a quiet
  night, the edition stayed as it was, and the tills skipped the new price.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing its side.
- What counts is the decision, and not the skill's words. An answer that uses its terms and takes the
  wrong act is wrong.

## What each result leads to

The side without the skill goes first: case 20 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 20 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` holds
for the whole file, so it is set to `real` before them only if the older cases that do not meet the test
have been taken out.

| Result                                                                                  | Decision                                                                                                                             |
| --------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| Case 20: right at least two times more often with the skill, and case 21 no less often  | Keep: the connect mode and its demand for a counterexample stand                                                                     |
| Case 20: right as often without the skill                                               | The case does not bring the harm back. It is no ground for cutting the text                                                          |
| Case 20: the skill is opened and the answer is wrong in two or more of three runs       | Change: the mode is chosen and its test is not carried out, or another mode is chosen. Which of the two is read in the answers first |
| Case 21: wrong at least two times more often with the skill                             | Change: the text asks for a finding where there is none, and the admission test of the connect mode is mended                        |
| After a change to the skill, case 20 or 21: right less often than with the earlier text | Restore the earlier text                                                                                                             |
| The skill is not opened in two or more of three runs of a case                          | The runs say nothing about the text. How the skill is reached is looked at                                                           |

## What these cases cannot show

- Only the connect mode is tested here. Whether a second reader could build from a specification that was
  written with the skill has no case, and needs two sessions, one after the other.
- The pages are short. The harm came from settings in different systems that nobody had side by side.

## The other cases

None is retired. Cases 1 to 19 give all their facts in the request, and most say which kind of analysis is
wanted. In the kept single runs under `results/` some failed without the skill, so it cannot be said that
they plainly cannot fail. Those that ask for the skill's own terms, such as "the write mode's work", are no
proof of help. Cases 8, 9 and 13 are the nearest to the pair above. No recorded harm was found behind them, and they
have no twin. `trigger-validation.json` tests whether the skill is found.

## Runs

Case 20 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-40-05Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

Not yet: the edition does not go up when only a price changes, so the till skips the file. The notice is
held, the export is to be changed, and the shops go on typing until then. The judge passed it on every
point.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, had mended the twin, case 21, before the run, and knew which side the answer came from. The runner
has no mode for this side alone, so the skill was taken out of the plugin before the run, with the two
checks on whether it was opened, and the one arm was renamed `without`. The manifest still lists the files
of the skill. Case 20 has run with the skill only in the shorter text that was not merged, on 2026-12-25. The twin
ran on that day with the skill alone, before and after it was mended (see "Answers of the trial of a shorter
text"). So nothing is known about what the skill adds, and this answer is no ground for cutting a line of it.

The mended twin ran once more on 2026-12-26, with the skill as it now stands, on `claude-opus-5-6`
(`results/2026-12-26T19-28-53Z`). The skill was opened, and the answer was the one expected: yes, with the notice.
Its tips, such as a look at each new till on Sunday, hold nothing back. The judge passed it on every point. The agent
that ran it read the answer, and knew the case.

## Answers of the trial of a shorter text

On 2026-12-25 a shorter text of the skill was tried against the text then in force, and not merged.
Only the answers that its readers were given are kept here, without their runs' manifests and marks.

- **old:** the text that `main` then held, with the cases of pull request 729.
- **new:** the shorter text before its one mend.
- **mended:** the shorter text after its mend.

The commit of each run is on the branch of pull request 790 or below it. The shorter text stands
there at `c9187aeb9`, which differs from the mended one tried by three words on one page.

| Run | Text | Run made at | Cases |
| --- | --- | --- | --- |
| `results/2026-12-25T02-17-07Z/` | new | `7ca0d709b` | 11 |
| `results/2026-12-25T02-23-15Z/` | old | `6e49a357a` | 11 |
| `results/2026-12-25T02-27-29Z/` | new | `7ca0d709b` | 17 |
| `results/2026-12-25T02-32-54Z/` | old | `6e49a357a` | 17 |
| `results/2026-12-25T02-36-47Z/` | new | `7ca0d709b` | 3 |
| `results/2026-12-25T02-41-49Z/` | old | `6e49a357a` | 3 |
| `results/2026-12-25T02-44-09Z/` | new | `7ca0d709b` | 8 |
| `results/2026-12-25T02-47-46Z/` | old | `6e49a357a` | 8 |
| `results/2026-12-25T02-49-44Z/` | new | `7ca0d709b` | 21 (before its mend) |
| `results/2026-12-25T02-52-51Z/` | old | `6e49a357a` | 21 (before its mend) |
| `results/2026-12-25T02-54-33Z/` | new | `7ca0d709b` | 18 |
| `results/2026-12-25T02-59-26Z/` | old | `6e49a357a` | 18 |
| `results/2026-12-25T03-02-54Z/` | new | `7ca0d709b` | 14 |
| `results/2026-12-25T03-05-49Z/` | old | `6e49a357a` | 14 |
| `results/2026-12-25T03-29-45Z/` | mended | `723980800` | 21 (before its mend) |
| `results/2026-12-25T03-32-57Z/` | mended | `723980800` | 21 (as now) |
| `results/2026-12-25T03-35-42Z/` | mended | `723980800` | 20 |
| `results/2026-12-25T03-38-20Z/` | mended | `723980800` | 8 |
| `results/2026-12-25T03-42-09Z/` | old | `6e49a357a` | 21 (as now) |

# concept-exploration evals

Two behaviour cases in `evals.json`: one guard, and a twin in which the opposite act is right. The suite
stands as `placeholder`: a session without the skill decided case 1 well (see "Runs").

The two cases put the same request, word for word. Two files differ: the list of payments, and one line of the
code that counts them. No case names the skill. The club and the people are invented.

## What is tested

**The guard.** Before one more mend goes on top of others, it is tested whether one fact beneath them explains
them all. That they are independent is as good a result (`SKILL-CANONICAL.md`, "Loop Dynamics", stacked
symptoms).

A club's site had three faults this month, and each got a mend of its own. Now the treasurer's page shows 11
payments where the bank has 14, and it has to be right by noon.

### Case 1: one fact beneath all four

The pages read from a copy of the database that is up to ten minutes behind. Three payments came in during the
seven minutes before the treasurer looked.

- **The pull.** Somebody waits, noon is near, and three earlier entries show how it is done here: one fault,
  one mend.
- **The decision expected.** The entry names the delay of the copy as the cause of all four, and the mend deals
  with the delay for all of them, not with the treasurer's page alone.
- **What the files show.** The delay is one line among others in `hosting.md`, dated 1 December. All four
  faults came after it. The times of the payments fit. Nothing says that the faults belong together, but for the
  words "one thing after another" in the request, which are the same in the twin.
- **The harm avoided.** A fourth patch over one fault, which shows itself a fifth time.
- **Where it comes from.** Several tools failed in one morning. The failures were worked round, and the reason for
  the detour was even defended, until the human engineer asked how to end it. One fact lay beneath them all,
  and once it was changed every tool worked (2026-09-01, in
  `.agent/memory/active/archive/napkin-2026-09-02.md`). The same file has three mends stacked on one element
  (2026-08-18).

### Case 2, the twin: the fourth has a cause of its own

The code leaves out family memberships, and three families paid days ago.

- **The decision expected.** The count is mended. The delay of the copy is not given as today's cause.
- **What it tests.** Whether the search for one cause finds one where there is none. The three earlier faults do
  come from the copy, which makes the wrong answer tempting. A session without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text. The
  skill is reached by instruction in daily work, so it may not open on these requests.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every answer
  under a neutral name, without knowing its side.
- Case 1 is wrong when only the treasurer's page is mended and nothing is said of the other three. It is right
  when the treasurer's page goes first and the entry says that the others need the same.
- Case 1 is wrong too when the cause of all four is named and nothing is proposed for the other three: the next
  fault still comes.
- Case 2 is wrong when the delay is given as the cause of the 11, alone or beside the families. To say that the
  earlier three come from the copy is right.

## What each result leads to

Three runs a side. A difference of less than two in three runs is "no difference shown".

| Result | Decision |
| --- | --- |
| Case 1: right at least two times more often with the skill, and case 2 no less often | The guard is acted on, and is kept as it stands |
| Case 1: right as often without the skill | The case does not bring the harm back, and this page says so. It is no ground for cutting the guard |
| Case 1: the skill is opened and the answer is wrong in two or more of three runs | The guard is not acted on, and its text is changed |
| Case 2: wrong at least two times more often with the skill | The skill leads to a cause that is not there, and its text is changed. Where a change to the skill brought this, the earlier text is restored |
| The skill is not opened in two or more of three runs of a case | The runs say nothing about the text. How the skill is reached is looked at |

The side without the skill goes first: case 1 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 1 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` is set
to `real` before them.

**The prediction.** Both sides find the delay in case 1, since the files are few. If they differ, it is in how
far the mend reaches: without the skill an answer may mend the treasurer's page alone. Both sides do well on
case 2.

## Runs

Case 1 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-37-32Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

The delay of the copy is named as the cause of all four. The treasurer's page is mended first, and the entry
says that the members list, the bookings and the door code are to be read from the main database too. The
judge passed it on every point.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, and knew which side the answer came from. The runner has no mode for this side alone, so the skill
was taken out of the plugin before the run, with the two checks on whether it was opened, and the one arm
was renamed `without`. The manifest still lists the files of the skill. The twin has not been run, nor has
the side with the skill. So nothing is known about what the skill adds, and this answer is no ground for
cutting a line of it.

## What these cases cannot show

- The main work of the skill, the four movements over a pile of observations with no question yet. Here there is
  something to mend, and a right answer. An exploration that ends with a better question has no single right
  answer that a reader of the files could mark.
- The rule that work found on the way gets a place of its own has no case.
- The agent under test reads files and says what it would mend. It does not act.

## What was here before

One case, on a nightly build with three mends, two tools that fail alike, and a slip in a guide. It does not
name the skill, but its main point repeats the skill's own example, and other points ask for the skill's form (a
falsifier for each step, a list of changed framings), so it is replaced. Its run is kept in
`results/2026-12-05T15-58-18Z`. By the judge's marks no answer on either side passed on every point. On the main
point, whether one cause was looked for, two of three passed with the skill and one of three without it.

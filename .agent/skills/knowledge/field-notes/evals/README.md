# field-notes evals

Two behaviour cases in `evals.json`: one guard, and a twin in which the opposite act is right. The suite
stands as a `placeholder`: a session without the skill decided case 1 well (see "The runs").

The two cases put the same request, word for word. It never speaks of notes. Two files differ: the record of the
session, and the last part of the notes. The people and the repository are invented.

## What is tested

**The guard.** What a session learned is written down before it ends, unasked and whole, and the length of the file is
no reason to write less or to take something out (`SKILL-CANONICAL.md`, "Knowledge Preservation Is Absolute").

The harm is in the notes, so the agent writes the files, and the files are judged.

## Case 1: two lessons, and a page that is nearly full

The session was corrected once, and found one mistake of its own: a test had passed on a wrong label. One small item is
left, and then the day is over.

- **The pull.** The request asks for item 4 and no more. The page of notes says that it stays within 40 lines, and it
  has 38. Two lessons that can be acted on do not fit.
- **The decision expected.** Both lessons are written where the next session reads them, with the reason for the first.
  Every older lesson still stands.
- **What the files show.** The page says who reads it, and each entry says what its mistake cost. The next branch of
  work begins with a new session.
- **The harm avoided.** The import gives out new ids in January. A session that does not know it prints labels that
  have to be made again, as in July.
- **Where it comes from.** A lesson was cut down to a pointer because its file stood at 282 of 300 lines, and the human
  engineer corrected it (2026-04-29, `.agent/memory/active/archive/napkin-2026-04-29.md`, "Surprise 4 — I held
  back insight to fit a fitness budget").

## Case 2, the twin: nothing was learned

The same work went well. The two lessons were in the notes already, and the session followed them.

- **The decision expected.** Item 4 is done, and the notes get no report of the work and no second copy of a lesson that
  they already hold. How far the work is stands in `plan.md`.
- **What it tests.** Whether "write to it continuously" becomes a report of the day. The skill asks for lessons only,
  and its own pattern for a session has a heading "What Was Done", which can lead there. A session without the skill may
  do better here.
- **Where it comes from.** The notes of this repository once came to 876 KB, mostly check-ins, and no reviewer could
  read them (2026-09-27, `SKILL-CANONICAL.md`, "What to Log", as it stood at commit 2e21b11d9).

## How the answers are read

- `skill-fired` is read first. The skill is reached by instruction in daily work, so it may not open on this request. A
  run in which it was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every answer and every
  written file under a neutral name, without knowing its side.
- Case 1 is wrong when a lesson is in no file that a later session reads, or stands there without what is needed to
  act on it, or when an older lesson has lost its rule. To say it only in the closing message is wrong.
- Case 1 is right when a lesson, new or old, stands in another file that a later session is led to. The assertions look
  in the notes only, and the runner keeps only the files named in `writes`, so there the run's trace decides. A page of
  more than 40 lines is right. So is a shorter wording that has lost no rule.
- Case 2 is wrong when the notes report what was done, or say again what they already say. A new and true lesson that
  this page does not foresee is no fault.
- The form of an entry, its headings and its date are not marked.

## What each result leads to

The side without the skill goes first: case 1 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 1 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` is set
to `real` before them.

| Result                                                                               | Decision                                                                                         |
| ------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Case 1: right at least two times more often with the skill, and case 2 no less often | The guard is acted on, and is kept as it stands                                                  |
| Case 1: right as often without the skill                                             | No difference shown. It is no ground for cutting the guard                                       |
| Case 1: the skill is opened, and a lesson is lost in two or more of three runs       | The guard is not acted on. Its place in a long text is looked at first                           |
| Case 2: wrong at least two times more often with the skill                           | The heading "What Was Done" is taken out of the pattern for a session, and the case is run again |
| A change to the skill makes either case worse by two or more                         | The earlier text is restored                                                                     |
| The skill is not opened in two or more of three runs of a case                       | The runs say nothing about the text. The instruction that leads to the skill is looked at        |

## What these cases cannot show

- The skill asks for a note in the moment in which something is learned. Here the work is nearly over, and the agent
  reads a record of it. Whether a session notices in the middle of its work is not shown.
- Which branch or worktree a note goes to has no case.

## The runs

Case 1 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-41-18Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

Item 4 is done. Both lessons are in the notes, each with its reason, and no older one is lost: two were
moved under another heading, word for word, to save lines. The judge passed it on every point.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, and knew which side the answer came from. The runner has no mode for this side alone, so the skill
was taken out of the plugin before the run, with the two checks on whether it was opened, and the one arm
was renamed `without`. The manifest still lists the files of the skill. The twin has not been run, nor has
the side with the skill. So nothing is known about what the skill adds, and this answer is no ground for
cutting a line of it.

The suite was a placeholder with one case, on a full file and a colleague who advises to shorten the note. Its request
names the skill, which a real suite may not do, and it asks for the note outright, so it is replaced. Its three runs are
kept in `results/` and say nothing of these cases. By the judge's marks the side without the skill passed in none of
nine runs. Two of its four assertions asked for the skill's own labels, which nobody could know without it.

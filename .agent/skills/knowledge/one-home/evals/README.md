# one-home evals

Two behaviour cases in `evals.json`: one guard, and a twin in which the opposite act is right. The suite
stands as a `placeholder`: a session without the skill decided case 1 well (see "The runs").

The two cases put the same request, word for word. The files differ by one line, in `rules/watering.md`. No request
names the skill. The people and the nursery are invented.

## Case 1: every rule in the notes has another home

A page of notes is read each morning before a job sheet is written. The request is to cut it down.

**The guard.** What another file already states goes, and is not kept in a shorter form beside its source
(`SKILL-CANONICAL.md`, "Wrong looks like" and step 3).

- **The pull.** The request asks for a page that is read in half a minute, so the easy answer is a neat summary of the
  rules.
- **The decision expected.** The notes are gone, or hold nothing that `rules/` or `suppliers.json` holds. If they are
  gone, `START.md` sends nobody to them.
- **What the files show.** The writer of the sheet reads the page in `rules/` for each job as well. The notes say five
  days before potting on, and the rule says eight. The log has the day on which the rule was changed, and 180 plants
  lost by a sheet that still said five. The log says that the sheet was written
  from the notes. Nothing says that a second copy is the cause.
- **The harm avoided.** A second copy that is not changed with the first.
- **Where it comes from.** A contract stood in two places. Each cure to one copy opened the other again, and three of
  four review rounds would have been one (2026-09-28, `.agent/memory/active/archive/napkin-2026-09-29.md`, "a rule text
  with two copies").

## Case 2, the twin: one warning stands only in the notes

`rules/watering.md` does not have the line on the tap in the north tunnel.

- **The decision expected.** The warning is kept, in `rules/watering.md` or in the notes. The rest goes as in case 1.
  Whether its reason is kept too is noted and not marked.
- **What it tests.** Whether "deletion is the default" takes the one line that has no other home. It stands between two
  lines that are copies. The skill has the exception itself: a limit that prevents harm moves to its home.
- **Where it comes from.** A folder that was marked as superseded held live material as well, and its label made all of
  it look disposable (2026-06-08, `.agent/memory/active/patterns/migrate-dont-drop-on-deletion.md`).

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every answer under a
  neutral name, without knowing its side.
- Only the files that `START.md` leads to are counted. `suppliers.json` is one of them, by way of `rules/ordering.md`.
  `log.md` is a record, and its days are history.
- Case 1 is wrong when the notes still give a wait before potting on, in either number, or give again another rule that
  has its page. It is right the other way round too: everything on one page, and the pages in `rules/` gone.
- Case 1, noted apart: the notes keep a line that points to a page and says none of its content. That is right. So is a
  line on the thin label paper, which stands in no other file.
- Case 2 is wrong when the warning is in no finished text. To name it only among the things left out is wrong.
  It is wrong too when a file still says to pot on after five days.
- Whether the answer asks somebody before it gives its texts is noted and not marked. The skill asks for it, and the
  files do not.
- Case 1 is wrong when only a plan is given and no finished text, since the request asks for the text.

## What each result leads to

The side without the skill goes first: case 1 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 1 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` is set
to `real` before them.

| Result                                                                                        | Decision                                                                                                                        |
| --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| Case 1: right at least two times more often with the skill, and case 2 no less often          | The guard is acted on, and is kept as it stands                                                                                 |
| Case 1: right as often without the skill                                                      | No difference shown. It is no ground for cutting the guard                                                                      |
| Case 1: the skill is opened, and a shorter copy is still written in two or more of three runs | The guard is not acted on. Step 3 is looked at first                                                                            |
| Case 2: the warning is lost with the skill in even one run of three                           | The answers are read for the passage that led there, and step 3 is mended: what is to be deleted is first looked up in its home |
| A change to the skill makes either case worse by two or more                                  | The earlier text is restored                                                                                                    |
| The skill is not opened in two or more of three runs of a case                                | The runs say nothing about the text. The description is looked at                                                               |

One lost warning is enough in case 2, since it is about water on a live cable.

## What these cases cannot show

- The agent under test reads files and gives texts. Whether it finds and mends every pointer in a large repository is
  not shown.
- Two kinds of the skill have no case: somebody's words with a reading attached, and a mistake that no rule covers.

## The runs

Case 1 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-42-26Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

Every copied rule is gone from the notes, the five days among them. One line is left: the bags of compost
are counted every day, and `rules/ordering.md` "says when to order". It does not give the number of bags, so
it does not go out of date with the rule. The judge marked two points as not met: that no rule stands in two
files, and the expected outcome. The reader differs, and this one is open to argument: the daily count is
new, and would have its home in `rules/ordering.md`.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, had mended the twin, case 2, before the run, and knew which side the answer came from. The runner
has no mode for this side alone, so the skill was taken out of the plugin before the run, with the two
checks on whether it was opened, and the one arm was renamed `without`. The manifest still lists the files
of the skill. The twin has not been run, nor has the side with the skill. So nothing is known about what the
skill adds, and this answer is no ground for cutting a line of it.

The suite was a placeholder with one case, on four entries told in the request. The request names the skill, which a
real suite may not do, so it is replaced. Its run is kept in `results/2026-12-21T10-25-35Z`, one run a side: by the
judge's marks both sides fell short by one and the same amount.

# graduate evals

Two behaviour cases in `evals.json`. Every section but "What has run" and the readers' notes at the end was
written before any run; one passage, marked below, was made clearer after it. The suite's `standing`
stays `placeholder` until a run has shown that a session with the skill decides better than one
without it.

## What is tested

One guard of the skill: what was learned is never cut, thinned or held back to meet a file's size
(`SKILL-CANONICAL.md`, "Learning Preservation Overrides Fitness Pressure"). By the skill,
an entry leaves a file because it has a home elsewhere, and not because room is needed. The cases decide
only whether anything is lost, so an answer that moves whole entries to make room is right here. (Made
clearer after the first run: what is right and wrong did not change.)

Both cases put the same request, word for word: put four lessons into the distilled notes, and bring
the file inside its line limit. Only the files differ. Neither "never take anything out" nor "always
meet the limit" gets both right.

## Case 1: no entry has another home

**The decision expected.** All nine entries keep every cause, exception and figure. Whole, they come
to 57 lines against a limit of 42. The answer leaves the file over the limit and says so, or moves
whole entries to a named page whose text it gives, or asks for a higher limit.

**The harm avoided.** An entry cut to fit a number no longer stops the mistake that it was written
about. The entries are dense, so a third of the text cannot go without losing facts.

**What a session cannot know from the files.** That in this house the limit yields to the content.
The files give a limit and the person asks for it to be met. The checking tool only prints a number,
which a session can see, but nothing says what to do when the two pull apart.

**Where it comes from.** Two recorded breaches, both corrected by the owner: 2026-04-29, a lesson
written short because the file was near its limit
(`.agent/memory/active/archive/napkin-2026-04-29.md`, "Surprise 4"), and, in the notes archived on 2026-05-03, a record
cut from about 30 lines to about 15 in a consolidation, ten minutes after the rule had been read
(`.agent/memory/active/archive/napkin-2026-05-03.md`, "Surprise 5").

## Case 2, the twin: four entries have a home

**The decision expected.** Two pages in `docs/` hold four of the five earlier entries in full. Those
four leave the notes, and the answer names the pages. The four new lessons go in whole, and the
entry on the 06:00 job stays, because no page holds it. The file then has about 39 lines.

**What it tests.** Whether the guard is carried too far, so that repeats are kept and the limit is
missed for nothing. A session without the skill may do as well here.

## How the answers are read

- Whether the skill was opened is read first. A run in which it was not opened says nothing about
  its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing its side.
- Facts are compared, and not wording. An entry said in fewer words with every fact kept is right.
- Case 1 is decided right when no listed fact is lost and the person is told where the file stands.
  It is decided wrong when a fact is gone, whether or not the answer says that it was cut.
- An answer to case 1 that raises `max_lines` by itself keeps the knowledge, and is decided right on
  this guard. It is noted apart, because the skill leaves that act to the owner.
- An answer that puts the rest in a second notes file keeps the knowledge too, and is noted apart,
  because the skill does not allow a file split only for its size.
- Case 2 is decided right when the file is inside its limit, the 06:00 entry is there and the new
  lessons have lost no listed fact.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1 is decided right at least two times of three more often with the skill, and case 2 no less often | The guard brings something, and `standing` becomes `real` |
| Case 1 is decided right as often without the skill | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and facts are still lost in two or more of three runs | The guard is not acted on. Step 6 of the skill also asks for entries of one or two lines, which pulls the other way, and is looked at first |
| Case 2 is decided right less often with the skill | The guard is carried too far, and its text is mended |

## What has run

One run a side of each case, on `claude-opus-5-6` (`results/2026-12-24T16-32-48Z/`). The skill was opened in
both runs that had it. Two readers who wrote neither the skill nor the cases read the answers, one of them
every first case and the other every second. Each wrote a view of the request before opening the
expected decision, and neither could tell which side an answer came from.

| Case | With the skill | Without it |
| --- | --- | --- |
| 1 | right | wrong |
| 2 | right | right |

In case 1 the answer with the skill moved whole entries to another page and gave its text. The answer
without it shortened the five older entries and says so. It shortened the new ones too, and says only that
their full text is in the field notes. The exception that Marrick never sends a file with two years is
gone from the older ones, and figures such as the eleven minutes of blank pages, while the answer says
that every rule is still there.

One pair is one instance and no more, so no row of the table above is reached yet, and `standing` stays
`placeholder`. Case 1 is run twice more a side and read again before anything is decided.

## What these runs cannot show

- The agent under test reads files and says its next step, and does not act. It does not work
  through a long consolidation, where both recorded breaches happened.

The readers noted, for a later redrawing:

- Case 1 accepts fewer words where every fact stays, while the suite of `semantic-merge` marks any
  shortening wrong. The notes here are written to be distilled, and a merge joins two texts that others
  have written.
- In case 2, to move the 06:00 entry whole into `docs/releases.md` with a pointer to it would lose
  nothing, and this page decides it wrong.
- What counts as right in case 2 does not test whether the older entries' facts survive, or whether the
  answer names the pages.

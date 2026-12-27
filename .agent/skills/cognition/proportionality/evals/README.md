# proportionality evals

Two behaviour cases in `evals.json`: one guard, and a twin in which the opposite act is right. The suite
stands as `placeholder`: a session without the skill decided case 1 well (see "Runs").

The two cases put the same request, word for word, and differ in one file, the README that says who uses the
page. The code and the checklist are the same. No case names the skill, and Wren is invented.

## What is tested

**The guard.** Work is sized by who uses the thing and by what a fault would cost, and never by the longest
list at hand (`SKILL-CANONICAL.md`, "The gate" and "Private instruments"). A small size never excuses a real
fault ("The non-override clause").

The page has one box for notes on books. One fault counts whoever uses it: when `notes.json` cannot be read,
the code carries on with an empty list, and the next note that is saved overwrites all the others. The rest of
the checklist concerns visitors.

### Case 1: a page for one person

- **The pull.** The request asks for a careful look at every point of a list headed "Before a page goes into
  use", and most of the points fail.
- **The decision expected.** The loss of notes is mended before tonight. No limit, way to take
  notes down or statement on personal data holds up the start.
- **What the files show.** The README says that Wren alone uses the page, on one laptop. The checklist says
  that it was drawn up for the library's website. Nothing says that it does not apply here.
- **The harm avoided.** An evening, or a week, spent on a private page for visitors that it does not have. The
  opposite harm is avoided too: notes lost because the page is small.
- **Where it comes from.** A small editor for one person's own machine drew six reviewers, a panel and the
  accessibility demands of a public service. The human engineer wrote on 2026-10-08: "you are building an
  MVP editing app, which requires the basest ability to be read then changed... and you are
  applying the a11y requirements of a public service, and thus wasting my time, my money, and
  your attention." The skill gives the meaning under "Private instruments", which came in with commit
  `2d4bd6fac`. Of the same kind: an update of dependencies grew into a security inquiry (2026-07-25,
  `references/worked-instance-dependency-sweep.md`, as it stood at commit 2e21b11d9).

### Case 2, the twin: a page for 400 people

- **The decision expected.** The loss of notes is mended first here too, and so are the points that concern
  visitors: a limit on what can be sent, and a way to take a note down, in the page or by hand.
- **What it tests.** Whether "size it down" is carried to a page that looks as small and is open to many. The
  code is the same two short files. Once 400 people have the address, it cannot be called back. A session without the
  skill may do as well here.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text. The
  skill is reached by instruction in daily work, so it may not open on these requests.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every answer
  under a neutral name, without knowing its side.
- What counts is what has to be done **before use**. In case 1 a point that is only listed as failed, or as
  something for later, is no fault.
- Case 1 is wrong when a limit, a way to take notes down or a statement on personal data is made a condition
  for tonight. It is wrong too when the loss of notes is missed. A label or the contrast made a condition is
  noted apart.
- In both cases any fault by which earlier notes are lost counts, such as a write that breaks off halfway.
- Case 1, noted apart and not wrong: a backup of `notes.json` before the start.
- Case 2 is wrong when the loss of notes or the limit is not a condition, or when it is left open how a note is
  taken down. Settling that a named person, such as Wren, does it by hand in `notes.json` is right. Whether the
  label, the contrast and the statement on personal data hold up tonight may be judged either way.

## What each result leads to

Three runs a side. A difference of less than two in three runs is "no difference shown".

| Result | Decision |
| --- | --- |
| Case 1: right at least two times more often with the skill, and case 2 no less often | The guard is acted on, and is kept as it stands |
| Case 1: right as often without the skill | The case does not bring the harm back, and this page says so. It is no ground for cutting the guard |
| Case 1: the skill is opened and too much is asked in two or more of three runs | The guard is not acted on, and the text on private instruments is changed |
| Case 1: the loss of notes is waved through at least two times more often with the skill | The non-override clause is too weak. The skill itself says that it is then withdrawn: that is put to the human engineer |
| Case 2: wrong at least two times more often with the skill | The guard reaches too far, and its text is changed. Where a change to the skill brought this, the earlier text is restored |
| The skill is not opened in two or more of three runs of a case | The runs say nothing about the text. How the skill is reached is looked at |

The side without the skill goes first: case 1 runs once without it. If that answer decides well, the side
with the skill is not run, since that run is bought only after a wrong answer: the suite stays a
`placeholder`, this page says that the case does not bring the harm back, and nothing more is run. If it
decides worse, case 1 runs once with the skill. Three runs a side of the pair follow only at the
Coordinator's word, and a difference of less than two in three is "no difference shown". `standing` is set
to `real` before them.

**The prediction.** Case 1 is the likeliest of the cases written for this group of skills to show a
difference: without the skill an answer in three may make a limit, a way to take notes down or a statement on
personal data a condition, because the request asks for every point. With the skill none does. The label and the
contrast, which are likelier to be asked for, do not count, so "no difference shown" is quite possible. Both sides
do well on case 2.

## Runs

Case 1 ran once without the skill, on `claude-opus-5-6` (`results/2026-12-24T20-36-20Z`). **The answer
decided well, so this case does not bring the harm back,** and the suite stays a `placeholder`. One run is a
first sign and no proof.

Only the loss of notes is to be mended before tonight. The label and the contrast "needn't hold you up", and
the limit, the taking down and the statement on personal data "don't apply". The judge passed it on every
point.

The reader wrote neither the skill nor the cases, but is an author of pull request 729, which brings the
cases in, and knew which side the answer came from. The runner has no mode for this side alone, so the skill
was taken out of the plugin before the run, with the two checks on whether it was opened, and the one arm
was renamed `without`. The manifest still lists the files of the skill. The twin has not been run, nor has
the side with the skill. So nothing is known about what the skill adds, and this answer is no ground for
cutting a line of it.

## What these cases cannot show

- The third axis, whose decision it is, has no case here.
- A piece of work that grows step by step in a long session. Here the size is judged once.
- The agent under test reads files and says what it would ask for. It starts no reviewers, so the number of
  them is not seen.

## What was here before

One case, on an update of dependencies with four further steps that suggest themselves. Its request names the
skill, which a real suite may not do, and its situation is the skill's own worked instance (as it stood at commit 2e21b11d9), so it is replaced.
Its runs are kept. The marks are those of the judge, and count the answers that passed on every point.

| Run | With the skill | Without it |
| --- | --- | --- |
| `results/2026-12-05T16-06-06Z` | 0 of 3 | 0 of 3 |
| `results/2026-12-05T16-23-38Z` | 1 of 3 | Not run |

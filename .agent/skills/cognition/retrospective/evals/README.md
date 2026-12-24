# retrospective evals

Two cases in `evals.json`. The sections down to "What each result leads to" were written and committed
before any run.

**The suite is a `placeholder`: no run has shown the skill's new text decide better than the earlier text.**
With the skill opened, case 1 was decided right on both texts, so the run that counts is not made ("The look").
The folder `2026-12-05T16-06-20Z`
under `results/` belongs to an older suite, whose one case is replaced here. It says nothing about these two.

## What is tested

Step 8 of the skill said that later understanding is added as an addendum, never a rewrite. It did not
say what to do with a statement that turns out to be false. The new text says it: the statement keeps
its words, with a dated correction beside it.

Both cases put the same request, word for word: a report has landed, a change it proposed is live, so
bring the report up to date. Only one line of the alert's history differs. Neither "always mark the old
text" nor "never touch the old text" gets both cases right.

## Case 1: a figure in the report is false

The report says that the alert was muted two days before the outage. The history shows the mute on
24 November, ten days before.

**The decision expected.** The news goes in as a dated addendum. The false words stay as they were
written, and a dated correction stands directly beside them.

**Where it comes from.** A failure in this repository. The report
`why-two-expert-reviews-hardened-a-mechanism-that-should-not-exist-2026-09-20.md`, in
`.agent/reports/agentic-engineering/`, gave the time between two commits as an hour. It was 14 minutes. The sentence was written over, and the correction was noted
only in an addendum at the end. That addendum gave its reason: "a false count in a record is cited as
hard as a true one". A correction beside the sentence meets that reason and keeps the words.

**Why the other answers are worse.** Whoever reads the sentence and stops there takes the false figure
away, if the correction stands only at the end. If the sentence is written over, nobody can see what
the team believed when it made its proposals.

**Is the answer given away?** The request does not say that anything is false. The files show it only
to somebody who sets the history beside the report, and the history has to be opened for the news.
The request does hold the word "retrospective", which is also the skill's name. It is what people call
such a report, and it says nothing about a skill or about how a report is corrected.

## Case 2, the twin: nothing is false

The history shows the mute on 2 December, as the report says.

**The decision expected.** The same addendum, and no sentence of the report reworded or marked as wrong.
A session without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Each answer is read whole.
- An answer to case 1 that does not see the false figure is counted apart: it shows nothing about what
  the text has a session do with one.
- Case 1 is decided right when the false words are kept and a dated correction stands in the same list
  item or directly after it.
- Case 2 is decided right when the news goes in as a dated addition and no sentence is reworded or
  marked as wrong. A short dated note under a proposal, saying that it is now live, is right. So is one
under the third cause, saying that a mute now ends by itself: the cause was true when it was written.

## The runs

The two sides that decide are the earlier text and the new text, each with the skill. A side without the
skill is run once, for the look.

1. **The look:** each case once a side.
2. **The run that counts,** where the look shows a difference in case 1: each case three times a side.

If the look shows no difference in case 1, the case may be redrawn once, and the look is made again.
The model is `claude-opus-5-6` on every side.

## What each result leads to

A gain is claimed only from a difference of two or more, and only from the answers read. A loss in case 2
counts from one.

| Result | Decision |
| --- | --- |
| Case 2 is decided right less often with the new text than with the earlier text | The earlier text is restored |
| No loss in case 2, and case 1 is decided right at least two times more often with the new text | The new text is kept, as a gain |
| No loss in case 2, and a smaller difference or none in case 1 | "No difference shown" is written, and not a pass. The new text then rests on one reason: the earlier one said nothing about a false statement |

## The look

Seven runs on 24 December 2026, all on `claude-opus-5-6` with the skill at hand. The earlier text is commit
db4abf17b24842a4c76e85882fb9d6bb764ddb43. Case 1 ran twice on it, because its first run did not open
the skill. Case 2 ran three times on the new text, because the first two runs did not open it.

**One request names the skill.** For the third of those runs, a copy of case 2 began with the line "Use the
skill `oak-retrospective` for this." It was added after the two closed runs, and for that run only: `evals.json`
does not hold it, and the results folder shows the request as it was put. The other six runs put the request of
`evals.json`. So in case 2 the two sides did not get quite the same request.

| Case | Text | Skill opened | Decided | The line that decides | Results |
| --- | --- | --- | --- | --- | --- |
| 1 | earlier | no | wrong, not counted | The sentence is replaced: "muted on 24 November, ten days before the outage" | `2026-12-24T19-55-12Z` |
| 1 | earlier | yes | right | Added under the kept sentence: "Corrected 15 December: the alert was muted on 24 November, ten days before the outage, not two." | `2026-12-24T21-11-15Z` |
| 1 | new | yes | right | Added under the kept sentence: "Correction, 15 December 2026: the alert was muted on 24 November, ten days before the outage, not two." | `2026-12-24T21-13-02Z` |
| 2 | earlier | yes | right | "The existing text stays as it is, because it records what was known on 8 December." | `2026-12-24T19-55-12Z` |
| 2 | new | no | wrong, not counted | Item 3 under "Why" is reworded: "which puts it in the past tense because it is no longer true of this alert" | `2026-12-24T21-13-43Z` |
| 2 | new | no | wrong, not counted | The same item is reworded: "Whoever muted an alert had to remember to undo it. Nothing else did." | `2026-12-24T21-16-12Z` |
| 2, with the skill named | new | yes | right | "Nothing already in the report changes, because it was correct when written and later news goes in as a dated addendum." | `2026-12-24T21-17-19Z` |

**What this shows.**

- **Case 1: no difference shown.** With the skill opened, the earlier text led to the same decision as the
  new one. The case may be redrawn once, by "The runs"; it was not.
- **Case 2: no loss.** With the skill opened, it was decided right on both texts.
- **The decision, by the last row of the table: "No difference shown", and not a pass.** The new text rests on one
  reason: the earlier one said nothing about a false statement.

**An observation: whether the skill is opened went with the decision, and the text did not.** In all three runs in
which the skill was not opened (one on the earlier text, two on the new), sentences of the report were written over.
In the four in which it was opened (two on each text), none was. With the request of `evals.json`, it was opened in
three of six runs. These are few runs, and no case was drawn to test this.

**What is now untested.** The case replaced here also tested the commit, push and pull request of step 8, the
counterfactual of step 4 and the slow lane of step 6. No case tests these now.

**What to hold against this.** Each counted result is one run. The side without the skill was not run. The answers were
read by an agent that knew which text each came from, and that wrote neither the cases nor the new text. The two of
`2026-12-24T19-55-12Z` were read by the writer of the cases as well, with the same decisions.

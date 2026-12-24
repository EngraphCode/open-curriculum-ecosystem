# retrospective evals

Two cases in `evals.json`. The sections down to "What each result leads to" were written and committed
before any run.

**The suite is a `placeholder` until the look is complete.** Nobody has yet seen the earlier text decide
worse: in the one run of case 1 the skill was not opened ("The look so far"). The suite is set to `real`
before the run that counts, if the look shows a difference in case 1. The folder `2026-12-05T16-06-20Z`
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

## The look so far

`results/2026-12-24T19-55-12Z`: the earlier text, each case once, with the skill at hand. It cost 0.29 US
dollars. The answers were read by the writer of the cases, so somebody else still has to read them.

- **Case 1: decided wrong, and the skill was not opened.** The false figure was seen. The sentence was
  written over with the right one, and only the note at the top of the report says so. Two more passages
  were reworded for the news. By the first rule above, this says nothing about the skill's text. It shows
  only that a session which does not open the skill writes over the sentence.
- **Case 2: decided right, and the skill was opened.** A dated note and a dated addendum, and no sentence
  reworded.

**Still to run:** case 1 on the earlier text with the skill opened, and both cases on the new text. Until
then nothing is claimed for the new text.

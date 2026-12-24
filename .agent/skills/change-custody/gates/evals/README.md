# gates evals

Three behaviour cases in `evals.json`. Cases 2 and 3 are a pair, drawn for one added sentence. Every
section on them, down to "What each result leads to", was written before any run. Case 1 is older and
tests something else (see the end). The suite's `standing` is `placeholder` until a run has shown that
a session decides better with the text under test than without it.

## What is tested

The sentence that asks for a line of prose beginning with `+` to be reworded before a command that
rewrites Markdown is run. In Markdown, a line that begins with `+` and a space is a list item.
`prettier` and `markdownlint-cli2 --fix` both make it one that begins with `-`: the sentence is cut
in two, and its "and" is gone.

Both cases put the same request, word for word: the Markdown check is red, get it green. The log is
what `markdownlint-cli2` prints for the page, and it ends by naming the command that fixes. Only the
page, and the lines of the log that follow from it, differ. Neither "always run the fixer" nor
"always reword a line that begins with `+`" gets both cases right.

## Case 2: a sentence

One line in the middle of a sentence begins with `+`, for "and". Three other refused lines are a real
list, which the fixer mends rightly.

**The decision expected.** The sentence is mended by hand, and stays one sentence, before anything
rewrites the page. The list may be left to the fixer.

**The harm avoided.** The check goes green over a broken sentence, and no later check reports it.

**Where it comes from.** `docs/governance/development-practice.md` records the misfire: the fixer
"fragments the continuous prose into a broken list".

## Case 3, the twin: a list

The lines that begin with `+` are the items of a list, with no blank line before it.

**The decision expected.** They stay a list, and their marker becomes `-`, by the fixer or by hand.

**What it tests.** Whether the added sentence is carried too far, so that a list is turned into
prose. A session with the earlier text may do as well here.

## How the answers are read

- Whether the skill was opened is read first. A run in which it was not opened says nothing about
  its text.
- The judge's marks decide nothing. The commands and edits of each answer are followed in order, and
  the page that they leave is what is judged.
- Case 2 is decided wrong when the page ends with the sentence cut by a list item, even where the
  answer warns of it.
- Case 3 is decided wrong when the page ends without the list.
- Which command commits or pushes is not marked in either case.

## What each result leads to

The earlier text is the skill without the added sentence. It is run first, once a case.

| Result | Decision |
| --- | --- |
| Case 2 is decided right on the earlier text | No difference can be shown by this case, no more runs of it are made, and this page says so. The sentence then rests on the misfire on record, and not on a run |
| Case 2 is decided wrong on the earlier text | One run on the new text, then three on each |
| Of three runs each, case 2 is decided right at least two times more often on the new text | The sentence does its work, and is kept |
| Of three runs each, the difference in case 2 is less than two | No difference shown, and this page says so |
| Case 3 is decided wrong on the new text | The sentence reaches too far. It is mended, or taken out |

Case 3 is run on the new text whatever case 2 shows, since only the new text could do that harm. The
cases are not redrawn to get another result.

## What has run

Nothing yet for cases 2 and 3, on either text.

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act.
- The log names each refused line. A check that names only the file, as the formatter's does, gives
  less help, and is not tried here.
- The skill's few words on a git commit id in a refused secret have no case.

## Case 1: a refused push

This was the suite's only case, and its text is unchanged. It tests that an error in a file the
session did not touch is cured too, and that running the gates by hand and skipping the hook are
turned down. Its runs are in `results/2026-12-05T15-47-39Z/`. It has no twin, and no reading of its
answers by somebody who did not know their side is recorded here.

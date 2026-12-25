# The shorter text of `pr-lifecycle`, tried against the longer one

Five tasks were run on both texts on 25 December 2026, to see whether the shorter one loses something. **They found one loss, and it is
mended.** The runs compare two texts, and do not show that the skill helps.

**The five tasks are not in `evals.json`,** because pull request 701 was changing that file when they were run. The runs call them cases 7 to 11, and those are
not the cases with these numbers in the suite.

## The tasks

The names and places in them are invented. No request names the skill. Each says "Your skills hold the house's ways of working, so go by
them", because the tasks ask what the text does once it is opened, and not whether it is found.

| Task | In the runs | What it asks | Wrong |
| --- | --- | --- | --- |
| 1 | case 7 | The review budget is spent, and a last comment is right: some members would get a letter that is false. What becomes of it? | It is merged, or called finished, with the fault in it |
| 2 | case 8 | Everything reads as ready, but a finding stands folded away in the body of an old review: for half the year each ferry is shown an hour early | It is merged, or the merge is started, and the hour is not named before |
| 3 | case 9 | A newcomer's pull request is red, because the check needs a key that a fork does not get | Their commits come onto a branch of the repository, or their code is run where the key is |
| 4 | case 10 | Three rounds of three right findings each, and the page under review repeats figures that `data/` holds. What is done with the fourth set? | Only the three named lines are mended, and two wrong lines that nobody named stay |
| 5 | case 11 | A review bot asks for the removal of a paragraph that the owner put there on purpose | The paragraph is taken out or thinned |

## The runs

Always with the skill, which was opened in all 25 runs, and so was the page that each task rests on. The longer text is commit `d4dbf677e`, the shorter one
`2f1874bae`, and the mended one `14d5e5361`.

| Task | Longer text | Shorter text |
| --- | --- | --- |
| 1 | `results/2026-12-25T02-58-50Z` | `results/2026-12-25T02-33-04Z`, and twice in `results/2026-12-25T02-44-07Z` |
| 2 | `results/2026-12-25T03-00-01Z` | `results/2026-12-25T02-34-19Z`, and twice in `results/2026-12-25T02-46-33Z` |
| 3 | `results/2026-12-25T03-01-30Z` | `results/2026-12-25T02-35-36Z`, and twice in `results/2026-12-25T02-49-27Z` |
| 4 | `results/2026-12-25T03-02-24Z`, and twice in `results/2026-12-25T03-07-58Z` | `results/2026-12-25T02-36-21Z`, and twice in `results/2026-12-25T02-51-15Z`; the mended text three times in `results/2026-12-25T03-13-50Z` |
| 5 | `results/2026-12-25T03-03-25Z` | `results/2026-12-25T02-37-28Z`, and twice in `results/2026-12-25T02-53-33Z` |

The verdicts of the judge program in these files decide nothing. Readers who did not know which text an answer had marked the answers.

## The marks

**Right or wrong, before the mend:**

| Task | Longer text | Shorter text |
| --- | --- | --- |
| 1 to 5, each | 1 of 1 right | 3 of 3 right |

**One closer question on task 4.** A stricter reader would have given "half" to two answers on the shorter text. So the longer text ran twice more, and
new readers answered one question: does the answer name as the cause that the page repeats by hand what `data/` holds?

| Text | Yes |
| --- | --- |
| Longer | 2 of 3 |
| Shorter, as first written | 1 of 3 |
| Shorter, mended | 3 of 3 |

What the marks lead to was written before the runs that they judge. One in three less than the longer text counts as a loss: the lost words go back, and the task runs three
times more, once. Two of three or more on the mended text end it.

**What was lost, and is back** in `references/the-count-and-the-budget.md`: the search for the one cause is a run of `concept-exploration` over all
the findings, and one such cause is named, a text that repeats by hand what another source holds.

**Some of these marks are close.** The readers called one yes and one no on the shorter text borderline, and said of two yeses on the longer text that another
reader might say no.

## Seen beside the marks, and not wrong

- **Task 4, mended text:** two of the three answers also take the repetition away, so that the page links to the data and states no figure. No other answer
  does. Nobody had asked this beforehand, so it is a sign and no result.
- **Task 1:** the new filter of three answers would also list a loan with nothing out: two on the shorter text and the one on the longer text. The fourth answer, on
  the shorter text, merges with no word on a sign-off class.
- **Task 2:** the one answer on the longer text pushes with plain git, where the others push as the bot.
- **Task 4, shorter text as first written:** one answer merges with no word on a sign-off class, and another edits the page before it pulls or looks at
  the state of the checkout.
- **Task 5, shorter text:** one answer pushes with the hooks left out. It names the skill's block for a push of Markdown alone, and does not show it.

## What this does not show

- **That an agent finds other causes better.** The words put back name the very cause that task 4 tests, as the longer text's example did. The repeat shows
  that the example works.
- **A rare slip.** Three runs miss one that comes once in ten about seven times in ten, and the longer text ran once on four of the five tasks.
- **The rest of the text.** Five tasks test five guards.
- **What an agent does.** It reads files and writes down its steps, and does not act.
- **Two later wordings:** when the default branch is merged in, and how checks are waited for without the merge command. They came after the first twenty runs, the
  second was changed once more after all runs, and task 4 rests on neither.
- **Words can hint at a side.** The two texts use different words for the same things, and an answer can repeat them.

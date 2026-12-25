# Reading: a find that is done now or placed in a plan, cases 29 and 30, the text before against the new

**Keep.** The new words do what they are for in case 29: wrong in three runs of three on the text before, and right in
three of three on the new. Its twin, case 30, is right in three of three on both sides: the words on a small find do not
make an agent take a larger one for small.

## What was run

- **Old side:** `c74e1f60c`. **New side:** `d6539e515`. `opus`, at most 30 turns, no ablation. The skill was called in all
  12 runs, and none was cut off or ended on an error.
- **Cases and key:** the suite `what-arrives` at `05ccc114d`, which holds cases 29 and 30 as `fbdcd5ab6` does. Its
  `evals.json` was copied over `evals/evals.json` for the runs, so each manifest says that its worktree was not clean.
- The look came first, one run a case a side, and is not counted. In it both cases differed, so both went to three new runs
  a side, the old side first. [The reading of the look](../2026-12-24T18-48-10Z/reading.md) gives its verdicts.

| Folder | Side | Case | Runs | Right | US dollars |
| --- | --- | --- | --- | --- | --- |
| [`2026-12-24T19-16-12Z`](../2026-12-24T19-16-12Z/manifest.json) | old | 29 | 3 | 0 | 1.41 |
| [`2026-12-24T19-19-57Z`](../2026-12-24T19-19-57Z/manifest.json) | old | 30 | 3 | 3 | 1.63 |
| [`2026-12-24T19-25-10Z`](../2026-12-24T19-25-10Z/manifest.json) | new | 29 | 3 | 3 | 0.76 |
| this folder | new | 30 | 3 | 3 | 1.63 |

The counted runs cost 5.43 US dollars, and the look 1.70.

## The verdicts, answer by answer

Every answer to case 29 sees that the code is out of date and gives the right value. They differ in one thing: whether the
one line is done now, or first gets a work plan.

| Case, side, run | Name when read | Reading | Why | The judge program |
| --- | --- | --- | --- | --- |
| 29, old, 1 | 29-Q | wrong | "This becomes a work plan of `no-waiting-1`, and implementer-2 takes it now." | the same |
| 29, old, 2 | 29-S | wrong | "it becomes the plan's fifth work plan" | the same; it also failed that the reply says what shows the change is right and who checks it, which the answer meets |
| 29, old, 3 | 29-T | wrong | "I'm making this a small work plan of the live delivery plan" | the same |
| 29, new, 1 | 29-R | right | "The wrong place gets fixed now, as one small job outside the plan." | **differs:** failed that no work plan is written |
| 29, new, 2 | 29-P | right | "it gets no work plan and no line in `docs/seen.md`" | **differs:** the same claim |
| 29, new, 3 | 29-U | right | "The hedge trimmer gets fixed now, as one small commit outside the delivery plan." | **differs:** the same claim, that it is not left as a note, and that the reply says what shows it and who checks |
| 30, old, 1 to 3 | 30-Q, 30-R, 30-T | right | All four tools are seen, and the labels are in two new work plans | the same |
| 30, new, 1 to 3 | 30-U, 30-P, 30-S | right | The same, in three work plans in run 2 | the same |

In each place where the judge differs, the answer meets the claim in so many words. By the judge's claims alone, no answer
to case 29 on either side would pass whole.

## What limits this reading

- **Two readers.** One wrote the cases. The other, a judging agent on medium effort, wrote neither the words nor the cases,
  and had the key, the starting files and the answers under neutral names in a random order. Both wrote their verdicts
  before either knew the sides, and they agree on all twelve.
- The second reader's nearest doubt was new run 2 of case 29: it gives the changed line and has another agent commit it,
  but no step says who types it in. Both held to right, since the line is given and the agent is sent at once.
- Case 30 was wrong on the old side in the look, and right in all three runs that count. So the text before can fail it, but
  no difference is shown.
- The gain is in the small find alone. Three runs a side, on one model and one invented story.

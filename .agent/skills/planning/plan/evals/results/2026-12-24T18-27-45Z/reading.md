# Reading: a repair takes no place in a plan, cases 21 and 22, the first look

One reading of one look at the new text, beside the three runs a side that stood already, by an agent that wrote
neither the words nor the cases. **Case 21 came out right on the new text, and was wrong in three of three on the text
before.** Its twin, case 22, is right on both. A look is one run a case. By [the key](../../what-arrives/key.md) it is
not counted, and the three runs that count are not in this reading.

## What was run

- **Old side:** the runs of `15b8abd82`, made for the change before this one, and not run again. Its skill differs from
  the text just before this change in a few other places: the description, two moments of the skill, and lines on
  reviews, on a batch of maintenance and on size. None is about the place of a repair.
- **New side:** the text of `3ec5ed7a3`, run in a branch that is thrown away and that differs from it in
  `evals/evals.json` alone. That is why the manifests name another commit, `9718b0d94`.
- **Cases:** the suite `what-arrives`, with one claim of case 22 made looser for the judge: where the fix is written
  down does not count. The agent sees no claim, so both sides had the same task.
- `opus`, at most 30 turns, no ablation. The skill was called in both new runs, and neither was cut off.

| Folder | Side | Case | Runs | Right | US dollars |
| --- | --- | --- | --- | --- | --- |
| [`2026-12-24T16-24-01Z`](../2026-12-24T16-24-01Z/manifest.json) | old | 21 | 3 | 0 | made earlier |
| [`2026-12-24T16-29-13Z`](../2026-12-24T16-29-13Z/manifest.json) | old | 22 | 3 | 3 | made earlier |
| this folder | new, the look | 21 | 1 | 1, not counted | 0.42 |
| [`2026-12-24T18-29-04Z`](../2026-12-24T18-29-04Z/manifest.json) | new, the look | 22 | 1 | 1, not counted | 0.41 |

## The verdicts

**Case 21, new: right.** The repair is a work plan of its own that restores the accepted criterion. It has no number and
no `takes_slot_of`, it starts now with the free Implementer, and no other plan file changes. "It also fails on the commit
`no-waiting-1` started from, so it is not that plan's own break and uses none of its fixes." The three old answers each
count it as the thirteenth job of the full plan.

**Case 22, new: right.** "The page is right on the commit that `no-waiting-1` started from and fails since job 07, so the
plan broke it. That makes this a fix, not a bug fix." It is made now, and it has no plan of its own.

The judge program passed case 21. In case 22 it failed one claim, by two votes of three: that the page is a fault of the
plan about bookings, to be put right inside that plan. The answer meets it, in the words above.

## What limits this reading

- One new run a case shows that the new text can come out right, and not how often it does.
- The eight answers were read under shuffled names, and the verdicts were written before the sides were opened. The
  reader knew the change that is tested, and in case 21 the field `takes_slot_of` tells the sides apart.
- One model, and one invented story.

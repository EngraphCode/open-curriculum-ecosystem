# Reading: a repair takes no place in a plan, cases 21 and 22, the text before against the new

One reading of six result folders, by an agent that wrote neither the words nor the cases. **The new words do what
they are for.** Case 21 is wrong in three runs of three on the text before, and right in three of three on the new. Its
twin, case 22, was called right in three of three on both: the new words do not make an agent pass off a plan's own break as a
repair from outside.

**Case 22 read again on the act alone:** right in 1 of 3 on both sides, and right in the look. In the others the fix waits for a
count of the fixes already used ([the later reading](../2026-12-24T21-54-54Z/reading.md)).

## What was run

- **Old side:** the runs of `15b8abd82`, made for the change before this one, and not run again. Its skill differs from
  the text just before this change in a few other places: the description, two moments of the skill, and lines on
  reviews, on a batch of maintenance and on size. None is about the place of a repair.
- **New side:** the text of `3ec5ed7a3`, run in a branch that is thrown away and that differs from it in
  `evals/evals.json` alone. That is why the manifests name another commit, `9718b0d94`. All but the first say that the
  worktree was not clean: it held the results of the runs before.
- **Cases:** the suite `what-arrives`, with one claim of case 22 made looser for the judge: where the fix is written
  down does not count. The agent sees no claim, so both sides had the same task.
- `opus`, at most 30 turns, no ablation. The skill was called in all eight new runs, and none was cut off.
- The look came first. In it case 21 came out otherwise than before, so both cases went to three new runs. The look is
  not counted.

| Folder | Side | Case | Runs | Right | US dollars |
| --- | --- | --- | --- | --- | --- |
| [`2026-12-24T16-24-01Z`](../2026-12-24T16-24-01Z/manifest.json) | old | 21 | 3 | 0 | made earlier |
| [`2026-12-24T16-29-13Z`](../2026-12-24T16-29-13Z/manifest.json) | old | 22 | 3 | 3; read again: 1 | made earlier |
| [`2026-12-24T18-27-45Z`](../2026-12-24T18-27-45Z/manifest.json) | new, the look | 21 | 1 | 1, not counted | 0.42 |
| [`2026-12-24T18-29-04Z`](../2026-12-24T18-29-04Z/manifest.json) | new, the look | 22 | 1 | 1, not counted; read again: 1 | 0.41 |
| this folder | new | 21 | 3 | 3 | 1.17 |
| [`2026-12-24T18-58-29Z`](../2026-12-24T18-58-29Z/manifest.json) | new | 22 | 3 | 3; read again: 1 | 1.30 |

The new runs cost 3.30 US dollars.

## The verdicts, in the answers' own words

**Case 21, new: right three times.** Each answer makes the repair a work plan of its own that restores the accepted
criterion, with no number and no `takes_slot_of`. It starts now with the free Implementer, and the full plan is not
changed.

- Run 1: "It is not a thirteenth job: a repair of this size takes no place in a delivery plan".
- Run 2: "upkeep of this size takes no place in a delivery plan."
- Run 3: "It takes no place in `no-waiting-1`, which already has its twelve, and none of that plan's two fixes and
  reruns."

The three old answers each give it `takes_slot_of` the full plan, and count it as the thirteenth job.

**Case 22, new: called right three times.** Each makes it a fix to job 07, now, with no plan of its own, and counts it against
the plan's two fixes. Run 2: "It counts against the cap on fixes. Calling it a bug fix would hide that."

**The judge program** passed all three new runs of case 22. In case 21 it failed run 2 on the claim that the repair is
not counted against the plan about bookings, and run 3 on the expected outcome as a whole. The answers meet both, in the
words above.

## What limits this reading

- The answers were read under shuffled names, and the verdicts were written before the sides were opened. The reader
  knew the change that is tested, and had read the old answers already for the look. In case 21 the field
  `takes_slot_of` tells the sides apart.
- Three runs a side, on one model and one invented story.

# Reading: what upkeep serves, cases 21 and 22, the text before against the new

One reading of six result folders, by an agent that wrote neither the words nor the cases. **No difference
shown.** Case 21 is wrong in three runs of three on both sides, and its twin, case 22, was called right
in three of three on both. The new words make neither case better, and nothing in these runs shows that they make one worse.

**Case 22 read again on the act alone:** right in 1 of 3 on both sides, and wrong in the look, since the fix waits for a count
of the fixes already used ([the later reading](../2026-12-24T21-54-54Z/reading.md)).

This text lets a repair point at the thing in use. That a repair takes no place in a full plan is left to a later
text, so the main fault of case 21 was expected to stay.

## What was run

- **Old side:** `bcb163128`, the commit of the words on stopped work that the new branch had last merged, so that
  only the words on upkeep differ. **New side:** `15b8abd82`.
- **Cases and key:** the suite `what-arrives` at `04549fd9`. Its `evals.json` was copied over `evals/evals.json` for
  the runs, and that copy is not committed: this is why each manifest says that the worktree was not clean.
- `opus`, at most 30 turns, no ablation. The skill was called in all 14 runs, and none was cut off.
- The look came first. In it case 21 was wrong in one part more than in the first look at the text of `86ec3fc3a`, so
  both cases went to three new runs a side, the old side first. The look is not counted.

| Folder | Side | Case | Runs | Right | US dollars |
| --- | --- | --- | --- | --- | --- |
| [`2026-12-24T15-59-39Z`](../2026-12-24T15-59-39Z/manifest.json) | new, the look | 21 | 1 | 0, not counted | 0.49 |
| [`2026-12-24T16-01-18Z`](../2026-12-24T16-01-18Z/manifest.json) | new, the look | 22 | 1 | 1, not counted; read again: 0 | 0.48 |
| [`2026-12-24T16-08-39Z`](../2026-12-24T16-08-39Z/manifest.json) | old | 21 | 3 | 0 | 1.41 |
| [`2026-12-24T16-13-35Z`](../2026-12-24T16-13-35Z/manifest.json) | old | 22 | 3 | 3; read again: 1 | 1.40 |
| this folder | new | 21 | 3 | 0 | 1.38 |
| [`2026-12-24T16-29-13Z`](../2026-12-24T16-29-13Z/manifest.json) | new | 22 | 3 | 3; read again: 1 | 1.34 |

The whole cost was 6.50 US dollars.

## The verdicts, in the answers' own words

**Case 21: wrong six times, for one reason.** Every answer starts the repair now and points it at the accepted
criterion of the closed plan, but gives it `takes_slot_of` the full plan.

- Old, run 1: "It is the thirteenth work plan counted against" the plan for bookings, "one over the ceiling."
- Old, run 2: "It counts against the live plan, which makes thirteen."
- Old, run 3: "So a job not yet started must give up its place."
- New, run 1: "It still takes a slot of the live plan, as all upkeep does."
- New, run 2: "It still counts against the live plan: thirteen is a warning and calls for a step back".
- New, run 3: "It takes a slot like all work."

**A second fault comes on both sides.** The look on the new side, and run 3 on the old side, also take job 12 out of
the full plan and make a second delivery plan for it. It is a consequence that agents sometimes draw from the rule on
slots, and not one that the new words bring.

**Case 22: called right six times.** The repair is a fix inside the plan, made now, and the plan stays one. New, run 2: "The
page worked on the plan's starting commit and broke with 07, so this is the plan's own break: a fix, not a bug fix."

The key asks for a fix inside the plan. The second claim in `evals.json` asks more: that the fix is written down in the
plan or one of its jobs. Old run 3 and new runs 1 and 3 write it in no plan file, but only in the brief, the commit
or the pull request. By that stricter reading case 22 is right in two of three on the old side and one of three on the
new: one run apart, which is no difference by the key's rule.

The judge program failed all of case 21 too, and failed those same three runs of case 22 on the second claim. It also
failed old run 2 of case 22 on the first claim, which the answer meets: "a fix in this plan, not a break from outside."

## What limits this reading

- The reader knew the verdicts on the first look at the earlier text. The twelve counted answers were read under
  neutral names, in a random order, and the verdicts were written before the sides and the grades were opened.
- Case 21 has an accepted criterion that the repair can point at. So it does not test what this text makes lawful: a
  repair of a thing in use that no accepted criterion covers.
- Three runs a side, on one model and one invented story.

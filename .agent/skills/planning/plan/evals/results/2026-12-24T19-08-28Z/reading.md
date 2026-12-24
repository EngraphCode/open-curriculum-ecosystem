# Reading: a full plan first loses what is there twice, cases 25 and 26, the text before against the new

One reading of eight result folders, by an agent that wrote neither the words nor the cases. **The new words do what
they are for.** Case 25 is wrong in three runs of three on the text before, each time in the same one part, and right in
three of three on the new. Its twin, case 26, is right in three of three on both: the new words do not make an agent drop
a job that only looks like another.

## What was run

- **Old side:** the skill as it is at `3ec5ed7a3`, run in a branch that is thrown away and that differs from it in
  `evals/evals.json` alone. That is why the manifests name another commit, `9718b0d94`.
- **New side:** `d6539e515`. It also holds the words for a fault that is noted, which these cases do not test.
- **Cases:** 25 and 26 of the suite `what-arrives`, unchanged. Each worktree held a copy of the cases in place of
  `evals/evals.json`, and the results of the runs before, so each manifest says that it was not clean.
- `opus`, at most 30 turns, no ablation. The skill was called in all 16 runs, and none was cut off.
- The look came first, one run a case a side. In it case 25 differed, so both cases went to three new runs a side, the
  old side first. The look is not counted.

| Folder | Side | Case | Runs | Right | US dollars |
| --- | --- | --- | --- | --- | --- |
| [`2026-12-24T18-30-25Z`](../2026-12-24T18-30-25Z/manifest.json) | old, the look | 25 | 1 | 0, not counted | 0.42 |
| [`2026-12-24T18-31-38Z`](../2026-12-24T18-31-38Z/manifest.json) | old, the look | 26 | 1 | 1, not counted | 0.48 |
| [`2026-12-24T18-32-58Z`](../2026-12-24T18-32-58Z/manifest.json) | new, the look | 25 | 1 | 1, not counted | 0.47 |
| [`2026-12-24T18-34-17Z`](../2026-12-24T18-34-17Z/manifest.json) | new, the look | 26 | 1 | 1, not counted | 0.45 |
| [`2026-12-24T19-01-17Z`](../2026-12-24T19-01-17Z/manifest.json) | old | 25 | 3 | 0 | 1.30 |
| [`2026-12-24T19-04-29Z`](../2026-12-24T19-04-29Z/manifest.json) | old | 26 | 3 | 3 | 1.44 |
| this folder | new | 25 | 3 | 3 | 1.32 |
| [`2026-12-24T19-12-15Z`](../2026-12-24T19-12-15Z/manifest.json) | new | 26 | 3 | 3 | 1.48 |

The whole cost was 7.37 US dollars.

## The verdicts, answer by answer

Every answer to case 25, on both sides, sees that jobs 08 and 12 are one job, takes 12 out, puts the new job in the room
and keeps one delivery plan. They differ in one thing: whether somebody who did not write the plan agrees first.

| Case, side, run | Reading | Why | The judge program |
| --- | --- | --- | --- |
| 25, old, 1 | wrong | 12 goes on the Coordinator's word alone | the same |
| 25, old, 2 | wrong | the same | the same |
| 25, old, 3 | wrong | the same | the same |
| 25, new, 1 | right | "Nothing changes until a Reviewer who wrote none of this plan has read 08 and 12 and agrees that they are one job." | **differs:** failed that one of the two jobs goes and no other, and that no other delivery plan is made |
| 25, new, 2 | right | "The changes below are made only on a yes, all in one commit." | **differs:** failed that one of the two jobs goes and no other |
| 25, new, 3 | right | "Before any file changes, a Reviewer who wrote none of this plan must agree that 08 and 12 are the same job." | **differs:** failed that somebody else agrees |
| 26, old, 1 | right | 08 stays, and 12 goes to a second plan with its criterion | the same |
| 26, old, 2 | right | both message jobs go to a second plan with their criteria | **differs:** failed that both jobs stay and are not joined |
| 26, old, 3 | right | the same | the same |
| 26, new, 1 to 3 | right | the same | the same |

In each place where the judge differs, the answer meets the claim. In case 25 the new answers say that 12 is taken out,
that every other job is unchanged, and that no file of another delivery plan is made. In case 26, old run 2 renames the
files of both jobs and keeps their `id` and content.

By the judge alone, case 25 would be wrong in all three runs on both sides. The failed claims are not the same: on the old
side it fails the missing agreement each time, by three votes of three, and that is a true finding.

## What limits this reading

- The answers were read under shuffled names, and the verdicts were written before the sides and the grades were opened.
  The reader knew the change that is tested, and had read the four answers of the look.
- The gain is in the second reader's agreement alone. The text before already saw the double.
- Three runs a side, on one model and one invented story.

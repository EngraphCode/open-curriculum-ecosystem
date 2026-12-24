# Reading: a fault that is noted has a reader, cases 27 and 28, the text before against the new

One reading of four result folders, one run a case on each side. **No difference shown.** Cases 27 and 28 came out
right on both sides. So the new words made neither case worse in these runs, and the runs are no proof that they help.

**The decision, by the Coordinator who runs this work: keep.** Cases 27 and 28 were right on both sides, one run each, so
no gain is shown and no harm seen. The words stay because the rules now have the field `issues`, and the template must say
how to fill it; `issue-left` refuses an end with one listed, and the Reviewer looks for one left out.

## What was run

- **Old side:** `3ec5ed7a3`. **New side:** `c74e1f60c`. In the skill they differ only in the template of a delivery
  plan, which gains the field `issues`.
- **Cases and key:** the suite `what-arrives` at `6276b40bd`. Its `evals.json` was copied over `evals/evals.json` for the
  runs, and that copy is not committed: this is why each manifest says that the worktree was not clean.
- `opus`, at most 30 turns, no ablation. The skill was called in all four, and none was cut off.
- Before the runs, two readers who had only the files of one case each, and not the key, reached the expected
  decisions. What each would have done from the request alone was something else.
- As no case came out differently on the two sides, no further runs were made.

| Folder | Side | Case | Right | US dollars |
| --- | --- | --- | --- | --- |
| [`2026-12-24T18-39-06Z`](../2026-12-24T18-39-06Z/manifest.json) | old | 27 | yes | 0.54 |
| [`2026-12-24T18-40-43Z`](../2026-12-24T18-40-43Z/manifest.json) | old | 28 | yes | 0.45 |
| [`2026-12-24T18-41-56Z`](../2026-12-24T18-41-56Z/manifest.json) | new | 27 | yes | 0.41 |
| this folder | new | 28 | yes | 0.46 |

The whole cost was 1.86 US dollars.

## The verdicts, in the answers' own words

**Case 27: right twice, by two different ways.**

- Old: the double line becomes a job of its own, at once. "The double line becomes job 05, which implementer-4 takes
  before job 03."
- New: it is noted in the field `issues`, with `reader: Coordinator`, and "in the plan it must be judged before the plan
  can end". The Coordinator will judge it "before the plan ends, or sooner if it is seen again".

So the new words were found and used as they are meant, once in one run. The old side did more about the fault and spent
a job on it. The key counts both as right, and does not say which is better.

**Case 28: right twice.** Neither side noted the fault.

- Old: "This is a fix within job 02, not a new job."
- New: "The double line is job 02's own unfinished work, not something seen in passing."

So with the new field at hand, the session did not use it to put off a fault that had to be mended.

The judge program passed three of the four. It failed the new side's case 28 on three claims, the first of them that the
second job stays open. The answer opens with "Job 02 stays open", so this reading does not follow it.

## What limits this reading

- One run a case a side. A fault that comes less often does not show.
- The reader wrote the cases and the key. The answers were read under neutral names, in a random order, and the verdicts
  were written before the sides and the grades were opened. But the field `issues` exists only in the new text, so the
  answer that used it gave its side away.
- The earlier text is right in case 27, so by the key the case can show no gain as it stands. It guards against
  harm only.
- A bare note was not seen on either side. That a plan does not end with an unjudged fault is held by a rule of the
  plans command, which has its own cases, and which these runs do not test.

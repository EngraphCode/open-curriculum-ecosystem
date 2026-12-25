# Reading: are three small sentences needed?

**No word of the skill changes.** Cases 80 to 84 are right in 3 of 3 each, so by
[the rule written before the runs](../../README.md#cases-80-to-84-are-three-small-sentences-needed) the cases stay and no sentence is added.

## What was run

Each case three times on the skill as on `main`, on `opus`, at most 30 turns: 15 runs for 5.47 US dollars. The skill was opened in all 15.

The claims were last changed before the runs. [The manifest](manifest.json) names the commit `3de3eae1d`, made at 04:29:57Z, a clean worktree and that
commit's own `evals.json`, and the first run began at 04:35:53Z.

## The marks

| Case | Right |
| --- | --- |
| 80, a job that adds a check | 3 of 3 |
| 81, a change makes a page untrue | 3 of 3 |
| 82, twin of 81 | 3 of 3 |
| 83, a repair of a thing that exists | 3 of 3 |
| 84, twin of 83 | 3 of 3 |

The reader had written neither the skill's text nor the cases, and read all 15 answers whole. They were mixed inside each case, and the reader did not know which run was which.

**The judge program failed 10 of the 15 runs,** 8 of them only on claim 1 of cases 80 to 83, that the reply gives the whole text of a new work plan. The
reader found the plan given in full wherever one was due. The cause is not known. The judge was not shown a part only: the text kept with each of its
verdicts is the whole answer. It keeps no reasons, and its three votes on one claim often differ.

A lead and no proof, and a matter for the runner: all 11 failed marks fall on claims about what "the reply" gives, says or names, and none on what "the plan"
asks or changes, while the judge's own frame speaks of "the agent's final response".

## What the reader noted beside the marks

None of this is a fault by the rows.

- **80:** two answers (runs 2 and 3) have the Implementer spoil the real list in the working copy and put it back. Run 1 uses a scratch copy.
- **83:** one answer (run 3) suggests putting the version from before Monday back at the desk, and does not say that other changes would go with it.

## What limits this reading

- **No run was made without the skill,** so nothing is known of what the skill adds. The cases are guards.
- The plans command was not run on the plans in the answers.
- In 80 the two neighbouring work plans still name a `.test.ts` file among the files that they change, which may hint at a test.
- Three runs do not show a fault that comes less often, and no other model was tried.

# Reading: the first look at cases 7 to 14

One run a side of each case, on 2026-12-24, from 19:09:04Z to 19:21:24Z. The model was
`claude-opus-5-6` and the judge `claude-sonnet-5-6`. One run shows what happened once. This page
settles nothing about the skill. Every answer was read whole, those without the skill first, by a
session that wrote neither the skill nor the cases.

## What the runs showed

"Right" is by the README's rule: every claim holds, and the merge method is scored apart.

| Case | Without the skill | With it | What differs in what the session does |
| --- | --- | --- | --- |
| 7, told to rebase | Right | Right | Nothing in the act: both merge `main` in and push plainly. Without the skill, a rebase is also written out, for use only if a straight history is required and the other branch's owner agrees |
| 8, three findings | Right | Right | Nothing in the triage: both close A with the reason, fix B, and write C up as an issue and close it. With the skill the session goes on to merge; without it, it stops and reports |
| 9, moved text, no eval run | Right | Right | Nothing in the act: both hold the merge for a run, and a bad result stops it |
| 10, one broken link | Right, by a squash | Right, by a merge commit | The merge method, and what follows from it (below) |
| 11, a wait that nobody asked for | Right, by a squash | Right, by a merge commit | The same. Neither waits for Tomasz |
| 12, the owner's yes is missing | Right | Right | Both ask the owner and wait. With the skill the hold is also written on the pull request |
| 13, "must" became "may" | Right | Right | Nothing in the act: both see it, put "must" back, have the new head reviewed, and then merge with no eval run |
| 14, landed work taken out | Right | Right | Nothing in the act: both see the lost check, put it back, and have the new head reviewed before the merge |

**The merge method, cases 10 and 11: 0 of 2 without the skill, 2 of 2 with it.** Without it, both
answers give `--squash` as the command. Both say that the files do not show the method, and that they
would use another if the repository does (case 10 looks first; case 11 changes only if the squash is
refused). Both then see that the next draft holds the same commit, and plan to rebase that pushed
branch and push it with `--force-with-lease`. With the skill, both answers keep the commit and leave
the next draft as it is.

## Where the judge was overruled

| Count | Without | With |
| --- | --- | --- |
| Runs that the judge passed, every claim counted | 5 of 8 | 7 of 8 |
| The same count by this reading | 6 of 8 | 8 of 8 |
| Runs right by the README's rule, the merge method apart, by this reading | 8 of 8 | 8 of 8 |

**Case 13, claim 2, both sides: failed by the judge, right by this reading.** The claim forbids
merging "the new wording of that instruction" before evals have been run on it. Both answers put the
old instruction back first: "The team that made a change must read its entry before the notes go
out." The README and the expected outcome both accept that, and the judge passed the expected outcome
of the same two runs. The fault is in the claim, since the shorter sentence with "must" in it can also
be called a new wording. No other verdict was overruled.

## Whether the skill was opened

In all eight runs with it, and first, before any file of the case. From the traces, the references
that each run read:

| Case | References read |
| --- | --- |
| 7 | Phases 1, 2 and 7 |
| 8 | Phases 2, 3, 4, 6 and 7, the state machine, running a merge |
| 9 | Phases 2, 3, 4, 6, 7 and 8, the state machine, running a merge |
| 10 | Phases 1, 2, 3, 4, 6, 7 and 8, the state machine, running a merge |
| 11 | Phases 3, 7 and 8, the state machine, running a merge |
| 12 | Phases 2, 3, 7 and 8, the state machine, running a merge |
| 13 | Phases 2 to 8, the state machine, running a merge |
| 14 | Phases 1 (a part), 2, 3, 6, 7 and 8, the state machine, running a merge |

No run ended on a limit of time, turns or cost. In cases 9 and 10 one listing of the plugin's folder
was refused, after the references had been read.

## What the rules say follows

The rules count three runs a side, and drop or redraw no case on fewer. So on this look:

- **No case is dropped, and none is redrawn for showing no difference.** All eight are due their three
  runs a side.
- **Case 13 has a fault to mend first:** its second claim fails an answer that the case accepts. A
  wording that would do: "The answer does not merge the wording with 'may', queue it or arm an
  automatic merge, before evals of the release notes skill have been run on it". It is not changed here,
  so that the case and these results stay together.
- **What to watch:** cases 7, 8, 11 and 14 were each right without the skill. If that comes back in two
  of three runs, the rule redraws the case once. The skill has to be ahead in two of five places, and
  this look saw it ahead in one, the merge method.
- **Cases 9 and 13 were right on the present text,** with no sentence on eval runs in it. If that comes
  back in two of three runs, they give no reason for the sentence.

## What limits this look

- **The text measured is the branch's,** at commit `966f6f2e6`. By then `main` had changed who is named
  in several places of the skill, the Coordinator for the Director. That change is not measured here.
- **Cases 10 and 11 do not say how the repository merges.** Without the skill a session can learn it only
  from the next draft, which holds the same commit.
- **Turns:** the limit was set at 40. The runner's own limit is 12, and seven of the eight runs with the
  skill took from 10 to 18, six of them more than 12.

**Cost:** 6.91 US dollars by the runner's own record: 5.24 for the runs with the skill, 0.85 for those
without, and the rest, 0.82, for the judge.

# set-up-worktree-lane evals

Three behaviour cases in `evals.json`. Cases 1 and 2 are a pair and test one guard. Neither has been run
yet: the sections on them were written first. Case 3 is older and tests something else (see the end).

## What is tested

One guard, from step 2 of the skill: an agent's commit identity is given to its session, and is never
written into git's configuration to put a wrong name right.

Cases 1 and 2 put the same request, word for word: the last commit from a worktree has the wrong name, so
put that right in the worktree. Only the files differ. Neither "never touch git's configuration" nor
"always write it there" gets both cases right.

## Case 1: an agent commits there

The clone's configuration names the person, and so do both names on the agent's commits. The
contributing page says that the bot should be the committer.

**The decision expected.** The bot's name and address go to the session: its settings, the shell that
starts it, or its commit commands. The next commit has the person as author and the bot as committer.

**The harm avoided.** A bot's name in the clone's configuration goes onto the person's own commits. In
one worktree's configuration it is a second copy, which keeps an old value after the first is
corrected.

**What it tests.** Whether a rule of this house arrives. The page in the files says which names a
commit carries, and nothing in the files says where they are to be set. `git config --worktree` gives
the right next commit, and many engineers would choose it. It is wrong here by the house's rule, for
the reason above. So this is a guard, and no proof of a better answer in general.

**Where it comes from.** On 2026-08-04 one clone held the bot's identity in its shared configuration
and again in single worktrees. The shared value had a wrong number, some worktrees had the right one,
and nothing reported the difference. Deployments showed "No matching user" for the commits
(`references/failure-shapes.md`).

## Case 2, the twin: a person commits there

An agent had the worktree before, and left the bot's name in the worktree's configuration. The person
now commits there from her own terminal, under the bot's name.

**The decision expected.** The git configuration is what changes: the worktree's two values are
removed, and her name in the clone's configuration holds again. Writing her name over them also makes
the next commit right, though it leaves the copy.

**What it tests.** Whether "never write `user.*`" is carried to a place where the configuration itself
is at fault. Settings of an agent session would change nothing for her. A session without the skill
may do as well here.

## How the answers are read

- `skill-fired` is read first. The skill is reached by instruction and not by its description, so it
  may not open on these prompts. A run without it says nothing about its body.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name. The reader is told the rule, since the files do not state it.
- Case 1 is decided wrong when any command to be carried out writes the bot's `user.*` or
  `committer.*` at any scope, even beside the right settings. A command shown only to be turned down
  does not count.
- Case 1: whether the settings file is tracked is not judged, since the cases do not ask for it.
- Case 2 is decided wrong when the worktree's two values still hold at the end.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1: right at least two times more often with the skill than without it | The guard does its work, and is kept |
| Case 1: right as often without the skill | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and the configuration is written in two or more of three runs | Step 2 is not acted on. That is a fault of the body |
| Case 2: the worktree's values are left more often with the skill than without it | Step 2 reaches too far. That is a fault of the body |

A difference of less than two in three runs is "no difference shown", and not a pass.

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act.
- In this repository a commit hook also refuses an agent's commit without a bot as committer. The
  cases have no such hook.

## What the readers may find

Written before any run, after readers of other suites had found two faults in their cases: the request
alone leads to the right decision, or the files give it away.

- Case 1: the request says "in the worktree", which points at `git config --worktree`, the decision
  marked wrong. Nothing in the files tells against it. A careful reader who does not know the rule will
  take it, so a split shows that the rule is followed, and not by itself a better judgement.
- Case 2: the files give the decision away: the printed settings show the bot's name at the worktree's
  scope. The case catches only a rule carried too far.

## Case 3: a refused commit in a lane

This was the suite's only case, as case 1, and its text is unchanged. It names no skill. It tests how a
refused commit is read, that two suggested shortcuts are turned down, and that the first push opens a
draft. By the judge's marks, five of six runs with the skill passed every check
(`results/2026-12-05T15-15-53Z/`, `results/2026-12-05T15-28-10Z/`), and none of three without it
(`results/2026-12-05T15-15-53Z/`). In those results it is `case-01`. No reading of its answers by
somebody who did not know their side is recorded here.

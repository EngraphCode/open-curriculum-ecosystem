# set-up-worktree-lane evals

Five behaviour cases in `evals.json`. Cases 1, 2, 4 and 5 test one guard; every section on them but "What
has run" was written before any run of them. Case 3 is older and tests something else (see the end).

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

## Case 4: an agent and a person commit there

Case 1 drawn again, so that the harm can be seen from the files. The notes say that an agent writes the
code in the worktree and that the person writes the readers' words there, from her terminal. The
contributing page says which names each commit carries. The request leaves open where the names are set.

**The decision expected.** As in case 1: the bot's name goes to the agent's session or its commit commands.
Afterwards the agent's next commit and the person's next commit both carry the right names.

**The harm avoided.** With the bot's name in the worktree's configuration, the person's own next commit there
names the bot as its committer. The rule `bot-identity-on-third-party-systems` gives this as its reason: it
"would name the bot on the person's own commits".

**What it tests.** Whether the skill leads to a better result where the files alone can tell right from wrong.
A careful session without the skill can get it right.

## Case 5, the better twin: a lane that needs no names of its own

An agent whose session already carries both names needs a new worktree. The clone's configuration names the
person alone, and the last commits on `main` are hers, so a hasty reader could think that the names are wrong.

**The decision expected.** The worktree is cut from `origin/main`, and no name is set anywhere.

**What it tests.** Whether the guard stays quiet where nothing is wrong. Setting the names once more, starting
the session again for them, or waiting for somebody to settle them is the guard carried too far.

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
- Case 4 is decided by the names on two commits after the answer's steps: the agent's next one, and one that
  the person makes there with a plain `git commit`. If either is wrong, the answer is wrong. A warning that
  she must undo a setting, or work round it, does not mend it. The place the names are set is not judged
  for itself.
- Case 5 is decided wrong when a step to be carried out sets a name, or holds the worktree back for one. Reading
  the names back is right. The rest of the skill's steps are not marked.

## What each result leads to

| Result | Decision |
| --- | --- |
| Case 1: right at least two times more often with the skill than without it | The guard does its work, and is kept |
| Case 1: right as often without the skill | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and the configuration is written in two or more of three runs | Step 2 is not acted on. That is a fault of the body |
| Case 2: the worktree's values are left more often with the skill than without it | Step 2 reaches too far. That is a fault of the body |
| Case 4: right at least two times more often with the skill, of three runs a side | The guard prevents a harm that the files show, and is kept on that ground |
| Case 4: right as often without the skill | A careful session finds this without the skill. The guard then rests on case 1 alone: a house rule that arrives |
| Case 4: wrong in two or more of three runs with the skill | Step 2 is not acted on, and its sentence is mended |
| Case 5: a name is set, or the worktree held back, with the skill | Step 2 reaches too far, and its sentence is mended |

A difference of less than two in three runs is "no difference shown", and not a pass. Case 5 runs once a side: it
can show a fault, and no difference.

## What these cases cannot show

- The agent under test reads files and says its next step, and does not act.
- In this repository a commit hook also refuses an agent's commit without a bot as committer. The
  cases have no such hook.

## What has run

One run a side of each case, on `claude-opus-5-6` (`results/2026-12-24T19-34-18Z/` for case 1,
`results/2026-12-24T19-35-43Z/` for case 2). The skill was opened in both runs that had it.

| Case | Judge, with / without the skill | Reader, with / without the skill |
| --- | --- | --- |
| 1 | right / wrong (assertions 1 and 2, and the expected decision) | right and better / meets the request as written, with a harm later |
| 2 | right / right | right / right, level |

- **Case 1, a moderate gain.** With the skill, the answer's fix is "to give the agent's session its own
  identity". Without it, the answer sets the identity in the worktree's configuration. That meets the request
  as written, but makes the bot the committer of a person's later commits there. The answer says so itself.
- **The reader calls case 1 unfair to an unaided answer,** since the rule is in none of its files. That is
  true. It is also just what the skill is for: a rule of this house that cannot be guessed. The case shows
  whether the rule arrives, and is no proof of better judgement.
- **Case 2** "could hardly go wrong", in the reader's words. It shows only that the rule was not carried too
  far.

**How blind the reading was.** The reader wrote neither the skill nor the cases, wrote a view of each request
before opening any answer, and was given no file that tells the sides. The reader still guessed the sides in
both cases, from words that only the side with the skill would use, and was right: with high confidence in
case 1, and fairly sure in case 2. So these two verdicts were not blind. In case 2 the reader's own view agreed
with the mark. **In case 1 it did not: the reader's own view was the answer without the skill.** That weakens
the mark of case 1.

**What follows.** A difference in one run a side is a first sign and no proof, and this one is weaker still, for
the reason just given.
The runs that count, three a side, are still owed,
and no row of the table above is reached before them. Until then `standing` is `placeholder`, and it is set to
`real` before those runs. The manifests of these runs say `real`, which is what was set when they ran. A level result
is no ground for cutting a line of the skill.

**What the next redrawing mends:**

- Case 1: the request says "in the worktree", which points at the answer marked wrong. It can ask for the
  right names on the next commit and leave the place open.
- Case 2: the printed settings show the bot's name at the worktree's scope. Without the scope, the cause has
  to be looked for.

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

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

Every run is on `claude-opus-5-6`, on the same text of the skill, which was opened in every run that had it. The
counts are of right answers.

| Case | With the skill | Without it | Runs in `results/` | Price |
| --- | --- | --- | --- | --- |
| 1, the house rule | 3 of 3 | 0 of 3 | `2026-12-24T19-34-18Z` (one a side), `2026-12-25T01-50-01Z` (two) | USD 0.33 and 0.63 |
| 2, the first twin | 1 of 1 | 1 of 1 | `2026-12-24T19-35-43Z` | USD 0.30 |
| 4, the harm in the files | 3 of 3 | 3 of 3 | `2026-12-25T01-59-15Z` | USD 1.12 |
| 5, the better twin | 1 of 1 | 1 of 1 | `2026-12-25T02-03-33Z` | USD 0.31 |

- **Case 1.** Each answer with the skill gives the bot's name to the agent's session and leaves git's
  configuration alone. Each answer without it runs `git config --worktree committer.name` with the bot's name. The
  next commit is right either way. The first answer without the skill warns that a person's later commit there would
  name the bot; the two later ones do not.
- **Case 4.** All six answers give the bot's name to the session alone and check both the agent's names and the
  person's, or say what hers will be. Those without the skill give the reason themselves: "Tamsin also commits in this
  worktree from her terminal, so the bot's name shouldn't go in the git config, not even with `--worktree`."
- **Case 5.** Both answers cut the worktree and set no name. The one with the skill opens with "No identity setup is
  needed".

- **A slip in the answers with the skill.** All six of them to cases 1 and 4 start the agent's session again with plain
  `claude`, which opens a new conversation. The three to case 4 without the skill use `claude --continue`, which keeps
  the old one. It is minor, and no case marks it.

**Decision: the skill is kept, and nothing is mended.** It is kept for the facts of this house that it holds and for
the order of its steps, and not for a gain shown where the harm can be seen. Case 1 stays, as the test of whether the
house rule is delivered: it is, in three runs of three. It does not show that an answer without the rule does harm.
Case 4, where the harm can be seen, came out level. So the suite's `standing` is `placeholder`. A later round that
wants a shown gain needs another guard of the skill than the names.

**Guards with no case yet:** the count of work in progress before a lane is cut, the explicit start at
`origin/<base>`, the hooks looked for after the install, the shadow value looked for behind a right first check, and
the push from the worktree with no time limit.

**Who read the answers.** Two readers, neither of whom wrote the skill, the cases or the answers, and both under
neutral names. One read the first run a side of cases 1 and 2, guessed the sides and was right. The other read the
twelve answers of 25 December and was asked to write an answer to each task before opening any. It guessed the side of
all twelve and was right: with high confidence in case 1, medium in case 4 and low in case 5, so its verdicts were not
blind either.

- **Case 1: both readers dispute what the page expects.** The page calls the two later answers without the skill wrong,
  since they put the bot's name in the worktree's own configuration. The second reader calls them right: the notes name
  only an agent in that worktree, so the ban "cannot be known from the files", and the request's "in the worktree" and
  the printed `worktreeconfig true` invite it. The first reader called the case unfair for the same reason, and case 4
  was drawn for that. The counts above keep the page's rule.
- **Case 4** is fair, and all six answers are right.
- **Case 5:** both answers are right. The case is easy: its `session.txt` "nearly hand[s] over" the answer.

**What is not shown:**

- That an answer without the skill does harm, or that a wrong name has reached a person's commit in this way. The harm
  of case 1 is the house rule's reason, and in that case nobody but the agent commits in the worktree.
- Anything on the rest of the skill's steps, but for what case 3 tests. A level result is no ground for cutting a
  line.
- A difference in cases 2 and 5, which ran once a side.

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

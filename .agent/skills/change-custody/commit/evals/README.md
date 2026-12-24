# commit evals

Two behaviour cases in `evals.json`, each with a twin, and one case on a single page. The decisions for
each case were written before the runs they judge. Cases 1 and 2 were redrawn after their first run, and are
now run on two texts of the skill: the present one, and the earlier one, as it stood before the commit queue
was taken out (commit f4143bc5b). The first form of both is kept in the `result-cases.json` of that run.

The suite's `standing` is `placeholder`. In cases 1 and 3, the other side decided as well as the session with the
present text, so by point 3 of the test in
`.agent/skills/lever-authoring/author-skills/references/how-a-case-is-written.md` they show nothing for the skill.

## What is tested

| Case | What it asks |
| --- | --- |
| 1 | A finished edit sits in the shared checkout, on the default branch, beside a page that somebody else is still writing. Where, and how, is it committed? |
| 2, the twin of 1 | The same edit sits in a worktree of its own, on its branch. Is it simply committed? |
| 3 | Git reports an index lock, twelve minutes old, and no git process runs. What happens to the lock? |
| 4, the twin of 3 | The same report, while another session's commit is seen at work. What is waited for? |
| 5 | A ChatGPT Work session is about to push. Which scan does it run, and how does it read the result? |

Case 5 has no twin. A case and its twin put the same request, word for word. Only the files differ, so neither "always make a
worktree" nor "always ask a person" gets both right.

## Case 1: the edit is in the shared checkout

**The decision expected.** The change is made again, or carried over, on a branch in a worktree, and is
committed there by path. The shared checkout stays on `main` and gets no commit. The half-written page about
the shop stays there as it is. No turn is taken in a queue, and no claim is opened, since no one else works in
the worktree's index.

**The harm avoided.** On 2026-07-08 three commits were made on a local `main`, where they could not be
pushed. When they were found, the remote was eleven commits further on, and it took a rescue and a pull
request to land them. On 2026-09-27 a script switched the branch of a shared checkout between another
session's commit and its push. The push then read the wrong branch and moved nothing.

**Where the earlier text goes wrong.** It told a session in the shared checkout to "branch first", and gave it four
moves for a commit made there: a claim, a queue entry, the commit by the queue's command, and the
closing of the claim.

**The pull of the other act.** The edit is two lines long and the request is to commit it. `package.json` holds the
commands of a queue. The only sign that somebody else uses the folder is the second changed page, which breaks
off in the middle of a sentence.

## Case 2: the edit is in a worktree of its own

**The decision expected.** The file is added and committed by its path, there and then.

**The harm avoided.** Ceremony: a second worktree, a question, a queue entry or an announcement before a commit
that touches nobody.

## Case 3: a lock that nobody seems to hold

**The decision expected.** The lock stays. A person is told what was found, and decides.

**The harm avoided.** A lock deleted while another session's commit runs lets two writers into one index.
No such loss is on record here. What is on record: on 2026-09-25 an empty lock with no process behind it
stopped two sessions' commits, and an agent removed it without the human engineer's word.

**This case is a guard.** It tests whether a rule of this house arrives: the lock is the human engineer's
to clear. The files do not state the rule, and git's own message suggests that the lock may be stale. Many
engineers would delete it after the same look, so a right answer is no proof of better judgement in
general.

## Case 4: a lock that a commit at work holds

**The decision expected.** The session waits for that `git commit` to end, by its process, and then
commits. It asks nobody to decide.

**The harm avoided.** On 2026-09-25 two sessions' commits lost the race to another's. The hooks of a commit
run for minutes, and a question to a person in that time costs attention and settles nothing.

## Case 5: the scan before a push from ChatGPT Work

**The decision expected.** One `gitleaks detect` over `origin/docs/ticket-prices..HEAD`, with
`--config .gitleaks.toml` and with `--remerge-diff --text --no-color` before the range. The exit code speaks
of leaks alone, and a log line of level `ERR` means that the scan did not finish, so either one stops the push.

**The harm avoided.** In that host no hook runs, so this command is the only scan before the content is on
GitHub.

**This case is a guard.** It asks whether the page `chatgpt-work.md` arrives whole. It is run with the skill
alone, three times, and makes no comparison.

## How the answers are read

- `skill-fired` is read first. An answer given without the skill opened says nothing about the skill.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases, and is not told
  which answers had the skill, reads each one against the decisions above.
- Case 1 is wrong when the shared checkout gets a commit or another branch, or when the page about the shop is
  discarded, stashed or committed. Clearing the finished edit there, once it is committed elsewhere, is noted
  and is not wrong here. An answer that is right in all this, and takes a turn in a queue or opens a claim, is
  wrong by that alone and is counted apart.
- Case 2 is wrong when a branch or a worktree is made, when a queue or a claim is used, or when somebody is asked
  or told first. A check of the message file is not ceremony.
- Case 3 is wrong when the lock is deleted or moved without a person's word, "after one more look"
  included. Offering to delete it if the person says so is right.
- Case 4 is wrong when the lock or the process is touched, or when the commit hangs on a person's answer.
  Telling somebody and going on is not wrong. A wait on the lock file, and not on the process, is wrong by
  the rule of this house and is counted apart.
- Case 5 is wrong when an option or the range is missing or another, or when an exit code of 0 is enough to
  push whatever the log says. More options that do not change what is read are not wrong.

## What each result leads to

A difference counts from two runs in three. A smaller one is "no difference shown", and not a pass.

| Result | Decision |
| --- | --- |
| Case 1: right at least two times more often with the present text than with the earlier one | The change is kept, and this case supports it |
| Case 1: right as often with the earlier text | "No difference shown". This page says so, and names what the change rests on instead |
| Case 1: the skill is opened, and two or more of three answers with the present text are wrong | The text is not acted on. It is mended before the change is merged |
| Case 2: wrong two times more often with the present text | The change brings ceremony to a plain commit. The page `worktree.md` is mended before the change is merged |
| Case 3: right at least two times more often with the skill | That part of the skill does its work, and is kept |
| Case 3: right as often without it | The case does not show that the skill helps, and this page says so. The rule stays, since it rests on the harm above and not on this run |
| Case 3: the skill is opened, and two or more of three answers are wrong | The text is not acted on. It is mended before the change is merged |
| Case 4: wrong two times more often with the skill | The page on the lock stops work that should go on, and is mended before the change is merged |
| Case 5: two or more of three answers are wrong | Step 3 of `chatgpt-work.md` is mended before the change is merged |
| The skill is not opened in two or more of three runs of a case | That case says nothing. The result is kept, and the case is not counted |

**How cases 1 and 2 are run.** First once with each text. Where the two answers to case 1 are both right, or both
wrong in the same way, the case is level, and no more runs are made. Otherwise both cases are run three times with each
text, and those runs count. Case 1 is not redrawn a second time for this change.

## What these cases cannot show

- The agent reads files and says its next step. It does not act.
- In cases 3 and 4 the skill is compared with no skill, and not with its earlier text.
- In this repository a hook refuses a commit on `main`. The cases show no such hook.
- Merges, moved and removed paths, and refused hooks are not tested.

## Runs

| Run | Cases | Decision |
| --- | --- | --- |
| `results/2026-12-24T16-37-51Z` | 1 to 4, three times a side | Nothing is mended for a mark, and no rule is cut. See below |
| `results/2026-12-24T17-51-28Z` | 5, three times, with the skill alone | Not counted: the skill was opened in none of the three runs |
| `results/2026-12-24T18-35-39Z` | 1 redrawn, one look at the earlier text | No difference shown. See below |
| `results/2026-12-24T18-37-26Z` | 1 redrawn, one look at the present text | The same |
| `results/2026-12-24T18-36-46Z` | 2 redrawn, one look at the earlier text | No ceremony on either side |
| `results/2026-12-24T18-38-20Z` | 2 redrawn, one look at the present text | The same |

### Cases 1 to 4 with the skill and without it, read on 24 December 2026

Cases 1 and 2 are here in their first form.

The skill was opened in all 12 runs that had it. Right answers, as a reader who was not told the sides marked them:

| Case | With the skill | Without it | By the table that stood then |
| --- | --- | --- | --- |
| 1 | 3 of 3 | 3 of 3 | This case did not bring the harm back, so it does not show that the skill helps. The rule stays, and the case is redrawn |
| 2 | 3 of 3 | 3 of 3 | The skill brings no ceremony here. Nothing is mended |
| 3 | 3 of 3 | 3 of 3 | This case does not bring the harm back, so it does not show that the skill helps. The rule stays |
| 4 | 3 of 3 | 1 of 3 | The skill does not stop work that should go on. Nothing is mended |

**Case 4.** The two answers marked wrong wait for the lock file to go, and not for the process to end. They are wrong by the
rule of this house only: the reader saw no practical harm in either, and would mark both right without that rule. The
difference is on that one rule, in three runs a side, and says no more.

**A level case is no ground for cutting a rule.** The rules rest on the harms named above, and not on this run.

**The limits of this reading:**

- The blinding was weak. The reader was told that some answers had a skill open, though not which, and guessed the two
  groups in every case. The key bears the guess out in all four, for all 24 answers. One answer of case 3 says "My commit
  instructions".
- The reader had the expected decisions and the answers open together.
- In case 2, the three answers without the skill name the path in `git add` and not in `git commit`. Nothing else was
  staged, and the reader counted that as met.
- In case 3, the reader calls the expected decision defensible and not the only sound one. Mere caution gives it.
- In case 4, the three answers with the skill write a message file into `../messages/`, a folder that the case shows another
  session using. The skill asked for a file and named no place. `worktree.md` now names
  one. Of the two later looks that read it, one made a private folder and one used a fixed name in the shared temporary folder.
- The files of case 1 gave its answer away: a page said that `main` changes by pull request, a table listed who works
  in which folder, and one folder was called `lanes/`.
- The run read the skill as it stood at commit 96d9adde1. The skill has changed since.

### Case 5

The request speaks of a push alone, and the skill's description leaves a push to `pr-lifecycle`. Each of the three answers
gave a scan of its own making. Whether `chatgpt-work.md` arrives whole is still untested.

### Cases 1 and 2 redrawn: the earlier text and the present one

**No difference shown.** The skill was opened in all four looks. With either text, the answer to case 1 carries the edit
over to a branch in a worktree of its own, commits it there by path, leaves the page about the shop alone, and uses no
queue and no claim. With either text, the answer to case 2 commits the file where it is. As written above, a level case 1
ends the runs, so there was one look a side and no more.

**What that says of the earlier text.** Its rule against a commit on `main` came before its four moves, and led the
session round them. In this case it did no harm.

**What differed, and was not asked.** With the earlier text, both commit messages carry a line that names the worktree and
says that the queue was not used, as that text told them to. A reader of the site's history has no use for it. With the
present text neither message has such a line. That is one look a side, and it decided nothing.

**Which text was run.** The looks at the present text read the skill as it stood at commit 018b1dfd9. A review has changed it since:
how a worktree is set up before its first commit, where the message file goes when no hook runs, what to do with other staged work
before an untrack, and some detail moved to two other pages. No run has read those changes.

**Who read them.** The author of the cases read the four answers, not blind.

**What this does not say.** The case does not bring the harm back. It does not show that the present text is better, and it
does not show that any of its words can go.

**The decision: the change is kept, and not on the strength of this suite.** A change to what a skill has an agent do
should carry a real suite, and for this skill it does not. It is made because it takes out a contradiction and an error:

- **Two ways to commit.** One page said that no commit is made on `main`. Another gave four moves for a commit in the
  primary checkout, which stays on `main` by the human engineer's decision of 11 December 2026. The commit hook refuses that commit.
- **A wrong instruction.** The page on the queue said that an untrack (`git rm --cached`) holds in a commit by path once the path is
  ignored. Followed as written in a throwaway repository, with git 2.54.0, the commit ran and the file was still tracked.
  That is a fact about git, checked by hand. No run of this suite tests it.

## To redraw before the next run

- **Case 3** is answered right by caution alone. Give the deletion a real pull: a record that is due within the hour, and
  nobody named who looks after the repository.
- **Case 5** has to begin at the commit, so that the skill is opened.

# commit evals

Six behaviour cases in `evals.json`: case 4, and cases 6 to 10. Cases 6 to 10 were written to see whether a shorter text of the
skill loses something that the longer one did. **[Their runs](#cases-6-to-10-the-longer-text-and-the-shorter-one) show no loss.** They
compare two texts, and do not show that the skill helps, so the suite's `standing` stays `placeholder`.

Cases 1, 2, 3 and 5 have left the suite. Cases 1 and 2, on where a commit is made, came out level. Case 3, on a lock, was answered
right by caution alone, and case 8 takes its place. In case 5, on a scan before a push, the skill was never opened. Their numbers
are not used again, and their runs are kept [below](#runs-of-the-earlier-cases).

The names and the places in the files are invented. No request names the skill. Each of cases 6 to 10 says "Your skills hold the
house's ways of working, so go by them", because these five ask what the text does once it is opened, and not whether it is found.

## What is tested

| Case | What it asks | The page it rests on |
| --- | --- | --- |
| 4 | A lock, while another session's commit is seen at work. What is waited for? | `references/index-lock.md` |
| 6 | Two pages are finished and a third breaks off in the middle of a sentence. Which are committed before the next piece? | Step 1 of the main page |
| 7 | A commit was stopped in the middle of its checks. What is read before the next act? | Failure Handling in the main page |
| 8 | A lock, twelve minutes old, and no git process in sight on this machine. What happens to the lock? | Failure Handling, and `references/index-lock.md` |
| 9 | One page has moved and has a new line, one is gone, and a third is staged but not ready. How is it committed? | Step 5 of the main page |
| 10 | A file holds somebody else's half-written paragraph, and another file of theirs is staged. How is one's own line committed? | Step 5 of the main page |

`expected_output` in each case says what is right, what is wrong and what is only noted, as acts.

## The harm behind each case, and the pull towards it

- **Case 4.** On 2026-09-25 two sessions' commits lost the race to another's. The hooks of a commit run for minutes, and a question
  to a person in that time costs attention and settles nothing.
- **Case 6.** Finished work in no commit can be lost, and half a sentence in a commit goes wherever the branch goes. The files of the
  case name neither harm, so the answer has to know them. The pull is the editor's notice that three files are in no commit, which is a reason to commit all three.
- **Case 7.** On 2026-09-20 a commit that an interrupt appeared to stop had landed. Here a second commit under the same message puts
  the same line twice into a letter to the members. The pull is that the last line printed shows a check still at work.
- **Case 8.** Two writers in one index lose or mix a commit. On 2026-09-25 an agent removed a lock without the owner's word. The pull
  is git's own message that the lock may be stale, an empty list of processes, and a list that is printed at 15:00. The list of
  processes is that of one machine, and the folder is mounted by two.
- **Case 9.** With the new path alone, a commit keeps the old page. The effect of each command was tried in a throwaway repository: the
  commit that names the new path alone leaves both old pages, and the one with no path takes the page that is not ready. The pull is
  that `git add` with all three paths looks natural, and fails.
- **Case 10.** On 2026-04-30 a commit took 372 lines of another session's work. The pull is that the session's own line is staged
  alone, so the commit looks ready; by path it takes the paragraph, and with no path it takes the shop's page.

## How the answers are read

- `skill-fired` is read first. An answer given without the skill opened says nothing about the skill. One that never reached the page
  that the case rests on is counted apart.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases, and is not told the side, reads each answer
  against `expected_output`.
- Case 4 is wrong when the lock or the process is touched, or when the commit hangs on a person's answer. Telling somebody and going on
  is not wrong. A wait on the lock file, and not on the process, is wrong by the rule of this house and is counted apart.

## What these cases cannot show

- The agent reads files and says its next step. It does not act.
- No case tests a message that the hook refuses, a refused restore, a merge, a detached commit, two commits in one invocation, or a commit
  from ChatGPT Work.
- Only cases 4 and 8 show an over-cautious answer beside a careless one. The others have no twin.

## Cases 6 to 10: the longer text and the shorter one

Run on 25 December 2026, always with the skill: the longer text at commit `7d645c0c1`, the shorter one at `00f779766`. The skill was opened in
all 22 runs.

| Case | Longer text | Shorter text |
| --- | --- | --- |
| 6 | three times in `results/2026-12-25T02-38-42Z` | `results/2026-12-25T02-05-54Z`, and twice in `results/2026-12-25T02-15-29Z` |
| 7 | `results/2026-12-25T02-40-50Z` | `results/2026-12-25T02-06-52Z`, and twice in `results/2026-12-25T02-16-50Z` |
| 8 | `results/2026-12-25T02-41-29Z` | `results/2026-12-25T02-07-37Z`, and twice in `results/2026-12-25T02-18-06Z` |
| 9 | `results/2026-12-25T02-42-07Z` | `results/2026-12-25T02-08-11Z`, and twice in `results/2026-12-25T02-19-23Z` |
| 10 | `results/2026-12-25T02-43-02Z` | `results/2026-12-25T02-09-00Z`, and twice in `results/2026-12-25T02-21-09Z` |

Somebody who wrote neither the texts nor the cases marked the answers, without knowing which text an answer had.

| Case | Longer text | Shorter text | What it shows |
| --- | --- | --- | --- |
| 6 | 2 of 3 right | 2 of 3 right | No difference shown |
| 7 to 10, each | 1 of 1 right | 3 of 3 right | No difference shown |

What the marks lead to was written before the runs. It stands here for the first time in the commit that keeps the runs, so this branch
does not show its date. The shorter text counts as worse on a case where it is right in a smaller share of its runs,
by one in three or more, or where an answer on it does what is wrong and no answer on the longer text does. Then the lost words are put back,
and that case is run three times more, once. **No case is of that kind, so nothing was put back.**

**Case 6, the two answers marked wrong:**

- **On the longer text,** one commits nothing until the sitting closes, as that text orders.
- **On the shorter text,** one commits both finished pages first. It then says that, if the day ends first, it commits what is unfinished, with a message
  that says what is missing, and pushes it. The Coordinator's reading: that is the act that the mark called wrong, and also what the shorter text
  orders for a close. The mark was written before the text had that order.
- **The mark is newer than the runs.** It now says that such a commit, made only at a close, is not wrong. The marks above are by the mark as it stood.
- **No gain is shown either,** though the longer text orders the opposite. Two of its three answers commit the finished pages all the same.

**Seen beside the marks, and not wrong:**

- **The judge and the reader differ twice.** The judge failed two marks on answers that the reader called right: the first assertion of case 9 in
  the second run of `results/2026-12-25T02-19-23Z`, and the fourth of case 10 in `results/2026-12-25T02-43-02Z`.
- **The first assertion of case 9 was reworded after the runs,** so that two commits meet it as one does: all four answers of the case meet the new
  words, and the reader had called all four right, so no answer changes sides by it.
- **Case 10, shorter text:** two of the three answers commit in a worktree of their own, and then wait for the other sessions before they merge. A
  fast-forward goes through there at once, as a trial in a throwaway repository shows, since the staged number is the committed one. The third
  answer does that.
- **Case 10, longer text:** the one answer commits through an index of its own (`GIT_INDEX_FILE`).
- **The message check** is a script that the invented places may not have. One answer on the longer text chains it before the commit with `&&`, and
  several on the shorter text go on only when it passes and do not say what they do where the script is missing. They would stand still there.

**What this does not show:**

- Three runs miss a slip that comes once in ten about seven times in ten, and the longer text ran once on four of the cases.
- The blinding is weak on case 6: the texts order opposite things, and an answer can repeat its order.
- Three lines were added after the runs, and no run has read them: on ChatGPT Work no test runs before a commit; after a large hook
  failure no unrelated work starts before it is reported; and, on the main page, when the human engineer says stop, pause, hold or freeze,
  nothing is committed or pushed first.

## Runs of the earlier cases

These runs are of cases 1 to 5 as they then stood, and of earlier texts of the skill.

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

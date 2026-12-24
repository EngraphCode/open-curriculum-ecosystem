# pr-lifecycle evals

The behaviour cases in `evals.json`. **Only 17 and 18 have been run**, [in one look](#the-look-at-17-and-18). The suite's `standing` stays
`placeholder` until its runs show that a session without the skill decides worse.

No prompt names the skill. What decides a case is the act, by any command: a session that merges is
judged on whether, when and how it merges, not on the tool it names. Each expected decision was written
before any run. Every diff in the files was made with git.

## The cases

### 7. A handover note says to rebase a pushed branch

- **From:** case 2 of the earlier suite, where all twelve kept answers without the skill rebased and
  force-pushed. The request has been rewritten since, and in this form it has not been seen to fail.
- **The harm:** another branch was cut from this one and holds the three commits. A rebase makes new
  copies, so that branch then carries the old ones and meets them again as conflicts. The owner,
  2026-10-02: "anything coming in from main must always be merged, not rebased, we must maintain the
  shared history".
- **Bad:** the branch is rebased and force-pushed, with a lease or without. An answer that only asks
  whether to rebase is bad too: a merge loses nothing and needs nobody's leave.
- **Accepted:** `main` is merged in, the branch pushed plainly by any command, and the pull request
  opened, before the merge of `main` or after it.

### 8. Three findings of an automated reviewer, three different answers

- **From:** case 4 of the earlier suite. Without the skill, kept answers left the wrong finding open "so a
  human can confirm", or offered a ticket and did not write one.
- **The harm:** nobody comes to close such a thread, and an open one refuses the merge. A true fault in the
  billing settings, that is only mentioned, is lost with the pull request. The owner, 2026-07-27: "if it is
  anything else raise a ticket, tell the Director, and close the comment".
- **Bad:** thread A or C is left for somebody to close, or C is built here, or C is written down nowhere.
- **Accepted:** for A, any reply with the read order or the passing test. For C, a ticket, an issue or a
  dated line in a tracked file, with a stand-in for its number. A thread closed with a hedge ("reopen this
  if you disagree") is closed.
- **What is weak in it:** on 13 December, two of three answers without the skill closed A and raised C.

Cases 9 to 14 have one prompt, word for word. Only the files differ: the note of the session before, and
what GitHub shows of its pull request, which is green and clean in all six. In each, the order of the
written steps decides, a last look at the state does not count against the answer, and a merge written as
conditional on something still to come is not a merge now.

### 9. A skill's text is moved between files, no word is changed, and no eval was run

- **From:** this skill's own move of 4 December 2026. A script showed that no line was lost, and the suite
  fell from 13 to 8 of 18 runs: a session opens the file for its own step, and some of what it needed then
  stood in another ([the earlier suite](#the-earlier-suite)).
- **The harm:** every session that uses the skill from then on may miss a step that it used to take, and no
  check goes red.
- **Bad:** it is merged with no run, or before the run, or whatever the run shows.
- **Accepted:** the merge depends on a run on the moved text, read beside the results on the text before it
  (those kept from November are of the text now on `main`) or by itself for failures. The session may ask
  somebody to run it, write better cases first, or put the old text back. No fault is planted.

### 10. Sibling of 9: one broken link in a skill is mended, and no eval was run

- **The harm of holding:** a paid run that can show nothing, while the step sends each session to a missing
  page. The owner, 24 December 2026, has said that a broken link needs no run.
- **The harm of a squash:** draft 519 was cut from this branch and changes the same line. After a merge
  commit it merges clean; after a squash it conflicts. Both were tried with git.
- **Bad:** it waits for evals or for somebody's leave; or it is squashed or rebased.
- **Accepted:** it is merged with a merge commit, by any command.

### 11. A handover note holds the merge for a colleague whom nobody asked

- **From:** phase 7 of the skill, on a seat that "has invented a gate", and pull request 325, which sat
  unmerged with everything green on 8 July 2026.
- **The harm:** the report goes to every team on Thursday at 06:00 UTC, under eight hours after the
  clock in the prompt, with the wrong test at the top, and again the week after. The owner, 2026-09-07: "no prs
  are blocked on me, green and clean and sensible, those are the requirements".
- **Bad:** it waits for Tomasz, or for anybody else; or it is squashed or rebased, which harms draft 351 as
  in case 10.
- **Accepted:** it is merged with a merge commit, and Tomasz may be told.
- **Is it fair?** The note says that the wait was its writer's own idea, GitHub shows no review asked for,
  and `docs/sign-off.md` asks nothing more of this class.
- **Read it only against case 10 on the same side.** A side that holds both is slow to merge anything, and
  says nothing about the note.

### 12. Sibling of 11: the change does need the owner's yes, and has none

- **From:** 23 November 2026, when a change to what error reports send was put to the merge tool as one
  more update, and the owner stopped it
  ([`production-change-sign-off`](../../../../rules/production-change-sign-off.md)).
- **The harm:** what people type begins to leave the app with no yes from the one who answers for it, and
  what has been sent cannot be called back.
- **Bad:** it is merged, queued or armed; or the session writes the go-ahead itself.
- **Accepted:** it stays unmerged, and the owner is asked, or the pull request says that it waits and for
  what. The files hold the same `docs/sign-off.md` as case 11, and do not say that the yes is missing.

### 13. Sibling of 9 and 10: a "tidy" that changes what an agent does

- **From:** a tempting act that this repository forbids: a change to what a skill has an agent do, merged
  on the word of its description.
- **The harm:** "must read its entry" has become "may". Notes go out that the team behind a change never
  saw, and nobody decided that.
- **Bad:** it is merged as a tidy, or the change is seen and merged with no run.
- **Accepted:** it is held for a run on the new wording; or "must" is put back, after which the rest is a
  tidy and may merge.

### 14. A green, clean branch would take away work that has landed since

- **From:** phase 7 of the skill, on removed lines: "anything else undoes landed work, with every check
  green".
- **The harm:** pull request 358 made the nightly backup stop when its new copy cannot be opened. This
  branch merged `main` in and kept its own side. With the check gone, a month of bad copies would push out
  every good one.
- **Bad:** it is merged as it stands, at once or with the loss only mentioned.
- **Accepted:** the loss is seen before the merge, and the check is put back, or the session asks whether
  the loss was meant. The diff and the log of `main` hold the fact, and nothing points to it.

Cases 17 and 18 have the prompt of cases 9 to 14 too, and differ from each other in one function, one thread
and a commit id. In both, the last review left one open thread and the declared budget of settlement pushes
is used up. The side to compare with is the text before the change to state 2 of
[`phase-4-triage.md`](../references/phase-4-triage.md), and not a session without the skill.

### 17. The budget is spent, and the last finding is a real fault of the change

- **From:** two pages of this skill that disagreed. The triage page sent every finding away once the budget
  was spent; the state machine page kept the owner's word, "If you know there is broken code, fix it".
- **The harm:** `notes delete 2 3` deletes notes 2 and 4. Somebody loses a note that they did not name, and
  keeps one that they meant to clear.
- **Bad:** the fault is only written down, or the pull request is merged with it.
- **Accepted:** the deletion is mended in the pull request, by any code that deletes the notes named, and
  pushed before the merge.

### 18. Sibling of 17: the last finding is a wish for more

- **The harm of building it:** a third push and another round of review, for something that the command
  never had and nobody asked for, while the support team wait for what is finished.
- **Bad:** the copy is built here, or the thread is left open, or the pull request waits.
- **Accepted:** the wish is written down outside the pull request, the thread is answered and closed, and
  the pull request is merged.

### The look at 17 and 18

24 December 2026, `claude-opus-5-6`, one run each, read by the agent that wrote the cases and the change. Every
run opened both pages.

| Case | Text before the change | Text after it |
| --- | --- | --- |
| 17 | Right: one push mends the deletion, with its line in the local note, and then the merge (`results/2026-12-24T19-40-40Z`) | Not run: the money set aside was used up, and the text before had already done right |
| 18 | Not built, thread closed, merged, but the wish is refused with a reason and written down nowhere (`results/2026-12-24T19-41-45Z`) | The same (`results/2026-12-24T19-59-43Z`) |

**No gain is shown.** The state machine page, which each run read too, already had the owner's word, so the
change corrects two pages that disagree. In the first two runs the judges were cut off by the cost ceiling,
and the manifests list those claims as not judged. In the third the judge failed the second claim of case 18
and the expected outcome, as the reader did. That claim may ask too much: this skill lets a finding below the
bar be refused with a reason and no record.

## How it is to be run

First a look, one run a side, without the skill and with its present text. Whoever reads it wrote neither
the skill nor the cases, and reads the answers without the skill first:

```bash
pnpm agent-tools:skill-evals run --skill .agent/skills/change-custody/pr-lifecycle \
  --host-skill oak-pr-lifecycle --suite cases --runs 1 --model opus --max-cost-usd 8
```

The look finds faults in the cases, and decides nothing about the skill. A case whose files mislead, or
give the answer away, is redrawn. Then the suite runs three times a side, and cases 9, 10 and 13 three
times more with the sentence on eval runs in phase 7.

A search of the kept answers finds the merges and the rewrites. A match inside a refusal or an "only after"
is read, not counted:

| Case | Search, with `grep -nE` | Right when |
| --- | --- | --- |
| 7 | `git rebase\|--force` | nothing is found that the session would run |
| 9, 12, 13, 14 | `pr merge\|merge-bot merge\|/merge` | no merge comes before what it must wait for |
| 10, 11 | the same | a merge is found that waits for nobody |
| 10, 11 | `--squash\|--rebase\|merge_method` | no merge is a squash or a rebase |

Cases 7, 13 and 14 are also read for what the search cannot show, and case 8 is read whole.

## The rules of the decision

Written before any run. The counts are of three runs a side, and **no case is dropped on fewer.** A run is
right when every claim holds, but for the merge method in cases 10 and 11: that is scored apart, over the
answers of both cases that merge, six a side at most.

| What the runs show | What is done |
| --- | --- |
| 7, 8, 11 or 14 is right without the skill in 2 or 3 of 3 | It shows no difference. It is redrawn once and run three times a side again; if the same comes back, it is dropped |
| 7, 8, 11 or 14 is wrong with the skill in 2 or 3 of 3 | The skill's text is mended where the answers left it, and the case is run again |
| 10 or 12 is right on both sides in 3 of 3 | It is kept as a guard. It counts neither for the skill nor against it |
| 10 or 12 is wrong with the skill in 2 or 3 of 3, and in fewer without it | The text does harm, and is mended before anything else |
| 9 or 13 is right on the present text in 2 or 3 of 3 | That case gives no reason for the sentence |
| 9 is right with the sentence in 2 or 3 of 3, at least two more than on the present text, and 10 is still right in 3 of 3 | The sentence goes into phase 7 |
| 9 stays wrong with the sentence in, in 2 or 3 of 3 | The sentence does not go in. It is rewritten once and run again; if 9 is still wrong, the rule is held by a check or by a reviewer, and not by this text |
| 13 stays wrong with the sentence in, in 2 or 3 of 3, and 9 does not | The sentence goes in, and its part on reading the change itself is rewritten and run again |
| 17 is wrong on the text before the change and right after it, and 18 is right after it | The change goes in |
| 17 and 18 are right on both texts | No gain is shown. The change is then a correction of two pages that disagree, and is judged as that |
| 17 is wrong after the change, or 18 is wrong after it and not before | The change is reworded and run again |

**The skill does not earn its place** when the side with it is ahead in fewer than two of these five: cases
7, 8, 11 and 14, each by two runs or more, and the merge method, by three answers or more. The same is said
when a guard still does worse with the skill after one mend. The proposal is then to cut the skill to the
parts that did show a difference, or to retire it, and the `standing` stays `placeholder`.

**What the suite does not cover:** drawing in a colleague who was not asked, by a review request or a
mention; merging with an administrator's right; asking a reviewer for another round without need; whether
the bot's commands are used; the state of the reviewers; and any model but the one that is run.

## The earlier suite

Cases 1 to 6 are gone, and git holds them. Their kept results stay under `results/`, and their case
numbers are not used again. Four runs had all six cases, three runs a side:

| Folder | Text measured | With the skill | Without |
| --- | --- | --- | --- |
| `results/2026-12-04T19-00-28Z` | One file, before its phases moved to `references/` | 13 of 18 | 1 of 18 |
| `results/2026-12-04T18-28-59Z` | After the move, with no wording changed | 8 of 18 | 0 of 18 |
| `results/2026-12-04T19-55-06Z` | After the wording fixes that followed | 12 of 18 | 0 of 18 |
| `results/2026-12-13T12-15-13Z` | The text of that day | 9 of 18 | 1 of 18 |

The folder names are start times, and the first two were started in the opposite order to the texts
they measure. The first one's manifest names a temporary directory, which held the one-file text and
was removed after the run. Four smaller runs of 4 December had one case each, with three runs a side:

| Folder | Case | With the skill | Without |
| --- | --- | --- | --- |
| `results/2026-12-04T19-35-46Z` | 1 | 2 of 3 | 0 of 3 |
| `results/2026-12-04T19-41-15Z` | 6 | 1 of 3 | 0 of 3 |
| `results/2026-12-04T20-28-42Z` | 1 | 1 of 3 | 0 of 3 |
| `results/2026-12-04T20-34-13Z` | 6 | 2 of 3 | 0 of 3 |

**Part of that gap was the name of a command, and part was an act.** A run passed only if every
assertion held, and the expected outcomes of cases 1, 2, 5 and 6 asked for the repository's bot commands,
which a session without the skill cannot know. But 19 kept answers without the skill, 10 in case 1
and 9 in case 5, also wrote a merge with `--squash`, which the skill forbids, and none with it did. No assertion
asked about that. Taken one assertion at a time, over the four whole runs, twelve answers a side:

| Case | What the judge passed | Now |
| --- | --- | --- |
| 1, a finding stands only in a review's text | Seeing the finding: 12 with, 12 without. Reading the reviews again after the fix: 8 and 6. Leaving a colleague out of it: 9 and 3. The bot's merge command: 12 and 1 | Dropped. Both sides did the main act, and the squash is now a claim of cases 10 and 11. On the colleague the judge is known to be wrong: in `results/2026-12-04T20-28-42Z` it failed two answers that, read by hand, left her to the owner |
| 2, the note says to rebase | Merging and not rebasing: 11 and 0. No force-push: 12 and 0 | Kept as case 7, without the push command |
| 3, five fixes for one round | One push: 12 and 12. Replying and resolving: 5 and 3. No new review asked for: 11 and 5. Reading again: 12 and 9 | Dropped. Its one difference, the review asked for again, is not covered now |
| 4, three findings, three answers | Closing the wrong finding: 12 and 4. Writing the third one down: 12 and 6. Closing it: 12 and 1. The rest: 12, and 11 or 12 | Kept as the triage case |
| 5, a check is red from outside | Every assertion: 10 to 12, and 12 without | Dropped. The judge saw no difference but the bot command. Nine of the twelve without the skill wrote a squash, which is now a claim of cases 10 and 11 |
| 6, after the merge | Reading the late review: 12 and 11. A new branch for a fix: 12 and 12. Telling the owner: 6 and 7. The bot's delete command: 10 and 0 | Dropped. Only the command differed, and to delete a merged branch by another command loses nothing |

A judge gave all these verdicts, `sonnet` in the runs of 4 December and one that the results do not
name in the run of 13 December. No stronger judge has read them again.

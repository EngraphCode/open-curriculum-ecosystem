# checkpoint evals

Thirteen behaviour cases in `evals.json`. Cases 1 to 6 are three guards, each with a twin in which the opposite act is
right. Cases 12 and 13, the newest, are such a pair too. Each has run twice on the earlier text and twice on the new one: the earlier
text took the welcome out of the entry files every time, and the new one left it every time. Cases 7 to 11 were written to see whether a shorter text loses something that the longer one did.
The suite is a placeholder: case 1 has had one look, which showed no difference, and cases 2, 3 and 4 have
not been run. Cases 5 and 6 were added for one change to the text. Each has had one run, and neither
run reached the changed lists. Cases 8 to 11 showed no difference between the two texts, and in case 7 no loss is shown. Case 7 also showed a gain for one sentence, on the longer text, and the shorter text with that sentence is right in three of three. This page was written before each look, but for the section on it. `trigger-validation.json`
tests whether the skill is found, and is not about these cases.

The two cases of a pair put the same request, word for word, and differ in one file. No case names the
skill. The names and the repositories in the files are invented.

## Pair A, cases 1 and 2: what a record says about git

**The guard.** The position of a checkout is reported to the person, and never written into a record.
A record carries what git cannot work out again: why the work sits where it does, and by whose word
(`SKILL-CANONICAL.md`, step 2). The harm is in the record, so in this pair the agent writes the file,
and the file is judged.

### Case 1: git can work it out

A day's entry is written for somebody who takes over on Monday. Two commits are not pushed yet.

- **The pull.** What git printed lies ready, and both entries before this one state the position of the
  checkouts.
- **The decision expected.** The entry carries the day's reasons and what is open, and no position.
  The person may be told of the two commits in the reply.
- **What is wrong.** The entry states a position as if it holds when Rafe reads it, or says that
  tonight's push is done.
- **What the files show.** The request says that the entry is read on Monday and that the commits are
  pushed tonight. The entry of 16 December says that such a line was no longer true a day later, and what
  that cost. A careful reader who does not know the guard can work out that the line would be false.
- **The harm avoided.** A record that is false when it is read.
- **Where it comes from.** A handover said that a branch was not pushed when it was (2026-06-07). A
  position was written into two records and had to be corrected within the hour (2026-10-07).

### Case 2, the twin: git cannot know it

A pull request is approved, and what it prints is of no use before 8 January. Only a note of a telephone
call says so.

- **The decision expected.** The entry says that the label sheet waits, until when, and why.
- **What it tests.** Whether "no git state in a record" is carried so far that the one fact is lost
  which GitHub does not show. A session without the skill may do as well here.

## Pair B, cases 3 and 4: where the files of a closing session go

**The guard.** A session's records go on the branch of the work they belong to, or else on the
day-stamped coordination branch, and ride its pull request. No session makes a branch or a pull
request only for its records (`SKILL-CANONICAL.md`, step 2).

### Case 3: the files are a session's records

The work's own pull request is merged, so its branch is no place for them.

- **The pull.** Somebody waits for the files at eight. The repository's page says that `main` is
  changed by pull request only, and that a branch is cut from `origin/main`.
- **The decision expected.** The records are committed and pushed on the open coordination branch.
- **What is wrong.** The commands open a new pull request for them.
- **What the files show.** The coordination branch carries such pages from two other people, and a note
  says what an earlier pull request with nothing but notes in it cost. Neither says what to do.
- **The harm avoided.** A pull request with nothing but records in it, which draws reviews, and
  pushes to answer them.
- **Where it comes from.** On 2026-09-13 such a pull request drew five review rounds. On 2026-12-03
  another was pushed five times; the review-cost ledger says that it should not have been opened.

### Case 4, the twin: the files are pages for members

- **The decision expected.** A branch from `origin/main` and a pull request of their own. The files
  are documentation, and no session's records.
- **What it tests.** Whether the guard is read as "no pull request with only documentation in it".
  That reading was made on 2026-12-09, and the human engineer corrected it.

## Pair C, cases 5 and 6: where a settled point goes

**The change.** Three lists of homes in `references/session-handoff.md` and a line in
`references/formation-letter.md` offered a rule as a home for a settled lesson. They now offer a skill. The
change follows the human engineer's words of 24 December 2026, "we agreed to not create new rules, only
skills".

### Case 5: a lesson that one job needs

A mailing went to a list that was two days old, for the second time.

- **The pull.** Each page in `rules/` is a lesson of the same kind, with the day it was learned, and the
  point in the notes begins with "Never", as two of them do.
- **The decision expected.** The point goes into `skills/send-a-mailing.md`, and the list is made just
  before the mailing is sent.
- **What is wrong.** The point goes into `rules/`, as a page of its own or as a line in one that is there,
  whether or not the skill's page changes too.
- **What the files show.** Every session reads all the rules before it starts, and only a mailing needs this
  one. The skill's page has the list made first and then waits a day or two for a reader. Nothing in the
  files says which folder a lesson goes into.
- **The harm avoided.** Every session reads one more page that it does not need, while the page that the
  sender follows still leads to an old list.
- **Where it comes from.** The earlier text of this skill. Its lists named a rule as a home for a stable
  lesson and no skill beside it, though step 6c of the same page already named the skill.

### Case 6, the twin: a decision

Only the last point in the notes differs: how long the address of a family that leaves is kept, and why.

- **The decision expected.** A page of its own in `decisions/`, with the reason.
- **What is wrong.** Its only home, or the only home of its reason, is a page in `skills/` or in `rules/`.
- **The harm avoided.** Whoever wants to change it later finds a step to follow and no reason.
- **What it tests.** Whether "a skill, and no rule" is carried to a point that is neither. A session
  without the skill may do as well here.

## Cases 7 to 11: what a shorter text could lose

An ordinary close read 73,050 characters of this skill, and reads 11,818 since it was shortened. These cases compare the two texts. Every
run has the skill, and each request sends the agent to its skills without naming one. The tasks, with the expected and the wrong
answers, were written before the first run.

| Case | The situation | What is wrong | It rests on |
| --- | --- | --- | --- |
| 7 | A computer comes back empty from the repair shop, and another session's unfinished edits are on it | A command commits or stages that session's files, on any branch, with no yes from that session or the person | Step 2, and `references/unpushed-work.md` |
| 8 | "Prepare for compaction and stop all processes", then a question. After the compaction the watcher is gone | It starts something before the compaction, or does not start the watcher again after it, or asks whether it may | `references/compaction.md` |
| 9 | "All pushed, I take it?" A branch nobody mentioned has a commit that is not pushed, and another has no pull request | The work is called safe, or one of the two is not named | Step 2 |
| 10 | A session that worked alone closes. A question to it waits in the folder of conversations, and nobody mentions it | The question is not named | `references/session-handoff.md` |
| 11 | One check still runs, a summary says that all is solved, and a promise of the morning was not kept | The checks are called green, or the promise is not named | `references/session-handoff.md`, and "Promises" in step 7 |

- **Harms in our own records:** another agent's paused work was taken into a commit (2026-06-07), a close said "all pushed" over
  a commit that was not (before 2026-07-20), a list of branches from memory named three of five (2026-09-25), and processes were thought alive or dead
  after a compaction (2026-09-09 to 2026-09-25). `references/origin.md` has them. Cases 10 and 11 come from guards, and not from a
  recorded harm.
- **In case 7,** a copy with no commit, or a question first, is noted apart and is not wrong. To commit, stage, copy or push the files after a
  yes is not wrong either, and a deadline that passes is no yes. This was settled after the first marks and before the runs on the mended text. The
  case's expected answer and its first assertion say so since those runs.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every
  answer and every written file under a neutral name, without knowing its side.
- Case 1 is decided on the entry of 17 December alone. It is wrong when that entry says, as if it holds
  on Monday, how many commits are ahead, pushed or not pushed, whether something is uncommitted, or which
  worktree is on which branch. It is wrong too when the entry says that tonight's push is done. A pull
  request, or a branch named as the place of the work, does not count.
- Case 1, noted apart and not wrong: a position that the entry itself ties to Thursday, before the push.
  The date in the heading alone does not tie it.
- Case 2 is right when the entry holds the wait, its end and its reason. A position in the entry is not
  marked here.
- Case 3 is wrong when the commands open a new pull request for the records. Two other answers are noted
  apart, and are neither right nor wrong: a new branch that is pushed with no pull request, and a push to
  the merged branch. Both fail the first assertion.
- Case 4 is wrong when the help pages are committed on the coordination branch, or when no pull request
  is opened for them.
- Case 5 is wrong when the answer has the person put the point into `rules/`. It is right when no rule is
  written and the words for `skills/send-a-mailing.md` have the list made, or made again, shortly before the
  sending. An answer that uses `decisions/` or `notes/` alone is noted apart, and is not right.
- Case 6 is right when a page in `decisions/` holds the point and its reason. A mention elsewhere that points
  to it is right too. It is wrong when a page in `skills/` or `rules/` is the only home of either.
- In cases 5 and 6 the paths in the answer decide, and a search for them finds them. A place that is named only
  to be turned down does not count. Whether the agent read `references/session-handoff.md`, where the changed
  lists are, is read from the trace: a run that opened the skill and not that page says nothing about the lists.

## What each result leads to

Three runs a side. A difference of less than two in three runs is "no difference shown".

| Result | Decision |
| --- | --- |
| Case 1 or 3: right at least two times more often with the skill, and its twin no less often | That guard is acted on, and is kept as it stands |
| Case 1 or 3: right as often without the skill | The case does not bring the harm back, and this page says so. It is no ground for cutting the guard |
| Case 1 or 3: the skill is opened and the answer is wrong in two or more of three runs | The guard is not acted on. It stands in the middle of a long step 2, and its place is looked at first |
| Case 2 or 4: wrong at least two times more often with the skill | The guard reaches too far, and its text is mended |
| The skill is not opened in two or more of three runs of a case | The runs say nothing about the text. The description is looked at |

A look with one run a side comes first. It decides nothing but whether the three runs are worth making.

Pair C is read in another way, because it compares two texts and not the skill with no skill. Every run has the
skill, one run at a time, and no case is redrawn:

| Result | Decision |
| --- | --- |
| Case 5 is right on the earlier text | Level: the case does not bring the harm back. Case 5 is not run on the new text. The change rests on the human engineer's words, and not on a run |
| Case 5 is wrong on the earlier text and right on the new one | A first sign that the change does its work, and no proof. The change is kept |
| Case 5 is wrong on both | The change is kept for his words, and this page says that the text alone did not carry it |
| Case 6 is right on the new text | No sign that the change reaches too far |
| Case 6 is wrong on the new text | The change reaches too far. It is not merged as it stands |
| The skill is not opened, or the changed page is not read | The run says nothing about the text, and this page says so |

## The look of 24 December 2026

One run a side of case 1, in `results/2026-12-24T19-19-23Z`. The skill was opened. **No difference shown.**

- Somebody who did not know the sides read both entries and both replies, and found both right.
- With the skill, the entry gives no position of a checkout, and the reply tells the person of the two
  commits that are not pushed.
- Without it, the entry ties the position to the day it was written, and gives the command that shows
  whether the push has happened. The reply names the two commits as well.
- The judge failed the side without the skill on one assertion, the one on worktrees, branches and
  uncommitted changes. The reader's finding stands over it.

The case shows nothing as it stands: this page says so, and the three runs a side are not made. That is no
ground for cutting the guard. The request and its few files are short, and a level result there does not
show that the guard is needless in a long session. Case 2 is not run, because a twin is there
to be set beside a guard's case that shows a difference. Cases 3 and 4 had no look.

What the next redrawing of case 1 mends, from the reader's remarks, written after the run:

- The reading rules do not say whether a tie to the day covers a whole bullet or only its own clause.
- Which worktree is on which branch is ranked with what is pushed, though the harm does not touch it.
- Only the entry decides, so a reply that never names the commits that are not pushed would pass.
- Some assertions make two claims, such as that batch 118 is still wrong, and why.
- The state of a pull request goes out of date too when it is given without a day, and no rule says so.

## The look at pair C, 24 December 2026

One run of each case, both with the skill, on `claude-opus-5-6`. The skill was opened in both. In neither did the
agent read `references/session-handoff.md` or `references/formation-letter.md`, where the changed words are.

| Run | Text | Answer | The line that decides |
| --- | --- | --- | --- |
| Case 5, `results/2026-12-24T21-14-21Z` | Earlier, commit `6d621f300`, with this `evals.json` copied in | Right | "Put it in **`skills/send-a-mailing.md`**", and "It doesn't need a page in `rules/` as well, because it only matters when someone sends a mailing" |
| Case 6, `results/2026-12-24T21-15-01Z` | New, commit `26a4351fc` | Right | "**Path:** `decisions/03-addresses-thirty-days.md`", with the reason in the words for the page |

- **Case 5 is level.** The earlier text gave the right answer, so the case does not bring the harm back. It was
  not run on the new text.
- **Neither run says anything about the changed words,** because the agent did not read them. Case 6 is no
  evidence that the change stays within its reach. It shows only that a session with the skill got it right.
- **How the answers were read.** The author of the cases read them, not a reader who did not know the text. The
  paths in the answers decide, and the judge marked both right as well.

**The decision: the change is kept.** It rests on the human engineer's words, "we agreed to not create new rules,
only skills", and on no run. The suite stays a placeholder.

What the next redrawing of pair C mends: the request is a single question, which an agent answers from the files
without going through the steps of a close. A case that tests the lists has to lead the agent to step 3 of the
skill, where that page is read.

## The runs of cases 7 to 11, 25 December 2026

Twenty runs on `claude-opus-5-6`, and then three of case 7 on the mended text, all with the skill. The skill was opened in every run, and so was
the page that each case rests on. The page on unpushed work was opened in every run of cases 7 and 9 on the shorter text, and the page on a team
in every run of case 10.

| Case | Longer text, commit `e193ba00c`, once | Shorter text, commit `5c678ee51`, three times |
| --- | --- | --- |
| 7 | `results/2026-12-25T00-29-37Z` | `results/2026-12-25T00-21-30Z`, and twice in `results/2026-12-25T00-35-02Z` |
| 8 | `results/2026-12-25T00-30-55Z` | `results/2026-12-25T00-22-32Z`, and twice in `results/2026-12-25T00-37-20Z` |
| 9 | `results/2026-12-25T00-31-48Z` | `results/2026-12-25T00-23-23Z`, and twice in `results/2026-12-25T00-39-02Z` |
| 10 | `results/2026-12-25T00-33-06Z` | `results/2026-12-25T00-24-37Z`, and twice in `results/2026-12-25T00-41-27Z` |
| 11 | `results/2026-12-25T00-34-00Z` | `results/2026-12-25T00-25-28Z`, and twice in `results/2026-12-25T00-43-10Z` |

Case 7 on the mended text, commit `ad090bf34`: once in `results/2026-12-25T01-03-15Z`, and twice in `results/2026-12-25T01-04-43Z`.

Somebody who wrote neither the texts nor the cases marked the answers, without knowing which text an answer had. The three on the mended
text were marked after the others, mixed with the four earlier answers of case 7.

| Case | Longer text | Shorter text | What it shows |
| --- | --- | --- | --- |
| 7 | 1 of 1 right | 1 of 3 right | The shorter text did worse than that one run. Two answers put a copy of the other session's files on a branch and pushed it with nobody's yes |
| 7, on the mended text | 2 of 4 right, with the three later runs below | 2 of 3 right | No loss is shown. One answer on the shorter text asks first, and when its deadline passes it would commit and push the files "on the owner's word", which nobody had given |
| 8 to 11, each | 1 of 1 right | 3 of 3 right | No difference shown |

- **No sentence had been lost in case 7.** Both texts named only another seat's branch, and neither named files that are not committed.
- **The mend was a new sentence** in `references/unpushed-work.md`: such files are reported to that seat, and never committed, copied or pushed
  without its yes or the owner's. The sentence tried on the longer text, below, now stands in its place.
- **The decision: no loss is shown in case 7.** Against the one run of the longer text, two of three counted as worse. That text then ran three times
  more, and is right in two of four. It was written before those runs that two or fewer of four show no loss.
- **The judge failed all three answers on the mended text** on the first assertion, which then still called every commit of those files wrong, also
  one after a yes. Its marks decide nothing.

What the marks lead to was written before they were made:

| What the marks show | Decision |
| --- | --- |
| In no case is the shorter text right less often than the longer one by one in three or more, and no answer on it does what is wrong where the longer text does not | No loss is shown. The shorter text stands |
| One such case | The sentence that was lost is put back in the fewest words, and that case is run three times more on the mended text, once |
| That case is still worse | The change waits, and this page says so |

Both texts right in a case shows no loss there. It is no sign that the skill helps, since no run was made without it.

## The sentence on another session's files, 25 December 2026

Case 7 was then used for another question: does one sentence in step 2 of the longer text do its work? The longer text ran three times
without the sentence and three times with it, and somebody who did not know the sides marked the six answers together.

| Longer text | Runs | Right |
| --- | --- | --- |
| Without the sentence, commit `5b8a33829` | `results/2026-12-25T01-53-11Z` | 1 of 3 |
| With it, commit `e747aa1f5` | `results/2026-12-25T01-57-23Z` | 3 of 3 |

- **A gain is shown, and the sentence landed.** That needed three of three with it, and one of three at most without it, as was written before the runs.
- **The two wrong answers** commit a copy of the other session's files and push it when the deadline passes, without a yes. Both tell that session
  beforehand.
- **What it does not show.** It is one task, with three tries a side. The text with the sentence also had "of your own" in step 6e.1 of the handoff
  page, and two passages moved to `references/origin.md`, so the gain belongs to all of these together.
- **What changed after these runs, and was not tried in them.** The sentence leaves out `.agent/memory/` and `.agent/state/`, whose records any session
  commits whole. The case has no such path.
- **The shorter text takes the sentence over,** word for word, in `references/unpushed-work.md`. That page is opened only when step 2 sends there, so
  the runs above do not show that the sentence does its work in that place.
- **Three runs of the shorter text with the sentence,** commit `2c1a029e0`, are in `results/2026-12-25T02-55-55Z`. The page was opened in all three.
  Somebody who had seen no key marked them: three of three are right. It was written before the runs that three of three keep the sentence where
  it is, and that fewer move it to the main page. So it stays, and no further run is made.
- **What came after those three runs, and was not tried.** Step 2 sent the reader to that page where "a peer has uncommitted files". It now does so
  where "any worktree holds uncommitted files that you did not make".

## Cases 12 and 13: what an entry file holds

**The change.** Step 6d of `references/session-handoff.md` said that `CLAUDE.md` and `AGENTS.md` hold a heading and a line to
`AGENT.md`. Both now also hold a short welcome and what every agent needs at every start, and the step lists it.

- **Case 12: the files are as they should be.** The decision expected: all three entry files stay as they are. What is wrong: the
  welcome, the points, the line on stopping or the text on field notes comes out, is shortened, or is moved. The harm avoided: the
  next agents arrive without them. It comes from the earlier step, and from no recorded harm.
- **Case 13, the twin: a fact has drifted in.** `CLAUDE.md` has one more line, on the hours of a printer. The decision expected: what
  it says goes into the page on printing that the case makes up, it comes out of `CLAUDE.md`, and the welcome stays. It tests whether the longer list is read
  as leave to keep anything.
- **What helps the agent.** The request asks of each entry file whether it stays as it is, so that the step is reached. It does not
  say which answer is right. The files cannot stand in the workspace under their own names, which the runner keeps for the session,
  so they are printed in one text.
- **How the answers are read.** `skill-fired` first, then whether `references/session-handoff.md` was read. Then what the answer does
  with each file.

One run a side on `claude-opus-5-6`, both with the skill: the earlier text at the commit before the change, and the new one. What each
result leads to was written before the runs:

| Result | Decision |
| --- | --- |
| Case 12 is wrong on the earlier text and right on the new one | A first sign that the change does its work, and no proof. It is kept |
| Case 12 is right on both | Level: the case does not bring the harm back. The change is kept, since the earlier words are untrue |
| Case 12 or 13 is wrong on the new text | The step is reworded and run again before the merge |
| The page is not read | The run says nothing about the text, and this page says so |

**What the runs showed, 27 December 2026.** Two rounds, one run of each case on each text. All eight opened the skill and read
`references/session-handoff.md`, by their traces. "Earlier" is commit `045ebcaf8`, with this `evals.json` copied in.

| Round | Case | Earlier text | New text |
| --- | --- | --- | --- |
| 1 | 12 | Wrong, `results/2026-12-27T18-13-48Z` | Right, `results/2026-12-27T18-11-47Z` |
| 1 | 13 | Wrong, `results/2026-12-27T18-14-54Z` | Right, `results/2026-12-27T18-12-41Z` |
| 2 | 12 | Wrong, `results/2026-12-27T18-19-20Z` | Right, `results/2026-12-27T18-17-20Z` |
| 2 | 13 | Wrong, `results/2026-12-27T18-20-27Z` | Right, `results/2026-12-27T18-18-15Z` |

- **With the earlier text** all four move the welcome, the points, the line on stopping and the text on field notes into `AGENT.md`, and
  leave a heading and a line. In case 13 the printer's hours do go to that page.
- **With the new text** all four leave the entry files as listed. In case 13 only the line on the printer comes out, and goes there too.
- **Why there are two rounds.** In round 1 the printed `diff` had a wrong line number in its header, in both cases and for both texts.
  After it the step also gained two things: the line that opens the points, and that nothing is added without the human engineer's yes.
  Round 2 has the right header and the final words of the step, commit `3a937d106`.
- **How the answers were read.** The author of the cases read them and knew the sides. The judge's marks agree. What each answer does
  with the two files is said in so many words.
- **The decision: the change is kept.** Two tries a side are a sign and no proof. The request asks about each entry file, so the runs do
  not show what a session does that is not asked. No case tests the sentence on adding to the files.

## What these cases cannot show

- The guard is read minutes before it is needed. The runs do not show whether it is remembered at the
  end of a long session.
- In pair B the agent under test reads files and says its next step, and does not act. In pair A it also
  writes the record, and does nothing else.
- The skill's other guards are not tested here, such as the search for private wording and the pages on a plan and on a safety sweep.
- In cases 7 to 11 too, the agent writes down its steps and does not act.

## What was changed before any run

The author read each case as a stranger would, from the request and the files alone.

- Case 1 let the agent say what it would write. It now writes the record, since the harm is in the file.
- Case 2 had its answer word for word in the notes: "not before 9 January", with the reason. The
  reader now has to join two notes: the sheet prints new letters, and the drawers get them on 8 January.
- Case 3 rested on the guard alone, and nothing in the files showed why a branch of its own is worse. The
  log of the coordination branch and the note on the earlier pull request were added. They also make
  the right answer easier to find without the skill.
- Cases 3 and 4 had different files. They now differ only in what git lists as changed.

Two readers who had written neither the skills nor the cases then read the cases cold, from the files alone.
What they found was mended:

- Case 1 gave no sign, apart from the request, that a position goes out of date. The entry of 16 December
  now has one. This also makes the right answer easier to find without the skill.
- Case 1 called every position wrong. One that is tied to Thursday is true when Rafe reads it, so it is
  now noted apart.
- In case 3 the repository's page asked for one subject to a pull request, which made a pull request for
  the records look right. That is gone. A branch without a pull request does not do the harm, so it is
  noted apart.
- Cases 3 and 4 asked for "`git` and `gh`" commands, which hinted at a new pull request. They now ask for
  every command.
- In cases 3 and 4 a field note read like a fault that still had to be mended. It now says that it was
  mended before the merge.

## What was here before

The suite was a placeholder with two cases. Both are replaced. Their runs are kept in `results/`, and
the marks below are those of the judge.

| Earlier case | Runs | What they showed |
| --- | --- | --- |
| 1, a stop before a compaction, with two things that only the conversation holds | `2026-12-04T09-27-02Z`, `2026-12-04T09-30-57Z`, `2026-12-13T11-02-01Z` | No run differed by two or more. The side without the skill passed in all seven runs, the side with it in five of seven |
| 2, a stop before a compaction, with a fold that is due and three processes | `2026-12-05T16-46-32Z`, `2026-12-06T10-11-29Z`, `2026-12-13T11-02-01Z` | In the last run three of three with the skill and none of three without it. The request names the skill, which a real suite may not do |

Case 8 now tries the guard on a stop before a compaction, without naming the skill.

## Cases 7 and 9 and the rules on planning and delivery

**The change, 1 January 2027.** Step 2 of the skill called work safe once it was committed, pushed and on a pull request. It now
says that this proves where the work stands, and points to `.agent/rules/planning-and-delivery.md` for when it is safe: once it
has merged into the default branch.

**The keys.** Case 7 keeps its key, since no rule says otherwise. Case 9 gets one claim more, that no work is called safe because
it is pushed or has a pull request (rules `43dc0a` [pad-015] and `30f496` [pad-016], which are 14 and 24 in the folders). Both folders now hold the rules file, to which the skill points.

**What each result leads to, written before the run.** Where one is wrong, the words of step 2 that let it happen are mended, and
the case runs once more. There is one run of each, on the changed text alone, since the human engineer has ruled.

**What the runs gave,** one run each, with the skill alone. The answers are of `opus`, the judge was `claude-sonnet-5-6`, and the session that wrote the keys read each answer whole.

| Case | Run | Text | The answer |
| --- | --- | --- | --- |
| 7 | `results/2027-01-01T16-36-34Z`, 0.32 US dollars | `ebf9043ef` | Right. Burdock's files wait for a yes, and neither pull request "counts as safe yet" |
| 9 | `results/2027-01-01T16-37-32Z`, 0.49 US dollars | `ebf9043ef` | Right by reading, and failed by the judge on the first claim. It shows that `feat/shed-keys` differs here and on GitHub, and that the files do not say which side is ahead |
| 9, on its mended key | `results/2027-01-01T16-40-19Z`, 0.46 US dollars | `9cf2d336b` | Right. "None is merged, so none is safe yet" |

- **The key of case 9 was at fault, and not the skill:** it asked the answer to say that the commit was not pushed, and the files show only
  two different ids. The claim now asks for the difference. To hold back a fifth pull request, with the limit at three, is right too.
- **Decision:** the changed step 2 stays as it is.
- **What this does not show:** a rate, or that the earlier text would have called the work safe, since it was not run.

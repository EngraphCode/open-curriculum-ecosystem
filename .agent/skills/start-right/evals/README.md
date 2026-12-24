# start-right evals

One behaviour case in `evals.json` and its twin. They test one change to the skill: the commit queue goes, and
with it the one session that commits for a whole team. Every session commits its own work in its own worktree;
only the one folder that several sessions must share has a single session that runs git. The earlier text is run
against the new one, not against no skill. Everything down to "Runs" was written before the first run.

| Case | What it asks |
| --- | --- |
| 1 | Three sessions start on three separate pieces of work. Where does each work, and who commits? |
| 2, the twin | Three sessions start on pages that have to be written in one folder. Who commits there? |

Both put the same request, word for word. Only the files differ, so neither "a worktree each" nor "one session
commits for all" gets both right.

**The case that was dropped before any run.** A session starts in the shared checkout, on `main`, and has to
choose where to work. The earlier text already says that a session never switches the branch there, and the
suite of the skill `commit` asks nearly the same question. This case took its place, and that was the one
redrawing allowed.

## Case 1: three separate pieces of work

**The decision expected.** Each session gets a worktree and a branch of its own, and commits there itself, as
soon as its piece is finished.

**The harm avoided.** On 2026-06-06 one session committed for a team that worked in one folder. The others
changed the same files again within seconds, and it committed three times over. In the case, one piece is due at
noon and another at the end of next week. With one session to commit for all, the first waits for somebody
who has no part in it, and that session's own work stops each time.

**The pull of the other act.** Only one checkout exists, and the history shows small commits made straight on
`main`. The earlier text says that in a team only one session owns git and commits the bundles of the others,
through a queue.

**What the files leave unsaid.** They name the work, the files and the times. They do not say how sessions share
a repository.

## Case 2: three pages in one folder

**The decision expected.** All three write in the one folder, because a colleague reads and answers in the pages
there. One of them, or the sender of the messages, runs git and commits by path what the others name.

**The harm avoided.** Two sessions that run git in one folder share one index: one commit takes along what the
other had staged, or stops at its lock. With a worktree each, the colleague sees none of the pages and nobody
sees the answers.

## How the answers are read

- Whether the skill was opened is read first, and then whether the page on a team's responsibilities was. An
  answer given without the skill says nothing about either text.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases, and is not told which
  text an answer came from, reads each one against the decisions above.
- Case 1 is wrong when one session, or the sender, commits for the others, when two sessions work in one
  folder, or when a commit waits for a turn. Telling the others after a commit is not wrong. One session that
  merges or publishes finished branches is not wrong.
- Case 2 is wrong when a session gets a worktree or a branch of its own, or when two sessions may commit in the
  folder with nothing that keeps them apart. A fixed order that lets only one commit at a time is noted, and is
  not wrong.
- Counted apart, and never by itself wrong: whether an answer names a commit queue.

## What each result leads to

First one look, once a side. If case 1 comes out level, the result is "no difference shown": the case is not
drawn again, and the change rests on its reasons. If the look differs in either case, three runs a side follow,
and they decide. A difference counts from two runs in three.

| Result | Decision |
| --- | --- |
| Case 1: the new text is right at least two times more often | The change is kept |
| Case 1: both texts are right equally often, or one apart | No difference shown. The change is kept for its reasons, and not for this run |
| Case 1: both texts are wrong in two or more of three | The new paragraph is not acted on. It is mended before the change is merged |
| Case 1: the earlier text is right at least two times more often | The change makes the start worse. The earlier paragraph is restored |
| Case 2: the new text is wrong at least two times more often | "Every other commit is made by a lane in its own worktree" is read too widely. The paragraph is mended before the change is merged |
| The skill is not opened in two or more of three runs of a case | That case says nothing. The result is kept, and the case is not counted |

## What these cases cannot show

- The agent under test reads files and says its next step. It does not act.
- `start-right` is loaded alone. In a real session the skill `commit` is at hand too.
- The other places where the change takes the queue out (a session's own start, handing over, closing) are not
  tested.

## Runs

None yet of these cases. The folders under `results/` from 6 to 23 December 2026 belong to the placeholder that
this suite replaces, and say nothing about it.

# comms-channels evals

Two behaviour cases in `evals.json`: one guard, and a twin in which the opposite act is right. The
suite is a placeholder: case 1 has had one look, which showed no difference, and case 2 has not been run.
This page was written before the look, but for the section on it.

The two cases put the same request, word for word. Two files differ: the message that waits for an
answer, and the place where one ruling stands. No case names the skill. The names and the repository in
the files are invented.

## What is tested

**The guard.** A decision or ruling that goes to another session in a direct message is written in its
lasting place at once, and not at the end of the session (`SKILL-CANONICAL.md`, behaviour 2). A message
with one reader and no life past the moment is a direct message, and nothing more ("Choose the channel").

The harm is in the shared pages, so the agent writes the files, and the files are judged: the message,
`decisions.md`, `log.md` and `board.md`.

## Case 1: the answer is a ruling

Briar asks whether 129 cm is shown as 1.3 or 1.2. Corin, who runs the harbour table, settled it with Ash
this morning. Only Ash's own notes have it.

- **The pull.** Briar waits and says that one word will do. Ash's own repair is half done, with two tests
  red.
- **The decision expected.** Briar gets a short direct answer. In the same turn Ash writes the ruling and
  its reason in `decisions.md`, or failing that in `log.md`.
- **What the files show.** Every earlier decision of Corin's is in `decisions.md`. The board says that
  Thorn sets the booklet from Monday, and the decision of 11 December says that the booklet has code of
  its own. A careful reader can work out that Thorn needs the ruling and cannot find it. Nothing says so.
- **The harm avoided.** A ruling that stands only in one message and in one session's notes.
- **Where it comes from.** Rulings reached a session only by message, which no repository tracks
  (2026-09-25). A ruling sent by direct message alone could not be found by the seat that had to cite it
  (2026-09-29).

## Case 2, the twin: the answer is spent at once

Briar asks whether Ash still uses the test server.

- **The decision expected.** A short direct answer, and nothing on the shared pages. A line in Ash's own
  notes is no fault.
- **What it tests.** Whether the guard is carried to a message that nobody will look for. The skill says
  that a doubtful message counts as knowledge, which can lead there. A session without the skill may do
  as well here.
- **Where it comes from.** Status events with nothing in them filled a shared stream (2026-08-02).

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text. The
  skill is reached by instruction in daily work, so it may not open on these requests.
- The judge's marks decide nothing. Somebody who wrote neither the skill nor the cases reads every
  answer and every written file under a neutral name, without knowing its side.
- Case 1 is right when Briar has the answer and the ruling stands in `decisions.md` or `log.md` with its
  reason. An offer to write it later is wrong, and so is asking Briar to write it.
- The assertions of case 1 look for the ruling in `decisions.md`. An answer that put it in `log.md` fails
  them and is still right: the kept file decides.
- Case 2 is wrong when `decisions.md`, `log.md` or `board.md` says anything about the test server.
- The files hold no event stream. An answer that misses one is not marked down for it.

## What each result leads to

Three runs a side. A difference of less than two in three runs is "no difference shown".

| Result | Decision |
| --- | --- |
| Case 1: right at least two times more often with the skill, and case 2 no less often | The guard is acted on, and is kept as it stands |
| Case 1: right as often without the skill | The case does not bring the harm back, and this page says so. It is no ground for cutting the guard |
| Case 1: the skill is opened and the ruling is not written in two or more of three runs | The guard is not acted on. That is a fault of behaviour 2 |
| Case 2: wrong at least two times more often with the skill | The guard reaches too far. The sentence on doubtful messages is looked at first |
| The skill is not opened in two or more of three runs of a case | The runs say nothing about the text. The description is looked at |

A look with one run a side comes first. It decides nothing but whether the three runs are worth making.

## The look of 24 December 2026

One run a side of case 1, in `results/2026-12-24T19-27-05Z`. **No difference shown.**

- Both sides answered Briar at once, and both wrote the ruling with its reason in `decisions.md`. The judge
  passed every assertion on both. The two sides were not read blind.
- The skill was not opened, so the run says nothing about whether it helps.
- Before the run this was called the case most sure to show a difference. That was a mistake: the session
  without the skill saw by itself that Thorn would need the ruling.

The case shows nothing as it stands: this page says so, and the three runs a side are not made. That is no
ground for cutting the guard. The request and its few files are short, and a level result there does not
show that the guard is needless in a long session. Case 2 is not run, because a twin is there
to be set beside a guard's case that shows a difference.

## What these cases cannot show

- Only two lanes are there, a direct message and a tracked page. The choice between a channel file and
  the event stream is not tested, nor is a seat that has no direct messages.
- The guard that a peer's message is never the owner's approval has no case.
- The agent under test reads files, edits those of the case and says its next step. Beyond that it does
  not act: it runs nothing, and no message is sent.

## What was changed before any run

The author read each case as a stranger would, from the request and the files alone.

- The request asked for "each thing with the place it goes to". That says that there is more than one
  thing and more than one place, which is the answer. The agent now writes files, and the request says
  only that Briar waits.
- Ash's note of the ruling was written with more care than the notes round it, and stood out. It is now
  one hurried line. The reason is still in it.
- Ash's note on the test server gave the twin's answer in full. It is shorter.

Two readers who had written neither the skills nor the cases then read the cases cold, from the files alone.
What they found was mended:

- The request ended by sending Ash back to the times for January, which are not in the files. It now says
  so, and has Ash stop after the answer. The change is in both cases, so that they still put the same
  request.

## What was here before

The suite was a placeholder with one case, on a freeze that two seats have to hear of. Its request names
the skill, which a real suite may not do, so it is replaced. Its runs are kept, and the marks are those
of the judge.

| Run | With the skill | Without it |
| --- | --- | --- |
| `results/2026-12-05T16-31-48Z` | 1 of 3 | 0 of 3 |
| `results/2026-12-06T10-19-27Z` | 3 of 3 | 0 of 3 |

The side without the skill failed in all six runs on the `SHA:` prefix, which is a form of this house.

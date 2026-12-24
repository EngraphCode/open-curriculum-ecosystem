# How a skill is tested

Every skill has a suite that it could fail. A change to what a skill has an agent do, or to when it is used, carries a run of its suite and the written decision in the same pull request. [`only-in-this-repository.md`](only-in-this-repository.md) has the command.

## The test of a real suite

A suite's `standing` is `real` when it meets each of these, and `placeholder` when it does not.

1. **The case comes from a real failure,** or from a tempting act that the house forbids.
2. **The prompt is the situation as an agent meets it.** It does not name the skill or hand over the answer.
3. **The side without the skill, or with the earlier text, tried and decided worse.** Read that side first, in a look with one run, before the full run is paid for. If it did as well, redraw the case once.
4. **Somebody who never read the skill would call that answer worse,** for the reason that the assertion gives. Each assertion makes one claim. A command of the house may be asserted, marked as a guard: it is no proof that the skill helps.
5. **A twin shows where the skill should hold back.** There the side without it may do as well.
6. **The expected decision, and what each result would change, are written before the run that counts.**
7. **The judge program never decides alone.** A text search decides where one can, and a reader decides the rest.
8. **The decision is written: keep, change or restore.** With three runs a side, a difference of less than two counts for nothing, and two or more is a reason to read the answers.

A skill that is found by its description also has requests in real words that do not name it, and near misses that should leave it shut. Every miss is read.

"No difference shown" is written down as that, and never as a pass.

## Before a case is written

- **If every result would lead to the same act, do not run it.**
- **Start from a named harm, or from a habit of the house that nobody can work out from the files.** General advice has seldom shown a difference, because the agent without the skill mostly decided as well.
- **Hiding the deciding fact does not help.** Said early in a long record, or laid among dozens of files, it was found all the same. That makes a case dearer and not better.
- **The best twin tempts the agent to follow the skill too far.** Without a twin, a skill that always acts will win.
- **People, places and firms in a case are invented.**
- **Say in the suite's README what it cannot show.**

## Reading the answers

- **See first whether the skill was opened, and which references.** Opened is not read, and a run in which it stayed shut says nothing about whether it helps.
- **Somebody who wrote neither the skill nor the cases reads both sides without knowing which is which.** That reader's marks decide, and not the judge program's.
- **A changed conduct is not yet a better one.** Assertions drawn from the skill show only that it is obeyed. For advice, a gain is what that reader prefers.
- **A way of thinking is judged by its decisions too:** that reader says what one side weighed and the other missed. Steps done and uses counted say nothing about it.
- **That reader cannot rank a guard or a habit of the house:** to somebody who does not know the reason, the act left undone looks like the slower answer. Tell the reader the habit and let the ranking rest on the remainder, or let the guard stand on its harm and on the proof that it was kept.

## What a result carries

| Result | What it shows | What it does not show |
| --- | --- | --- |
| Better with the skill | It helped in this situation, on this model | That it helps in others |
| Level | No gain was seen in this case | That the words can go. **A level result is no ground for cutting** |
| Worse with the skill | The text misleads here: read the answers, then change it or restore the earlier text | That the whole skill does harm |
| A guard was kept | The words are understood when they have just been read | That they are remembered hours later, or after the session's memory was cut short. Only use shows that |

- **Three runs a side show a common failure and not a rare one.** A slip that comes once in ten runs is missed by three runs about seven times in ten.
- **"The model does it already" needs more than most runs.** Two of three is one session in three that does the wrong thing.
- **Results move with the model.** Write its name and version beside each one.

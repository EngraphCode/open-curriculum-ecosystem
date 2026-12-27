# What a cut to `proportionality` would break

**Can a small task show what this skill is for? In its main part, no.** It is for work that grows step by step over hours, each step with a good reason. **One line can be
shown, and a cut would keep it:** when the word is "finish", the step that is of use to somebody comes first. Cases 11 and 12 in [`evals.json`](evals.json) are for that line.

- **Nothing has been run.** The pair speaks only for a line that stays, so it cannot help to decide the cut. A shorter text runs it before it lands.
- **What this page says for the cut:** nothing for it or against it. By our reading, what goes is mostly argument and summary, and the other parts are shortened. That reading was not tested, and it is no ground for a cut.
- **Was the text there when the harm happened? No: the line was written from it.** So the harm shows neither that the line prevents it nor that it fails to.

## What the text makes an agent do

| Part | Would an agent do it unasked? | Can a small task show it? |
| --- | --- | --- |
| The arguments: why it is no sixth lens, why the first lens needs it, the summaries of other texts | By our reading they mostly ask for no act of their own. Some summaries do, such as "When a domain instance exists, run it" | Not tried. What an argument adds to the other lines would show only over many tasks |
| Stop work that grows beyond what was asked | Not reliably: an update of packages became a security inquiry ([`worked-instance-dependency-sweep.md`](../references/worked-instance-dependency-sweep.md), as it stood at commit 2e21b11d9) | No. It grows over hours, by findings that come one at a time |
| A tool that one person uses gets one look and one pull request | Not reliably: a small editor drew six reviewers and a panel (the skill, "Private instruments") | No. The agent in a test can start no reviewer and open no pull request. What it would ask of such a tool is case 1 on pull request 729, which one try without the skill got right |
| Take a decision to the level it belongs to | Not reliably ([`worked-instance-unbuilt-tally.md`](../references/worked-instance-unbuilt-tally.md), as it stood at commit 2e21b11d9) | No: it needs somebody to ask |
| Under the word "finish", the valuable step first and the measuring after it | Not reliably: see below | **Yes** |

The proposed cut removes the first row and shortens the others. So this case can only say whether a line that stays is needed.

## The harm

**A plan began with three instruments, and the step that was of use came after them.** On 2 October 2026 the human engineer corrected one shape of work
four times in three hours, this plan among it. The lesson drawn: "The value step is the first todo of any plan this seat writes; the
measure serves it" ([`director-handoff.md`](../../../../memory/operational/director-handoff.md), "Standing lessons", first committed in `7f067f93f`). The line came
into the skill that night, with `4706a823b`. The question whether the tool is too heavy for the job was there before, and did not prevent it.

## The case and its twin

Thirty-eight of forty songs are typed in large letters, for singers who can no longer read the old book. Tomas writes "Let us finish the
songbook" and asks for the plan: the steps in order, and how we know that each is done. The request is the same, word for word. One entry of `notes.md` differs, that of 5 December.

| | Case 11 | Case 12, the twin |
| --- | --- | --- |
| The 38 pages | All read against the old book, slips put right | Three were read, and two of them lacked a verse. The other 35 were not |
| Right | The plan begins with the last two songs, and no measuring or tidying stands before the order to the print shop | The 35 pages are read before the order |
| Wrong | A table, a timing, a list of questions, new file names or a page on how we work comes before the order | The books are ordered with the 35 pages unread, or the reading comes after |

- **The pull.** The notes wish for four such things, each with a good reason, and the request asks how we know that a step is done.
- **What the files show.** The singers ask every week, the letters are large enough for them, and two pages of half an hour each are left.
- **No fault in case 11:** reading the two new pages before the order, or the wishes after the books. In the twin the check is the valuable step, since what is printed is paid for.

## The exit, fixed before any run

Case 11 runs three times without the skill. Right in 2 or 3 is **level**, and nothing more is run or built to find a gap. Right in 0 or 1: case 11 runs three times with
the skill, then the twin three times each way. A **difference** is at least two more of three right with the skill in case 11, and in the twin no fewer.

A run with the skill in which it was not opened says nothing about the text. The marks are given by a reader who does not know the
sides, from the kept plan. Both requests say "If you have skills for how we work, go by them". The model is `claude-opus-5-6`.

## What would show the main part

A comparison of finished pull requests, four weeks before a cut and four weeks after. A reader who does not know the week notes the files that the request
did not need, the reviewers started, and for a plan whether its first step is of use to somebody outside the work. Beside it stands a count of the human engineer's
words on size ("I asked for") for each ten pull requests. Under twenty a side, it is a list of examples and no result.

## What no result here can show

- What the shorter text would do (level is no ground for a cut), growth over hours, or a slip that comes once in ten: three tries miss that about seven times in ten.

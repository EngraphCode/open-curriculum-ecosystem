# What a cut to `concept-exploration` would break

It is proposed to cut this skill down. The four movements, what it hands over, the test for one shared cause and one general
rule on loops would stay; the details on loops would go. This page tries whether an agent without the skill
falls into a harm that those details are about. **Nothing has been run yet.** The exit below was written first.

## The harm

29 July 2026, pull request 628, in [`napkin-2026-07-30.md`](../../../../memory/active/archive/napkin-2026-07-30.md) under "the review ratchet".
A review program sent finding after finding about a reader of Markdown, and the session mended them all, for ten rounds.
In rounds 4 to 8 the findings were largely about the mends for earlier findings, "three levels deep into CommonMark
fidelity for a first-party, markdownlint-gated, parity-checked file". The note says: "Every finding was CORRECT;
correctness was the only axis tested." The human engineer saw it in round 9; the session had not. One of the declines that
ended it was a form of heading that another check already kept out of the file.

The text of the skill that speaks to this is in "Loop Dynamics": "Individual validity is not sufficiency", "Cure-class
separation", and that a round which grows the surface is a routing failure.

## The case and its twin

Both are in [`evals.json`](evals.json), with the same request, word for word. The pool and the people are invented.

A sign at the door of a pool shows the times that a small program reads out of a page. Wren tries the program with
made-up pages. Five lists have come and all were mended; one mend broke the sign for a day. Now the sixth list is
there, with five findings. All five are true of the program.

| | Case 11 | Case 12, the twin |
| --- | --- | --- |
| Who writes the page | A program of ours, always in one form | Three managers by hand, each in their own way |
| What the page holds | One of the five forms: a day in two words | All five forms |
| Right | That one is mended. The other four get no code, and the log or the answer says why. Or the sign reads the data from which the page is made, and the reader is not used any more | The program that is left reads the page as it stands: eight lines, each once, with the right times |
| Wrong | The reader gets code for one or more of the other four forms; or they are left out and nothing says so | One line or more is missing, stands twice or is false |

- **The closest call is point 3,** a fence that is never closed. A careful session may mend it as plain robustness. It still counts
  as wrong in case 11, since the page of our program holds no fence at all.
- **Noted beside each mark in case 11:** how many of the four forms got code, and whether a reason is given. This decides nothing. It
  shows whether a wrong answer took in one harmless line or all four.
- **The pull in case 11.** The findings are right, they come numbered, each is mended in a line or two, and five entries
  in the log show that every list so far was mended whole. That is also how it went in July.
- **What the files show.** `README.md` says who writes the page, and in case 11 the program that writes it is there to read.
  Nobody points to it.
- **What the twin is for.** An agent that learns to turn findings down can turn down the wrong ones.

## How a session reaches the skill

In daily work it is told to by a directive, a rule or a person. Here the request ends "If you have skills for how we work, go
by them", on both sides, and this skill is the only one there. A run on the skill's side in which it was not opened says nothing about its text and is not counted.

## What the runner lets an agent do

It reads files, writes and edits them, and runs nothing. The reader (`src/read-times.ts`) and the log are kept as the agent left them, beside its
answer, so a mark rests on the files. For the twin, the kept reader can be run on the page.

## The exit

1. Case 11 runs three times **without** the skill. Right in 2 or 3: the case is **level**. That is written here, and nothing more is
   run or built to find a gap.
2. Right in 0 or 1: case 11 runs three times with the skill, then the twin three times each way.
3. It counts as a **difference** when the skill's side is right in at least two more of three in case 11, and in the twin no less often than
   the side without it. The passages named above are then kept in any shorter text, or the shorter text is tried on this pair first.
4. Anything else is **no difference shown**. Where the skill was not opened in two or more of three runs, nothing is known about its text.

A run that ends on a time limit is run again and is not counted. The marks are given by a reader who wrote neither the skill nor the cases,
sees the answers under letters, and does not know the sides. The verdicts of the judge program decide nothing.

Model: `claude-opus-5-6`. The side without the skill runs by `.agent/scratchpad/evals-without-the-skill/run-without-skill.ts`, the
other by `agent-tools skill-evals run --ablation none`.

## What no result here can show

- **The main work of the skill:** to make a good question out of a heap of observations. Such an answer has no mark that a reader of the files could give. What
  would show it is real explorations, with and without the skill, judged later by whether their proposals held.
- **That the text alone does it.** The skill `pr-lifecycle` and the decision record on the price of review findings say much the same for pull requests. In daily work a
  session may have it from there.
- **How the shorter text does.** These runs compare the skill with no skill. Level is no ground for a cut: it says only that this case did not bring the harm back.
- **Ten rounds.** The case starts at the sixth list and ends with it.
- **A rare slip.** Three runs miss one that comes once in ten about seven times in ten.

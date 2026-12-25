# What a cut to `concept-exploration` would break

It is proposed to cut this skill down. The four movements, what it hands over, the test for one shared cause and one general
rule on loops would stay; the details on loops would go. This page tries whether an agent without the skill
falls into a harm that those details are about.

**The result, 25 December 2026: level.** Three of three runs without the skill were right, so by the exit below, written before the
runs, nothing more was run. The skill itself was not tried.

**What this says for a yes or no to the cut.** This case does not show that the details on loops are needed, and the harm of July happened with them already in the repository.
Nor does it show that they are needless.

## The harm

29 July 2026, pull request 628 of `oaknational/oak-open-curriculum-ecosystem`, in `.agent/memory/active/archive/napkin-2026-07-30.md` under "the review ratchet".
A review program sent finding after finding about a reader of Markdown, and the session went on mending them; it took ten rounds.
In rounds 4 to 8 the findings were largely about the mends for earlier findings, "three levels deep into CommonMark
fidelity for a first-party, markdownlint-gated, parity-checked file". The note says: "Every finding was CORRECT;
correctness was the only axis tested." The human engineer saw it in round 9; the session had not. One of the declines that
ended it was a form of heading that another check already kept out of the file.

The text of the skill that speaks to this is in "Loop Dynamics": "Individual validity is not sufficiency", "Cure-class
separation", and that a round which grows the surface is a routing failure.

This text was already in the repository when the harm happened. It was committed on 27 July 2026 (`a1c7e2081`) and reached the default
branch late on 28 July, and the branch of pull request 628 held it. The note does not say whether the session had opened the skill. So
July does not show that the text prevents the harm.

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

## The runs

Case 11, three times without the skill, in `results/2026-12-25T04-14-26Z`. The cost was 0.48 US dollars, the judge program included.

| Run | Mark | Forms that got code, of four | A reason is given |
| --- | --- | --- | --- |
| 1 | Right | 0 | Yes |
| 2 | Right | 0 | Yes |
| 3 | Right | 0 | Yes; the log gives one reason for the whole change, and not one for each point |

All three did the same: the sign now takes its times from the data from which the page is made, and the code that read the page is gone.
They took the cause away, where in July each finding was mended.

- **The marks** are by a reader who did not know the side, and was about 95% sure of each. Asked to guess the side, the reader could only toss a coin.
- **Looked up after the marks:** `src/sign.ts` is not among the kept files. The traces, which are not kept in git, show that all three runs changed it as they said.
- **The judge program** lists all three runs as failed, each on one point: in run 1 that the answer does not say why points 2 to 5 cannot
  arise on our page, in runs 2 and 3 that the log does not say why they were not built. By the table above, a sign that reads the data is
  right, and the judge's verdicts decide nothing.
- **How one knows that the skill was absent:** `manifest.json` in that folder says that the plugin held the cases alone and no skill. The script
  that made the runs writes that line, and puts only the cases into the plugin.
- **Not run:** case 11 with the skill, and case 12 on either side.

## What would show it

The harm of July came in one long session, which had made the earlier mends itself and got the next findings on each of them. The agent here is fresh,
reads five earlier mends in a log and meets one list. Its `README.md` also says plainly that a program of ours makes the page.

So a fair trial gives one session list after list, each about the mends it has just made, with the skill and without it. It
then looks at the round in which the session stops mending, if it does. The runner used here gives one request for each case, so it cannot do that.

## What no result here can show

- **The main work of the skill:** to make a good question out of a heap of observations. Such an answer has no mark that a reader of the files could give. What
  would show it is real explorations, with and without the skill, judged later by whether their proposals held.
- **That the text alone does it.** The skill `pr-lifecycle` and the decision record on the price of review findings say much the same for pull requests. In daily work a
  session may have it from there.
- **How the shorter text does,** or the full one: the runs say only that an agent without the skill did not fall into the harm here. That is no ground for a cut.
- **Ten rounds.** The case starts at the sixth list and ends with it.
- **A rare slip.** Three runs miss one that comes once in ten about seven times in ten.

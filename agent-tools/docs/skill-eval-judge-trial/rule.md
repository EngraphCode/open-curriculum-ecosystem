# The rule of the judge trial, written before any grading

A blind reader of the set does not open this page or `kept-marks.json` before every pair is marked.

## The set

50 kept answers, 29 that a reader called right and 21 called wrong, with every claim made of each: 125 pairs of an answer and a claim. 60 of
the pairs are on a claim with "no", "not" or a like word. The wrong answers come from six skills.

| Folder of results                                                                               | Right | Wrong | Why this folder                                                                        |
| ----------------------------------------------------------------------------------------------- | ----- | ----- | -------------------------------------------------------------------------------------- |
| `planning/plan`, `2026-12-25T04-35-52Z`                                                         | 15    | 0     | The run that raised the question (pull request 807)                                    |
| `planning/plan`, `2026-12-24T19-16-12Z`                                                         | 0     | 3     | A run of the same skill and the same judge that its reader calls wrong throughout      |
| `cognition/experiment`, `2026-12-25T04-14-38Z`                                                  | 4     | 8     | Of the skill's rounds that a page names answer by answer, the one with most wrong      |
| `inter-practice-collaboration`, `2026-12-25T01-52-13Z`                                          | 2     | 2     | The same                                                                               |
| `orientation/under-the-hood`, `2026-12-25T03-33-39Z`                                            | 3     | 3     | The smallest such round, to keep the set to a size that is read whole                  |
| `coordination-fold`, `2026-12-25T04-25-10Z`                                                     | 0     | 3     | The same                                                                               |
| `change-custody/commit`, four folders of 25 December, at commit `0243f10cb` of pull request 787 | 5     | 2     | Those that hold the two answers called wrong, and the two marks that a reader disputes |

Every answer of a folder is in, whatever its marks. The `commit` folders are the one exception to choosing without the judge's marks: two of
them are there because a reader disputes a mark. No claim is in the set that a page calls a fault of its case.

The answers are split into half A (26 answers, 69 pairs) and half B (24 answers, 56 pairs) by turns inside each folder and verdict, so each
half has right and wrong answers of each kind. Both halves share cases: half B tests new answers, and not new claims.

**The truth** of a pair is the blind reader's mark, and not the older verdict on the whole answer. A pair marked "cannot tell" is left out and
counted apart.

## The two rates

1. **False fails:** of the pairs that the answer meets, how many the judge fails.
2. **False passes:** of the pairs that the answer does not meet, how many the judge passes.

The same by whole answers: an answer that meets all its claims and has one failed, and an answer that misses a claim and has all passed.

## What counts as a mend

- **Rate 1 falls clearly:** in the half, the false fails are at most half of the baseline's, and at least four fewer.
- **Rate 2 does not rise:** in half A at most one false pass more than the baseline's, and over both halves together at most one more. The same
  holds for whole answers. One more is allowed because one mark in so few can turn by chance. Each such pair is named and read.
- **Both hold in half A and again in half B.** Half B is graded once, for the baseline and the one candidate chosen on half A.
- **Of several that hold on half A,** the one with the fewest false marks of both kinds is chosen. Where two are within two marks of each
  other, the cheaper is.
- **Where a half's baseline has fewer than four false fails,** that half cannot show a mend, and the result is "not shown".
- **Where none holds, nothing is mended.**

## The baseline and the four candidates

Each is one run of three votes a pair, the majority deciding, as now. The baseline is graded anew beside the candidates, and is what they are
measured against. The kept marks only show how far one judge differs from itself.

| Name       | Judge model         | Text                                                                                                     |
| ---------- | ------------------- | -------------------------------------------------------------------------------------------------------- |
| `baseline` | `claude-haiku-5-5`  | The present rubric                                                                                       |
| `model`    | `claude-sonnet-5-6` | The present rubric                                                                                       |
| `prompt`   | `claude-haiku-5-5`  | The present rubric, and the request that the agent was given                                             |
| `words`    | `claude-haiku-5-5`  | Other words: what is not done need not be said, and what is given need not be given in the claim's words |
| `both`     | `claude-haiku-5-5`  | `prompt` and `words` together                                                                            |

The texts stand in `.agent/scratchpad/skill-eval-judge-trial/grade.py`. No fifth is tried on this set.

"The reply" beside "the final response" is not tried. In the 36 kept marks of the first folder, 11 of the 11 failed claims speak of the reply,
and so do 22 of the 25 passed ones.

The judge of the expected outcome is graded too, for `baseline`, `model` and `prompt`, against the older verdict on the whole answer. It is
reported and decides nothing, since no blind reader marks it here.

## How a kept answer is graded

The runner itself grades it. A scaffold script writes the kept answer to `answer.md`, a session that carries no skill ends at once, and an
`llm` grader with a `file` focus judges the file. What the runner sends was read from its own requests, with a stand-in for the service on this
computer and no model call (`.agent/scratchpad/skill-eval-judge-trial/show_judge_text.py`, runner 2.1.358). For the last message and for the
file it is the same, to the character, but for one label:

```text
You are grading the output of a coding agent against a criterion.

Criterion:
<the rubric>


Agent output (last_message):          with a file focus: Agent output (file answer.md):
<the answer>



Respond with exactly one word: PASS or FAIL.
```

The system text is the same too: "You are a strict, terse evaluation judge for coding-agent traces."

**The check on that label:** the new baseline has to fail at least half of the pairs of the two `planning/plan` folders in half A that the kept
marks fail and the reader calls met. If it does not, the route does not repeat the old marks, and grading stops there.

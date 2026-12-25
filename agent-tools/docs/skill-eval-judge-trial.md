# The judge of the skill evals: what was measured, and what it is now

`skill-evals run` has each claim of a case marked by a judge, a model that reads the answer and says PASS or FAIL. It
failed right answers: in one round of 15 answers that a reader called right, it failed 10. This page says how two judges
were measured on kept answers, which one is used now, and what its marks are worth.

**The judge is now `claude-sonnet-5-6`, and the rubrics are unchanged.** Before, the runner was given no name and chose
by itself. In the kept rounds its price fits `claude-haiku-5-5` and no other model tried here.

## What was measured

- **The set** is 50 kept answers with every claim made of each: 125 pairs, from six skills. A reader had called 29 of the
  answers right and 21 wrong. [The rule](skill-eval-judge-trial/rule.md) says how the folders were chosen.
- **The truth** is one blind reader's mark on each pair, made without sight of any judge's mark: 88 claims met, 34 not
  met, and 3 left out because the reader could not tell.
- **Two halves by answers:** half A to choose a mend, half B to test the one chosen. The rule was committed before any
  answer was graded. It asks, in each half, that false fails drop to half or less, and by four or more, and that false
  passes rise by one at the most.

A false fail is a claim that the answer meets and the judge fails. A false pass is the other way round.

| Judge, with the present rubric      | False fails, claims | False fails, answers | False passes, claims | False passes, answers |
| ----------------------------------- | ------------------- | -------------------- | -------------------- | --------------------- |
| Half A, before (`claude-haiku-5-5`) | 14 of 49            | 9 of 15              | 2 of 19              | 1 of 11               |
| Half A, now (`claude-sonnet-5-6`)   | 1 of 49             | 1 of 15              | 0 of 19              | 0 of 11               |
| Half B, before                      | 9 of 39             | 6 of 14              | 1 of 15              | 0 of 10               |
| Half B, now                         | 1 of 39             | 1 of 14              | 0 of 15              | 0 of 10               |
| Both halves, before                 | 23 of 88            | 15 of 29             | 3 of 34              | 1 of 21               |
| Both halves, now                    | 2 of 88             | 2 of 29              | 0 of 34              | 0 of 21               |

An answer counts as a false fail when it meets all its claims and one is failed, and as a false pass when it misses a
claim and all are passed. The change meets the rule in both halves.

Most of the gain is in one skill. On the 18 answers of `planning/plan`, some of them chosen because the earlier judge
had failed them, false fails went from 19 of 45 to 0 of 45. On the other five skills they went from 4 of 43 to 2 of 43,
too few for the rule to show a mend there, and false passes from 3 of 31 to 0 of 31.

Answers A08 and B09 were first shown to the reader under the claims of a twin case, and were marked again under their
own. Answer A26 was graded by the present judge in a later run than the rest of half A.

## What was ruled out

These were tried on half A with the earlier judge, and none did as well as the other model:

| Change                                                                      | False fails, claims | False passes, claims |
| --------------------------------------------------------------------------- | ------------------- | -------------------- |
| The judge is shown the request that the agent was given                     | 9 of 49             | 3 of 19              |
| Other words: what is not done, or is given in other words, need not be said | 7 of 49             | 1 of 19              |
| Both                                                                        | 7 of 49             | 3 of 19              |

The request alone does not meet the rule. The other words do, alone and together with the request, with more false fails
than the model has.

"The reply" in a claim, beside "the final response" in the rubric, is not the cause: in the round that raised the
question all 11 failed claims speak of the reply, and so do 22 of the 25 that passed.

## What the marks are worth

- **A person still reads what decides something.** The numbers come from six skills and one reader, and half B holds new
  answers to the same cases as half A, not new cases.
- **The judge still errs.** Its two false fails (A22, claim 4, and B01, claim 1) were failed in their own rounds too,
  and all three votes agreed each time. In none of its 125 marks here did its votes differ, so a second run of it is no
  second opinion.
- **Marks of another judge do not compare with new ones.** A kept mark names its judge in the manifest of its run, under
  `runner.judge_model`; "the runner default" there means that no judge was named. A round that names `claude-sonnet-5-6`
  had the present judge.
- **The expected outcome** has a judge of its own, which the blind reader did not mark. On half A, against the older
  readings, the new judge made no error in 25 answers, and the earlier one passed 1 of 11 wrong ones. On half B it was
  not graded.

## What it costs

In kept rounds a judgement cost 0.0009 dollars with the earlier judge, and 0.010 to 0.022 with the present one. At
3.4 judgements a run, as in the round of 15, that adds 3 to 7 cents to a run of about 36 cents. In this trial both judges
cost on average three to four times as much for a judgement as in kept rounds, and the cause was not found.

The whole trial cost 7.69 dollars. On half A the runs went over their agreed limit of 5 dollars by 0.33, because the
runner reads its ceiling only before it starts a case; `grade.py` now sends four answers at a time and adds up between.

## To measure the next judge

Another model takes this one's place in `JUDGE_MODEL` (`agent-tools/src/skill-evals/args.ts`) only by the same
measurement. Kept for that:

- `skill-eval-judge-trial/half-a.md` and `half-b.md`: the requests, claims and answers, as a blind reader gets them.
- `skill-eval-judge-trial/truth.json`: the reader's marks. `kept-marks.json`: where each answer comes from, and the marks
  of its own round. `marks/`: every vote of this trial.
- `.agent/scratchpad/skill-eval-judge-trial/`: the scripts, and how to grade another judge with them.

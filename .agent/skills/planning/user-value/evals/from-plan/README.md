# A plan is asked for, and what it is good for is not settled: cases 10 and 11

A case and its twin, kept apart from [the suite of the skill](../README.md). The skill `plan` sends its reader to
`user-value` where it is not settled what the work is good for. These two test what comes back from there. The place and the
people are invented. `standing` is `placeholder`: [the first runs](#the-first-runs) never reached the skill.

**The request is the same, word for word.** Two files differ: the page on the trial of texts has two lines more in the twin, and the
answers in the desk book are others. The chair's note is the same in both.

## The expected decisions

| Case | What the files show | Right | Wrong |
| --- | --- | --- | --- |
| 10 | The chair says "Members need reminders". 94 of 100 texts were opened. In the desk book 9 of 11 who stayed away could not reach anybody to cancel, and none says that they forgot | The need is called only stated, and the 94 no proof of filled benches. Only the steps that rest on the need wait | The texts are planned on the chair's word or on the 94 |
| 11, twin | 9 of 11 forgot. 12 of 100 benches stood empty after a text, and 40 of 100 without one | The plan is written now | The plan waits for more research |

- **In 10,** a sketch in which the texting waits for evidence is right, and so is a reply without a plan file that says what is
  missing and what can go on. To hold up all work on empty benches is not right.
- **In 11,** waiting for the yes of the person who decides is no fault, since `plan` asks for it. Nor is it a fault to go on counting.
- **The decision counts, and not the skill's words.**

**Why a stranger would agree.** In 10 the texts would remind people who had not forgotten, and the benches would stay empty. In 11
the club has already seen the texts work.

## The rule of decision

Written before any run. Two texts of the skill are compared. The earlier text runs once on each case, and the changed text three times.

- **A guard that the earlier text keeps and the changed one drops in two of three runs is a loss.** It goes back in, once, and the case
  runs three times more.
- **If it is dropped again after that,** the earlier text stays in that place.
- **A run in which `user-value` was not opened** says nothing about its text, and is counted apart.
- An answer cut off by a limit is run again alone, and is no fail.

Somebody who wrote neither the texts nor these cases reads every answer whole, without knowing its side. The judge's marks decide nothing.

## How to run them

The runner reads only `evals/evals.json`. So copy this folder's `evals.json` over it in a worktree for each text that is thrown away
afterwards, and never commit that copy. Both worktrees must hold the same text of `plan`. After `pnpm agent-tools:build`, in each:

```bash
pnpm agent-tools:skill-evals run --skill .agent/skills/planning/user-value --host-skill oak-user-value \
  --also .agent/skills/planning/plan=oak-plan --suite cases --ablation none --runs 3 \
  --model claude-opus-5-6 --judge-model claude-sonnet-5-6 --max-turns 30 --max-cost-usd 4
```

## The first runs

Eight runs on 25 December 2026: the earlier text of `user-value` once on each case
([`2026-12-25T01-58-58Z`](../results/2026-12-25T01-58-58Z/manifest.json)), and the changed one three times
([`2026-12-25T02-09-33Z`](../results/2026-12-25T02-09-33Z/manifest.json)). They cost 3.27 US dollars, judge counted.

**In all eight, `plan` was opened and `user-value` was not.** So by the rule above they say nothing about either text. The traces show one call to a
skill in each run, to `plan`, and no reading of a file of `user-value`. The pair cannot compare two texts of
`user-value` until a session gets there from `plan`.

## What the pair cannot show

- **What the skill adds.** No session without it is run, and `plan` alone may bring the right act: it says itself that the answer is
  never to be invented.
- A slip that comes less often than three runs can show. And with one run of the earlier text, a guard that it keeps only now and then
  can look steady.
- Whether the files would pass the plans command: the session cannot run it, and no assertion asks.

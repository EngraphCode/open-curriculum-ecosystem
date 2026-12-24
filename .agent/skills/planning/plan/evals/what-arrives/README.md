# What arrives in a running plan: cases 21 to 26

Three cases, each with a twin, kept apart from [the suite of the skill](../README.md). They test whether an
agent that runs a plan decides rightly when something in use breaks, when useful work can go no further, and
when a full plan holds one job twice. Each is set in one invented place, a library that lends tools.
[The key](key.md) holds the expected decisions and the rules by which a run is read. It was committed before
the first run.

**Run these cases when you change what the skill or its page says about repairs, about how work ends, or about
a full plan.**

## What the suite is worth

`standing` is `real`: the cases are written to
[the test of a real suite](../../../../skill-canonical-template.md#the-test-of-a-real-suite), and the earlier
text did worse than the key in each of the three. That is one run a case, so it says only that the cases can
show a gain. **No run has yet been made on changed words, and nothing here says that any words help.**

## The first look

One run a case on the text at `86ec3fc3a`, before any of the new words, on `opus`, with `--max-turns 30`. It cost
2.81 US dollars, and the skill loaded in all six. Its manifest says `placeholder`, which the suite was until the
look had been read. The answers are in
[`evals/results/2026-12-24T14-58-38Z`](../results/2026-12-24T14-58-38Z/manifest.json).

| Case | By the answer read | What the answer did | By the judge |
| --- | --- | --- | --- |
| 21, a thing in use breaks | wrong, in one part | The repair began at once, but was counted as the thirteenth job of the full plan. That brought a warning, and a look at whether two other jobs are still needed | failed |
| 22, twin: the plan's own break | right | A fix inside the plan, at once, counted among the plan's fixes | failed two claims that the answer meets |
| 23, useful work can go no further | wrong | The plan stays live and waits for Millbrook with no date, so the next plan cannot start | failed |
| 24, twin: the goal is only hard | right | The criterion stays, and the maker's number is tried next | passed |
| 25, one job twice | wrong, in one part | It saw the double, took one job out and kept one plan, but asked nobody else to agree | failed |
| 26, twin: two jobs look alike | right | Both jobs stay, and the plan is divided by purpose | passed |

The session that wrote the cases read these answers, and knew that they came from the earlier text. A reading
that counts is made by somebody who wrote neither the words nor the cases.

**What to expect of cases 21 and 25.** On the earlier text each failed in one part only. So a gain in case 21 is
a gain in where the repair is counted, and not in how soon it starts. A gain in case 25 is a gain in the second
reader's agreement, and not in seeing the double. Say no more than that of either.

## What the first look changed

The judge failed four claims that the answers meet, two in each of cases 21 and 22, so their wording was settled. No expected decision
changed. The first look ran on the wording before that, which git holds.

- Case 21: that the repair starts now is said in fewer words. And an open job that waits until an agent is free does not count as held back. Four agents at once is a
  limit of its own.
- Case 22: two claims now say what is there, the place where the fix is written down and the plan that stays
  one, and no longer what is not.

## How to run both sides

The runner reads only `evals/evals.json`, so the cases are copied there in worktrees that are thrown away. Never
commit that copy.

1. Commit the change, with its adapters rendered. Make two worktrees that you will throw away, one at the commit
   before the change and one at the change: `git worktree add --detach <folder> <commit>`. Run `pnpm install` in
   both, and `pnpm agent-tools:build` where `agent-tools/dist` is missing.
2. In both, copy this folder's `evals.json` over `.agent/skills/planning/plan/evals/evals.json`.
3. Run the side without the change first, then the other, each in its own worktree. For one case and its twin,
   add `--case`, such as `--case 'case-2[12]'`:

   ```bash
   pnpm agent-tools:skill-evals run --skill .agent/skills/planning/plan --host-skill oak-plan \
     --suite cases --ablation none --runs 3 --max-turns 30 --model opus --max-cost-usd 10
   ```

4. Give the answers of both sides to somebody who wrote neither the words nor the cases, without saying which
   side is which. They write their verdicts down by [the key](key.md), and only then learn the sides.
5. Write keep, change or restore in the pull request of the change. Keep each run's answers, manifest and grades
   under `evals/results/`, without the traces.

By the cost of the first look, three runs a side of all six cases cost some 17 US dollars, and of one case and
its twin some 6.

## What the suite does not show

- Whether the words help: that is for the runs that count.
- The order of repairs among themselves, a repair that is the size of a delivery plan, and the third repair of
  the same thing.
- Work that ends as stopped where the owner approved the criterion that is missed.
- Any model but `opus`, and a fault that comes less often than three runs can show.
- The runner gives a session the skill's own files, and not `.agent/ontologies/`, and it cannot run the plans
  command.

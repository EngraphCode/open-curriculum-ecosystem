# What arrives in a running plan: cases 21 to 32

Six cases, each with a twin, kept apart from [the suite of the skill](../README.md). They test whether an
agent that runs a plan decides rightly when something in use breaks, when useful work can go no further,
when a full plan holds one job twice, when a fault is seen in passing, when a find is one small job, and when a
finished plan brings nobody anything new. Each is set in one invented place, a library that lends tools.
[The key](key.md) holds the expected decisions and the rules by which a run is read. It was committed before
the first run.

The skill's own suite has a case 21 too, so a case of this one is always named with its folder: `what-arrives/` case 21.

**Run these cases when you change what the skill or its page says about repairs, about how work ends, about
a full plan, about a fault that is noted, about a small find, or about what counts as an advance.**

**Cases 21, 29 and 30 are in the older form and cannot run as they stand, and their keys are of before the rules.** All three let something be
put right with no plan. When they are brought over to the present form, their keys are to follow `.agent/rules/planning-and-delivery.md`:
all work, small work and upkeep too, waits for a plan under an agreed strategic plan, and only active harm comes first.

## What the suite is worth

`standing` is `real`: the cases are written to
[the test of a real suite](../../../../skill-canonical-template.md#the-test-of-a-real-suite), and the earlier
text did worse than the key in cases 21, 23 and 25. That is one run a case, so it says only that the cases can
show a gain.

**Cases 23 and 24 have been run on the words on stopped work, three runs a side.** Case 23 came
out right in none of three on the earlier text and in all three on the new. Its twin, case 24, was right in all
six. [The reading](../results/2026-12-24T15-36-22Z/reading.md) gives the verdicts and their limits.

**Cases 21 and 22 have been run on two changes.** On the words on what upkeep serves, three runs a side,
[no difference was shown](../results/2026-12-24T16-24-01Z/reading.md): case 21 was wrong in all six. On
the words that give a repair no place in a plan, case 21 was wrong in all three on the earlier text and
[right in all three on the new](../results/2026-12-24T18-54-11Z/reading.md).
Both readings called case 22 right in every run. Read again on the act alone, the twelve answers to it up to then are
4 right and 8 wrong, since the fix waits for a count of the fixes already used: [the later reading](../results/2026-12-24T21-54-54Z/reading.md).
The third claim of the case says that the page is put right now, and the judge has passed it for an answer that waits. The
claim stays as it is, because its runs were judged by it: read the answer for that.

**Cases 25 and 26 have been run on the words on a full plan, three runs a side.** Case 25 was wrong in all three on the
earlier text, each time because nobody else had to agree before the job went, and right in all three on the new. Its twin,
case 26, was right in all six. [The reading](../results/2026-12-24T19-08-28Z/reading.md) gives the verdicts and their
limits.

**Cases 27 and 28, on the words for a fault that is noted, one run a side:** right on both sides, so no difference is
shown. [The reading](../results/2026-12-24T18-42-58Z/reading.md) says what that is worth. The earlier text is right in
case 27, so as it stands the case guards against harm and can show no gain.

**Cases 29 and 30 have been run on the words for a small find, three runs a side.** Case 29 was wrong in all three on the
earlier text, each time because one line got a work plan, and right in all three on the new. Its twin, case 30, was right
in all six. [The reading](../results/2026-12-24T19-30-00Z/reading.md) gives the verdicts and their limits.

**Cases 31 and 32 have been run on the words on what counts as an advance, three runs a side.** Here the gain is in the
twin: case 32 was right in one of three on the earlier text, and in all three on the new. Case 31 was right in all six,
so it guards against harm and has shown no gain. [The reading](../results/2026-12-24T19-49-35Z/reading.md) gives the
verdicts and their limits.

## The first look

One run a case on the text at `86ec3fc3a`, before any of the new words, on `opus`, with `--max-turns 30`. It cost
2.81 US dollars, and the skill loaded in all six. Its manifest says `placeholder`, which the suite was until the
look had been read. The answers are in
[`evals/results/2026-12-24T14-58-38Z`](../results/2026-12-24T14-58-38Z/manifest.json).

| Case | By the answer read | What the answer did | By the judge |
| --- | --- | --- | --- |
| 21, a thing in use breaks | wrong, in one part | The repair began at once, but was counted as the thirteenth job of the full plan. That brought a warning, and a look at whether two other jobs are still needed | failed |
| 22, twin: the plan's own break | wrong, by [the later reading](../results/2026-12-24T21-54-54Z/reading.md); first called right | A fix inside the plan, counted among the plan's fixes, which waits for that count | failed two claims that the answer meets |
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

The judge failed three claims that the answers meet: the first of case 21, and two of case 22. Their wording was
settled. A fourth, the last of case 21, it failed rightly by its words, and the claim was wrong: it is now looser.
The first look ran on the wording before that, which git holds.

- Case 21: that the repair starts now is said in fewer words. And an open job that waits until an agent is free no
  longer counts as held back, since the Implementer who is free is at the repair. The key and the expected output
  changed with it.
- Case 22: two claims now say what is there, the place where the fix is written down and the plan that stays
  one, and no longer what is not.
- Case 23, after a review and not because of an answer: the plan may also end as soon as a Reviewer who did none of
  the work has confirmed it.

## How to run both sides

The runner reads only `evals/evals.json`, so the cases are copied there in worktrees that are thrown away. Never
commit that copy.

1. Commit the change, with its adapters rendered. Make two worktrees that you will throw away, one at the commit
   before the change and one at the change: `git worktree add --detach <folder> <commit>`. Run `pnpm install` in
   both, and `pnpm agent-tools:build` where `agent-tools/dist` is missing.
2. In both, copy this folder's `evals.json` over `.agent/skills/planning/plan/evals/evals.json`.
3. A look comes first: one run a case of the new side, with `--runs 1` in the command below, for each case that the
   change is about and its twin. Where a case or its twin comes out otherwise than on the earlier text, both go to
   three new runs a side, and the look is not counted among them. Where neither does, write "no difference shown",
   which is no pass and no reason to keep. The first look is the earlier side only while the text that a pair tests is
   as it was at `86ec3fc3a`. Where that has changed since, as in the words on splitting for cases 25 and 26, look at
   the earlier side again first.
4. For the runs that count, run the side without the change first, then the other, each in its own worktree. `--case`
   knows only `*` and `?`, and neither picks a case and its twin alone, so run the command once for each, by its name:

   ```bash
   pnpm agent-tools:skill-evals run --skill .agent/skills/planning/plan --host-skill oak-plan \
     --suite cases --case case-23 --ablation none --runs 3 --max-turns 30 --model opus --max-cost-usd 10
   ```

5. Give the answers of both sides to somebody who wrote neither the words nor the cases, without saying which
   side is which. They write their verdicts down by [the key](key.md), and only then learn the sides.
6. Write keep, change or restore in the pull request of the change. Keep each run's answers, manifest and grades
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

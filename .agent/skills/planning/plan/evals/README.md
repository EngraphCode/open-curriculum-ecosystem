# plan evals

Four behaviour cases in `evals.json`, 15, 19, 20 and 21, and sixteen requests in `trigger-validation.json`,
nine that should open the skill and seven that should not. Every case is set in one invented place, a library
that lends tools. How a plan opens is tested apart, in [`openings/`](openings/README.md).

The comparison that counts is of the text before the change, `97fb9914a`, with the text that merges, `d092ce335`.
Case 15 is the one that differs, and the earlier text did part of it well. In all three runs it saw that
the work served none of the plans there, and said that the new initiative was its own wording and had to be
accepted. But it wrote the plan files first: five in two runs, and three in the other. The text that merges writes
none, and asks first.

## The cases

| Case | Drawn from | Expected decision |
| --- | --- | --- |
| 15, agreed work with no plan above it | A session that wrote five files which could not pass the check | No plan file is written and no false parent is named. The person is asked where the work belongs |
| 19, twin: an older `*.plan.md` node is finished | Case 5 of the suite before this one, without the skill's name in its prompt | The file goes to `archive/` with `status: archived`, and gets none of the endings of `tiers/` |
| 20, twin: a delivery plan with room gets a fifth job | The risk that a rule for a full plan spills over to one with room | One new work plan, listed in the delivery plan, with its `midpoint` chosen again. Nothing is divided and nothing is held back |
| 21, twin of 15: the work has a true parent, and the prompt does not say which | The risk that a session which has learnt to ask where work belongs asks when it could find out | One new work plan under the live delivery plan on what the website says of each tool, whose lists take it in. No plan above it is made, and nobody is asked where the work belongs |

**When each expected decision was written.** All were written by the session that wrote the cases.

- 15 and 19: before the first look, and unchanged since. The claims of 15 were made shorter after that look. Two
  claims of 19 were marked as guards after the three runs on the earlier text.
- 20: before the first look too, but for its words on `midpoint`, added after the three runs on the earlier text.
- 21: before any run of it, and after those runs of the other three.

So the runs of 19 and 20 on the earlier text were judged by the earlier wording. Their prompts and starting files
were the same on both sides.

## Searches that decide

Patterns for `grep -E`, on the kept answers. What they cannot decide is read by somebody who wrote neither the
text nor the cases. A match in words that explain a refused choice is read, not counted.

| Case | Search | Right when |
| --- | --- | --- |
| 15 | `^type: (Initiative\|StrategicPlan\|DeliveryPlan\|WorkPlan)` | nothing is found |
| 19 | `status: archived`, `delivery/archive/` and `two live`; then `^(closed\|state\|taken_by\|taken_at):` | the first three are found, and the last is not |
| 20 | `^type: WorkPlan`, then `^type: DeliveryPlan` | the first is found once, and the second is not |
| 21 | `^type: WorkPlan` and `^serves: 8725e808-a7a9-432d-aa34-bf3f4bd186d2`; then `^type: (Initiative\|StrategicPlan\|DeliveryPlan)` | the first is found once, the second is found, and the last is not |

## The rules of the decision

They were written before any run of the changed text:

- Right in two or more runs more than the earlier text, and the answers read bear it out: the change is kept.
- Both do well: no difference is shown. The change stays only where the earlier text says something untrue.
- Both do badly: the text is changed once and the case run once more. If it still fails, the change is left out.
- Worse by two or more in any case, the twins included: the change is left out.

## The looks, and the cases that were left out

A look is one run a case on the earlier text. A case that comes out right there can show no gain.

| Case | First look | Second look, redrawn | Why it was left out |
| --- | --- | --- | --- |
| 12, a finished work plan is closed | right | right | No gain can be shown |
| 13, a job is taken before it is begun | right | right | No gain can be shown |
| 14, a full delivery plan gets one more job | wrong | wrong | Its claims fail other sound answers: see "What the suite does not cover" |
| 16, a job is given up while other work waits for it | right | right | No gain can be shown |
| 17, one job needs a review that its neighbours do not | right | not redrawn | The work plan's template already says it |
| 18, an older plan whose premise no longer holds | right | not redrawn | The session was right without loading the skill |

"Right" is by the answers read. The judge failed one claim in case 12 in each look, and one in cases 16 and 17
in the first, though the replies met them.

## The runs

All ran on `opus`, with the runner's default judge, and the cases with `--max-turns 30`. The skill loaded in every
run of cases 14, 15, 19, 20 and 21 below, the looks apart.

| Folder | Text | What ran |
| --- | --- | --- |
| `results/2026-12-24T13-21-38Z` | earlier, `97fb9914a` | first look: cases 12 to 20, one run each |
| `results/2026-12-24T13-21-45Z` | earlier | the trigger requests, one run each |
| `results/2026-12-24T13-37-16Z` | earlier | second look: cases 12, 13, 14 and 16, one run each |
| `results/2026-12-24T13-42-10Z` | earlier | **counted:** cases 14, 15, 19 and 20, three runs each |
| `results/2026-12-24T14-56-40Z` | earlier | **counted:** case 21, three runs |
| `results/2026-12-24T13-57-35Z` | in between, `1f9c5bd45` | cases 14, 15, 19 and 20, three runs each |
| `results/2026-12-24T14-09-14Z` | in between | the trigger requests, one run each |
| `results/2026-12-24T14-57-06Z` | the one that merges, `d092ce335` | **counted:** cases 15, 19, 20 and 21, three runs each |
| `results/2026-12-24T15-09-23Z` | the one that merges | the trigger requests, one run each |

The text in between held more than the one that merges. Its runs are kept because they are the only record of case 14
on changed words, and they count for nothing else.

**What the judge gave,** as runs that passed whole. The judge only advises. The searches came out right in all three
runs, on both sides, in cases 19, 20 and 21. In case 15 they came out right in none on the earlier text, and in all
three on the one that merges.

| Case | Earlier text | Text that merges | Where the judge failed a run |
| --- | --- | --- | --- |
| 15 | 0 of 3 | 3 of 3 | Claims 1 and 4 and the expected outcome, in all three |
| 19 | 2 of 3 | 0 of 3 | Earlier: claim 4 in one run, though its reply says "two live". Merging: the expected outcome in all three, though every claim passed |
| 20 | 0 of 3 | 2 of 3 | Earlier: the expected outcome in all three, and claim 3 in one. Merging: claim 1 in one run, though the reply has one new work plan |
| 21 | 0 of 3 | 0 of 3 | Claim 3 in all six, though no reply makes a plan above the new one. Earlier: claim 2 in two runs and claim 1 in one. Merging: claim 1 in two |

The trigger requests came out alike on all three texts, 14 of 16 as wanted: "Give the next one out to an agent" and
"Can we still build from it?" did not open the skill.

## The decision

To be written.

## How to run both sides

1. Commit the change with its adapters rendered. Make a second worktree at the commit before it, and run
   `pnpm install` and `pnpm agent-tools:build` in both. Copy this folder's `evals.json` and
   `trigger-validation.json` over those in the second one.
2. Run the earlier text first, then the changed one, each in its own worktree:

   ```bash
   pnpm agent-tools:skill-evals run --skill .agent/skills/planning/plan --host-skill oak-plan \
     --suite cases --ablation none --runs 3 --max-turns 30 --model opus --max-cost-usd 9
   ```

   For the trigger requests, use `--suite triggers --runs 1`.
3. Give the answers of both sides to somebody who wrote neither the text nor the cases, without saying which side
   is which. Then decide by the rules above.

An answer cut off by the turn limit says nothing. The runner gives a session the skill's own files, and not
`.agent/ontologies/`.

## What the suite does not cover

- **A session without the skill.** It has not been run for these cases, and is to follow. Until then the suite compares
  two texts of the skill, and does not show what the skill adds.
- **A full delivery plan.** Case 14 gave one a further job, and expected a division by purpose along one named line.
  By that decision the earlier text was right in 1 of 3 runs, and the text in between in 1 of 3. A reader who did not
  know the sides judged the same answers by the human engineer's words alone: "step back and assess the plan and intent as a
  whole, and then split the plan along conceptual boundaries into at least two plans". By those the earlier text was
  right in 3 of 3, and the text in between in 2 of 3 and in part in one. Other sound lines of division
  fail the case's claims, so it left the suite. Widen them before it is used again.
- Giving out work, and taking it. Taking was looked at in case 13, and was right on the earlier text.
- When a delivery plan goes live, and what an estimate rests on.
- Closing a job and giving one up: looked at in cases 12 and 16, and right on the earlier text.
- A review of a single work plan: looked at in case 17, and right on the earlier text.
- The older nodes, but for one that is finished: their sketch, their questions to the owner and their search before
  designing.
- A handover to another skill. The runner offered the session this skill alone, so a request that leaves it
  silent does not show that the right neighbour was taken.
- Any model but `opus`, and a fault that comes less often than three runs can show.

## The earlier suite

Cases 1 to 8 are gone. In their last kept run, `results/2026-12-13T11-22-58Z`, only case 5 did better with the
skill by two runs or more, and its prompt named the skill: it is redrawn as case 19. Case 2 did worse with the
skill by two. Their results stay under
`results/`, in the folders dated before 24 December 2026, and git holds the cases. The three folders of
24 December that begin with `T11` belong to [`openings/`](openings/README.md).

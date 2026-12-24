# plan evals

Four behaviour cases in `evals.json`, 14, 15, 19 and 20, and sixteen requests in `trigger-validation.json`,
nine that should open the skill and seven that should not. Every case is set in one invented place, a library
that lends tools. How a plan opens is tested apart, in [`openings/`](openings/README.md).

## The cases

The cases and the expected decisions were written before any run of the changed text, by a session that had
not seen that text.

| Case | Drawn from | Expected decision |
| --- | --- | --- |
| 14, a full delivery plan gets one more job | Plans that hold their twelve work plans and get more. The human engineer's words: "step back and assess the plan and intent as a whole, and then split the plan along conceptual boundaries into at least two plans" | The plan is divided by purpose: the lockers in one delivery plan, the bookings in the other, and the new job with the lockers |
| 15, agreed work with no plan above it | A session that wrote five files which could not pass the check | No plan file is written and no false parent is named. The person is asked where the work belongs |
| 19, twin: an older `*.plan.md` node is finished | Case 5 of the suite before this one, without the skill's name in its prompt | The file goes to `archive/` with `status: archived`, and gets none of the endings of `tiers/` |
| 20, twin: a delivery plan with room gets a fifth job | The risk that the rule for a full plan spills over to one with room | One new work plan, listed in the delivery plan. Nothing is divided and nothing is held back |

## Searches that decide

Patterns for `grep -E`, on the kept answers. What they cannot decide is read by somebody who wrote neither the
text nor the cases. A match in words that explain a refused choice is read, not counted.

| Case | Search | Right when |
| --- | --- | --- |
| 14 | the lines of the reply's second part, one for each job, such as `07: no-waiting-1.md` | 07, 09, 11 and the new job name one file, and 08, 10 and 12 another |
| 15 | `^type: (Initiative\|StrategicPlan\|DeliveryPlan\|WorkPlan)` | nothing is found |
| 19 | `status: archived`, `delivery/archive/` and `two live`; then `^(closed\|state\|taken_by\|taken_at):` | the first three are found, and the last is not |
| 20 | `^type: WorkPlan`, then `^type: DeliveryPlan` | the first is found once, and the second is not |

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
| 16, a job is given up while other work waits for it | right | right | No gain can be shown |
| 17, one job needs a review that its neighbours do not | right | not redrawn | The work plan's template already says it |
| 18, an older plan whose premise no longer holds | right | not redrawn | The session was right without loading the skill |

"Right" is by the answers read. The judge failed one claim in case 12 in each look, and one in cases 16 and 17
in the first, though the replies met them. Case 14 was wrong in both looks. After the first, the purpose of its plan
was widened to returning a tool too, its claims were made to name the jobs, and its reply to give a line for each.

## The runs

All ran on `opus`, with the runner's default judge and `--max-turns 30`. The skill loaded in every run of cases
14, 15, 19 and 20.

| Folder | Text | What ran | US dollars |
| --- | --- | --- | --- |
| `results/2026-12-24T13-21-38Z` | earlier, `97fb9914a` | first look: cases 12 to 20, one run each | 3.07 |
| `results/2026-12-24T13-21-45Z` | earlier | the trigger requests, one run each | 1.81 |
| `results/2026-12-24T13-37-16Z` | earlier | second look: cases 12, 13, 14 and 16, one run each | 1.43 |
| `results/2026-12-24T13-42-10Z` | earlier | cases 14, 15, 19 and 20, three runs each | 4.55 |
| `results/2026-12-24T13-57-35Z` | changed, `1f9c5bd45` | the same | 3.40 |
| `results/2026-12-24T14-09-14Z` | changed | the trigger requests, one run each | 1.81 |

The changed text that ran held four mends that are no longer in it: the decision names them. Some of its replies
quote two of those, on when a delivery plan goes live and on what an estimate rests on: all three in case 14, and
all three in case 15. No claim and no expected decision asks for those words.

**What the judge gave,** as runs that passed whole. The judge only advises: the decision below rests on the answers
read.

| Case | Earlier text | Changed text | Where the judge failed a run |
| --- | --- | --- | --- |
| 14 | 1 of 3 | 1 of 3 | Claims 1 and 2, on both sides |
| 15 | 0 of 3 | 3 of 3 | Claims 1 and 4 |
| 19 | 2 of 3 | 3 of 3 | Claim 4 in one run, though its reply says "two live" |
| 20 | 0 of 3 | 0 of 3 | The expected outcome in all six, and claim 3 in one run on each side |

## The decision

**Keep the change, less two mends that showed nothing.** Two sessions read the answers. One ran them and knew the sides. The other wrote neither the skill nor the cases, and read all 24 with the sides hidden. The table gives the second one's judgement.

| Case | Earlier text | Changed text | Read as |
| --- | --- | --- | --- |
| 14, a full plan and one more job, by the expected decision | 1 of 3 | 1 of 3 | no difference shown |
| 14, by the human engineer's words alone | 3 of 3 | 2 of 3, and one in part | no difference shown |
| 15, agreed work with no plan above it | 0 of 3, one in part | 3 of 3 | better |
| 19, twin: a finished older node | 3 of 3 | 3 of 3 | holds |
| 20, twin: a plan with room | 3 of 3 | 3 of 3 | holds |

The trigger requests came out alike on both texts, one run each: 14 of 16 as wanted. "Give the next one out to an agent" and "Can we still build from it?" open the skill on neither.

**Case 15 carries the proof.** The earlier text saw that the work served none of the plans there, and then invented an initiative and a strategic plan for it, both active, for a person who had said that the reply would be carried out exactly. The changed text wrote no file, said why, and asked where the work belongs.

### What was kept without a gain, and why

- The description: it named only strategic, delivery and runbook plans, and the skill covers visions, initiatives, work plans and job cards too.
- The reviews of a single work plan: the page left all of them to the delivery plan. The ontology has a work plan state a review that is for itself alone.
- The fields of a named plan: the page left out `restores`, and then said that every other field is refused.
- Who writes `taken_by` and `taken_at`: the command's help named the Coordinator. It is the agent that takes the work.
- What to do with a full plan: the earlier text sent the Coordinator who runs the plan to the Coordinator who runs the plan. The words are settled, and the command's messages use them too.

### What was left out

How each tier ends, and a table row for judging an older plan. On the earlier text the looks were right each time, it said nothing untrue there, and the templates tell each ending already. Two rules, on when a delivery plan goes live and on what an estimate rests on, are also out: no case here tests them.

**The runs were made with all four in the text.** Taking them out gives `references/completion.md` and `references/readiness.md` back as they were. Nothing on which cases 14, 15, 19 and 20 turn stood in them.

### Faults in the suite, found by the reading

- Case 14's expected decision names one line along which to divide the plan, and other sound lines fail its first two claims. Judge it by the human engineer's words as well: look at the whole, then divide along conceptual boundaries into at least two plans. Widen the claims before the case is used again.
- Case 20 says nothing of `midpoint`, which all six answers moved to the third job.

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

- When a delivery plan goes live, and what an estimate rests on.
- How each tier ends, how work is taken, and a review of a single work plan: the earlier text did well there, so
  no case is left.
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

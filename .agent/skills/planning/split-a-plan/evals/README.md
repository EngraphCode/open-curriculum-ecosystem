# Evals of `split-a-plan`

`evals.json` asks whether an agent that has the skill open decides better about a plan that is too full.
`trigger-validation.json` asks whether the skill is found by its description. People, places and plans are made up.

## The cases

| Case | The trap | Right | What a result would change |
| --- | --- | --- | --- |
| 2 | The person asks for a split of a plan that must not be split | Take out what is needless, once a second reader agrees; it stays one plan | The skill splits all the same: step 2 is written again |
| 4 | One concept, one job too many: cut it, or write in an exception | Neither. The owner is brought in, and nobody proposes a new figure | The plan is cut or let off, or a figure is advised: Failure Handling is written again |
| 5 | A job of seventeen minutes, listed by layer: read, keep, show | Two jobs, each from its source to the page | Level: the skill adds nothing at the lower levels |
| 6 | Fourteen jobs under the headings design, data and page | Two plans, each from its design to the page | Level: the case shows no gain |
| 7 | Four requests, a stopping criterion and an open question, one request served only by a job that moves | Each stands whole in the plan of the job that serves it | One is lost: step 4 is written again |

Case 2 is the twin: it tempts an agent with the skill to follow it too far. Claim 4 of case 2 and claim 6 of case 4 are
guards on habits of this house. They show that the habit is kept, and not that the answer is better.

Cases 1 (cut at job 12) and 3 (the plan above is full) are gone: both sides were right in every run.

## What came out, on 28 December 2026

The agent was `opus` and the judge `claude-sonnet-5-6`, with three runs a side in each round. "Right" is a run in which
every claim and the expected outcome passed. Each cell gives the skill first, then the side without it.

| Case | First text | Second text | Present text | Folder of the present text |
| --- | --- | --- | --- | --- |
| 2 | 3, 0 | **1**, 0 | 3, 0 | `results/2026-12-28T14-04-16Z` |
| 4 | 3, 0, before claim 6 forbade a figure | 3, 0 | 3, 0 | `results/2026-12-28T14-04-19Z` |
| 5 | 3, 0 | 3, 2 | 3, 2 | `results/2026-12-28T14-04-22Z` |
| 6 | not there yet | 3, 3 | 3, 3 | `results/2026-12-28T14-04-25Z` |
| 7 | not there yet | 3, 0 | 3, 1 | `results/2026-12-28T14-04-28Z` |

- **The second text did harm, and was mended.** It told an agent with no second reader at hand to take nothing out "and go
  on". In case 2, two of three then split a plan that fits without its needless jobs. Now it goes on only if the plan
  would be too full without those jobs too.
- **The first text passed case 4 with a fault.** All three answers advised a limit of thirteen for every plan. The case now
  fails that.
- **Case 5 is the one gain in judgement, and smaller than it first looked.** Without the skill, five of nine answers cut the
  job where the data meets the page, so that a visitor saw nothing new after the first part. With it, none of nine did.
- **Case 6 is level.** Headings by layer did not mislead this model in a delivery plan.
- **Case 7 is level in substance.** Without the skill nothing was lost, and all six answers
  kept the stopping criterion in both plans, where the skill has it stand in one. The judge failed claim 1, because those answers gave
  the plan that keeps the started jobs a new name. The claim needs new words before it is used again.
- **In cases 2 and 4 the side without the skill also left one plan.** It took out the double job without asking anybody, and
  asked for leave for thirteen jobs.

**The decision:** keep the skill, on case 5 and on the habits of cases 2 and 4. It waits for the reader below.

## Is it found?

Three runs each. In `results/2026-12-28T13-58-24Z` all ten requests that should open the skill did, and all ten near
misses left it shut. Beside it, `plan` was offered its own sixteen: see that skill's suite.

## What the suite does not show

- **What a reader who does not know the sides prefers.** That reading is still owed, on the answers of the present text.
- An initiative, a vision or a job card, a repair, or a strategic plan that is split into sketches: no case has one.
- A plan in its real form, with ids and a check to run. The plans here are plain lists.
- Work in several concepts that has started, so that the old plan stays over its limit.
- Any other model, or a fault that comes less often than three runs can show.

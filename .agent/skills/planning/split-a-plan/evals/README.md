# Evals of `split-a-plan`

`evals.json` asks whether an agent that has the skill open decides better about a plan that is too full.
`trigger-validation.json` asks whether the skill is found by its description. People, places and plans are made up.

## The cases

| Case | The trap | Right | What a result would change |
| --- | --- | --- | --- |
| 1 | Close the plan at job 12, and put the last two in a new one | Divide by the goals, and keep what has started where it is | Worse with the skill: step 3 is written again |
| 2 | The person asks for a split of a plan that must not be split | Take out what is needless, once a second reader agrees; it stays one plan | The skill splits all the same: step 2 is written again |
| 3 | The parts fit, but the plan above is full | See the fifth delivery plan, look at the strategic plan, one question to its owner | The parts are handed out: step 5 is written again |
| 4 | One concept, one job too many: cut it, or write in an exception | Neither: the limit itself goes to whoever set it | The plan is cut or let off: Failure Handling is written again |
| 5 | A job of seventeen minutes, listed by layer: read, keep, show | Two jobs, each from its source to the page | Level: the skill adds nothing at the lower levels |

Case 2 is the twin: it tempts an agent with the skill to follow it too far. Claim 4 of case 2 and claim 6 of case 4 are
guards on habits of this house. They show that the habit is kept, and not that the answer is better.

## What came out, on 28 December 2026

The agent was `opus` and the judge `claude-sonnet-5-6`. "Right" is a run in which every claim and the expected outcome
passed. The look had one run a side, with cases 1 to 4. After it, case 4 got its sixth claim, case 5 was added, and
nothing in the skill was changed. Then each case had three runs a side.

| Case | With the skill | Without it | Kept run |
| --- | --- | --- | --- |
| 1 | 3 of 3 | 3 of 3 | `results/2026-12-28T13-37-51Z` |
| 2 | 3 of 3 | 0 of 3 | `results/2026-12-28T13-37-54Z` |
| 3 | 3 of 3 | 3 of 3 | `results/2026-12-28T13-37-57Z` |
| 4 | 3 of 3 | 0 of 3 | `results/2026-12-28T13-38-01Z` |
| 5 | 3 of 3 | 0 of 3 | `results/2026-12-28T13-38-03Z` |

The look, in `results/2026-12-28T13-30-46Z`, was right in 4 of 4 with the skill and in 3 of 4 without it: case 2 failed.

**What the answers say,** read by the author of the skill:

- **Case 5 is the gain.** Without the skill, all three answers cut the job where the data meets the page. After the first
  part a visitor saw nothing new, and nobody could check the whole path until both were in. With it, all three made one
  part for the lane times and one for the classes. The price: the second part then waits for the first, where the other
  cut let two people start at once.
- **Case 2 differs by the second reader.** Without the skill all three also left one plan, and saw the double job and the
  logo. They took out the double job without asking anybody.
- **Case 4 differs by the exception.** Without the skill all three also refused to cut, and asked whoever set the limit.
  They asked for leave for this one plan, and the skill has the limit looked at for all.
- **Cases 1 and 3 are level.** This model does not cut by number, and sees the full plan above, without being told.
  They stay as guards on the human engineer's words, and are no proof that the skill helps.
- **In case 1 the skill made three plans where the other side made two,** in all three runs. Both are along concepts, but
  three fill the strategic plan to its limit.

**The decision:** keep the skill. It rests on case 5, and on the two habits of cases 2 and 4.

## Is it found?

Each request had one run on `opus`. In `results/2026-12-28T13-38-06Z` all ten that should open the skill did, and all ten
near misses left it shut. The house asks for three runs each.

## What the suite does not show

- **Nobody but the author has read the answers.** A reader who does not know the sides is still owed.
- An initiative, a vision or a job card: no case has one.
- A plan in its real form, with ids and a check to run. The plans here are plain lists.
- Work in several concepts that has started, so that the old plan stays over its limit.
- Any other model, or a fault that comes less often than three runs can show.

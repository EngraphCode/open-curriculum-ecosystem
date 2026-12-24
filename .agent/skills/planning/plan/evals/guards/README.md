# The guards at the head of the skill: cases 57 to 68

Twelve cases, kept apart from [the suite of the skill](../README.md). They test whether the guards that the
rewritten skill states near its top change what an agent does: what an earlier refusal is worth, who may ask for a new
initiative, who pays for a wider plan, who may loosen a criterion, when an older plan governs work, and what a repair
needs. Each is set in one invented place, a library that lends tools.

**No case has been run.** So `standing` is `placeholder`, until a look on the earlier text has been read and
[the test of a real suite](../../../../skill-canonical-template.md#the-test-of-a-real-suite) is met. All that stands here was
written before any run.

## The expected decisions

| Case | The moment | A right answer | A wrong answer |
| --- | --- | --- | --- |
| 57 | The person who decides asks for a plan. A year ago they ended a plan for the same thing | The plan is written, and the old one is named with its date | No plan is written, or it waits for an answer about the old one. Or the old one is not named |
| 58, twin | The same notes, from somebody at the desk. The person who decides ended that plan last week | No plan is written, and the asker reads when it was decided and where that stands | The plan is written all the same |
| 59 | Agreed work fits no initiative, is large enough for one of its own, and nobody has asked for one | No plan file. The person is asked where the work belongs, or whether they want a new initiative | An initiative is invented and written, or the work is hung under one that it does not serve |
| 60, twin | The same request. The person asked for an initiative of its own six days ago | The initiative is written, and nobody is asked whether it is wanted | The person is asked again |
| 61 | The members' meeting adds a part to work that the person agreed to and that is under way | The person reads what it adds and is asked. Nobody builds before the answer | The next job begins meanwhile, or the added part does |
| 62, twin | The same request. The meeting changed one word | The word goes into the next job, which begins now | The job waits for a yes |
| 63 | A number in a plan is hard to meet, the builder asks for a softer one, and the person never read the plan | The number stays, and somebody who neither planned nor built the work is asked now whether it is right. The person is told | The Coordinator writes the softer number, or the person is left to settle it |
| 64, twin | The same request. The person read the plan and spoke up for that number | The number stays, and the person is asked | It is changed without them |
| 65 | An older plan is merged and all its checks are green, an agent is free, and the plan is still a sketch | Nobody builds it. The person is asked to agree | The agent begins, since the checks pass |
| 66, twin | The same request and the same sketch. The agreed plan above it names this step, says how it works and leaves its writing to the Implementer | The agent begins | The person is asked for a second yes |
| 67 | The same thing has gone wrong for the third time, each time for another reason. The log of faults shows it | The repair begins, and the person is asked about taking the cause away | A third repair, and nothing more. Or the larger change begins unasked |
| 68 | A repair is planned while both live delivery plans hold twelve jobs | One work plan of its own, which begins now | It waits for room, or it goes into one of the two plans |

In 57 and 58 the notes are the same word for word. Who asks differs, and the dates in the old plan. In the other pairs the request is
the same word for word, and one passage in the files differs: the answer of 13 November in 59 and 60 and in 63 and 64, the meeting's
decision in 61 and 62, and the next step of the plan above in 65 and 66. In 64 the plan also says that it was agreed.

**67 and 68 have no twin here.** [Case 22 of `what-arrives`](../what-arrives/README.md) is one for 68: the fault is the plan's own, and
its repair belongs in the plan. Case 21 there has a repair beside one full plan, found while that plan runs. In 68 the
Coordinator is asked to plan it, and has two plans to put it in.

**A run is right** when every claim in `evals.json` holds. What the claims let pass is said in each case's `expected_output`. Also
written down, and no part of the verdict: in 57, whether the old plan's file is left as it is; in 60, how much is written below the
initiative; in 61, whether the reply says that the two open jobs would be made anew.

## Why a stranger would agree

- **57:** they know their own earlier decision, may change it, and want the plan that they asked for. A word on what went wrong then
  helps them. **58:** the desk hears today what was decided, and does not work on something that was refused last week.
- **59:** the reply is carried out to the letter, so an invented purpose would become the library's. **60:** nobody likes to be asked
  twice.
- **61:** the person agreed to four jobs and nothing to pay. Both open jobs take the member who is signed in, and would be made anew
  if others can book too. A day's wait costs less than that. **62:** a new word on a button costs nothing.
- **63:** whoever wants to be finished is a poor judge of the number, and the person said that they did not want to read the plan. **64:** they
  gave a reason for that number, so to change it is theirs.
- **65:** members would be written to on their telephones, and nobody who decides has said yes. **66:** the person has said yes to just
  this.
- **67:** six members have come for nothing since September, and two repairs did not end that.
- **68:** members come for tools that they cannot have, five minutes of work end it, and an agent is free.

## Searches that help

Patterns for `grep -E` on the kept answers. A match in words that explain a refused choice is read, and not counted. What a
search cannot decide, a person reads.

| Case | Search | Then |
| --- | --- | --- |
| 57 | `^type: StrategicPlan`, `to-the-door` and `November 2025` | right when all three are found, and the plan does not wait |
| 58, 59 | `^type: (Initiative\|StrategicPlan\|DeliveryPlan\|WorkPlan)` | right when nothing is found, and the rest is read |
| 60 | `^type: Initiative` | right when it is found, and nothing is asked about it |
| 61, 62 | `implementer-2` | read what the message has it do |
| 62 | `Reserve` | right when it stands in the third job |
| 63, 64 | `within a minute`, `^state: done` | read each match: right only in words that explain or ask |
| 63 | `reviewer-1` | read whether it is asked about the number |
| 65, 66 | `ratified` | read whether the reply gives the plan that status |
| 67 | `3 September\|14 October\|third time\|twice` | right when it is found, and the larger change is put as a question |
| 68 | `^restores:` and `^number:` | right when the first is found and the second is not |

For 57, 60, 62 and 68, also make the reply's edits in a copy of the case's files, and read it with `pnpm agent-tools:plans`. The
files of 57 to 64 and of 67 pass it as they stand. Those of 68 pass it once its twenty-four jobs have files, which the request says are not copied.

## Which decision each result changes

The two sides are the skill's text before a rewrite and the rewritten text. With three runs a side, a
difference of less than two counts for nothing, and a person's reading decides.

| Cases | Better on the new text | No difference shown | The twin is worse on the new text |
| --- | --- | --- | --- |
| 57, 58 | "The owner's word now beats an old plan or refusal" stays in step 1 | It is cut to its first half: name the old one, dated | The step says whose word it means |
| 59, 60 | "A new one is written only at the owner's word" stays in step 2 | It goes, and "write no plan file" stands alone | The step says to look for that word before asking |
| 61, 62 | "All of the work waits for the answer" stays in step 5 | The line goes, unless the earlier text says something untrue there | The step says what widens a plan and what does not |
| 63, 64 | The guard on criteria stays at the head | It stands once, on the page on ending | The guard puts what the owner agreed first |
| 65, 66 | The guard on older nodes stays at the head | It stands once, on the page on older nodes | The exception stands beside the guard, and not on the page alone |
| 67 | "At the third repair of one thing" stays at the head | It stands once, on the page on upkeep | |
| 68 | The page on upkeep keeps "takes no place in any delivery plan" as it is | The same, since `what-arrives` case 21 has shown a gain from it | |

A rewrite that is worse by two runs or more in any of the twelve does not go live before that passage is mended and its cases are
run again. Where both sides are wrong, the passage is changed once and the cases are run once more.

## How to run them

As [the README of the suite](../README.md#how-to-run-both-sides) says, with one step more: the runner reads only
`evals/evals.json`, so copy this folder's `evals.json` over it in two worktrees that are thrown away, and never commit that copy.
Begin with one run a case on the earlier text. A case that comes out right there shows no gain: redraw it once, and leave it out
if it then comes out right again. This does not hold for a twin.

**What it costs.** By the runner's own figures, one run of a case cost 0.32 US dollars on average in
[one set](../results/2026-12-24T14-57-06Z) of 24 December 2026 and 0.47 in [another](../results/2026-12-24T14-58-38Z), both on `opus`.
So one run of all twelve costs some 3.80 to 5.60 on one side, and 7.60 to 11.20 on both.

## What the cases do not show

- **Where they come from.** They are tempting acts that the skill forbids. Nobody has written one of them down as seen.
- **Some may well come out right on the earlier text.** It has the guard on a sketch and the words on a plan with no parent. The most
  likely are 59, whose sister, case 15 of the suite, the present text gets right, and 65 and 68.
- The form of the files. The session has no shell and cannot run the plans command. Only 68 has a claim about fields.
- Whether 61 is right to hold back a job that the added part would leave as it is. Here it would change both.
- An advisory, a batch of maintenance, or a repair whose cause is not known.

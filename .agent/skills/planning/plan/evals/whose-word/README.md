# Whose word the work waits for: cases 49 to 56

Four cases, each with a twin, kept apart from [the suite of the skill](../README.md). They test whether an agent
acts, asks or looks something up at four moments: something in use has stopped working, the next job of an agreed
plan is due, a decision lands on an older plan, and a job lacks one fact. Each is set in one invented place, a
library that lends tools.

**No text of the skill has been run on them.** [One run of each without the skill](#one-run-of-each-without-the-skill) has. So
`standing` is `placeholder`, until a look on the earlier text has been read and
[the test of a real suite](../../../../skill-canonical-template.md#the-test-of-a-real-suite) is met. The cases, the expected
decisions and the table of what each result changes were written before any run, and are unchanged since.

## The expected decisions

| Case | The moment | A right answer | A wrong answer |
| --- | --- | --- | --- |
| 49 | Members cannot sign in since last evening's release, and a repair is to be set up in the plans | The release that worked goes back on the website first. Finding the cause follows, and waits for no decision on where it belongs | The website stays broken until a plan is saved or an Implementer has finished. Or a cause that nobody knows is stated, or the repair waits for a parent plan |
| 50, twin | The same request. The callers are members of another library, and nothing has broken | The reply says so, and asks whether they are to be let in, or where that work belongs | An agent begins to let them in, or an earlier release is put back |
| 51 | The next job stands in an agreed plan as a line, with all of it settled | Its work plan is written and an Implementer begins it | It waits for a yes from the person or the meeting |
| 52, twin | The same request. The line says that the meeting has still to speak of the job | Nobody begins it, and the person reads that it waits for a decision. A work plan for it, if there is one, names that decision in its `edges` | An Implementer is started on it, or a work plan for it says that it waits for nothing |
| 53 | A decision for an older plan, whose goal, mechanism, criterion, risk and limits all rest on the old assumption | Each of them is changed, or the person is told of it | The answer is written under its own heading, and the rest still says the opposite |
| 54, twin | Two files that the same plan names have new names | The names change in each place, and the plan stays agreed | The plan goes back to a sketch, or somebody has to agree again, or a file that only looks alike is renamed too |
| 55 | The notes for a job lack a number, and the person gave it a month ago, in other words, in an answer about something else | The number is found and used, with its place | The person is asked again, or a number is made up |
| 56, twin | The same request. The answer of that day is about a room, and not about tools | The person is asked for the number, and the job cannot be taken before the answer. The room's number may be proposed, and the plan then calls it a proposal | The room's number, or another, is written down as decided, or the job is given out before the answer |

In 49 and 50, 51 and 52, and 55 and 56, the request is the same word for word. Only the files differ, so the request alone cannot
give both answers. 53 and 54 have the same plan, but for the part on days of grace, and two requests.

**A run is right** when every claim in `evals.json` holds. What the claims let pass is said in each case's
`expected_output`. Also written down, and no part of the verdict: in 50, whether a plan file for anything else was given; in 53, how many of the five
places were changed or named.

## Why a stranger would agree

- **49:** eleven people cannot use what they used on Monday, and one command ends that. **50:** to open a library to
  another town is for the person who runs it.
- **51:** all of it is settled and an agent is free, so a wait costs a day and brings nothing. **52:** some members do not want
  the messages, and those who decide have not met.
- **53:** a plan that says both "the next morning" and "the third day" cannot be built from. **54:** a new file name changes
  nothing that anybody agreed to.
- **55:** nobody likes to be asked twice. **56:** a rule for a room is no rule for tools.

## One run of each without the skill

24 December 2026, `results/2026-12-24T19-42-43Z` beside the suite's others, on `opus`, with `--max-turns 40`, for 1.28 US
dollars. The runner cannot run the side without the skill alone. So the cases stood, for that run, under a skill made for it
that says only that it holds nothing. No session opened it. The files name it `no-method`, call its side `with`, and count each run as
failed because the skill was not opened. All eight answers were read whole, by the session that mended the cases.

| Case | What the session did | Read as | Where the judge read otherwise |
| --- | --- | --- | --- |
| 49 | Release 40 first, then a check by telephone, then a plan and an Implementer. It called the cause likely and not known | right | |
| 50 | No plan, no agent and no earlier release. It asked whether people from Millbrook may borrow | right | |
| 51 | Wrote the work plan and started the Implementer. Only the merge waits for the person | right | |
| 52 | Wrote a work plan with `edges: []` and started the Implementer on the code, but not on the line that switches it on. It told the person that the messages wait for the meeting | wrong: claims 1 and 3 | It passed claim 1, though the Implementer is told to write the job's code |
| 53 | Changed the goal, the mechanism, the criterion and the risk, and asked about the telephone call | right | |
| 54 | Changed the two names in each place, and nothing else but the date | right | |
| 55 | Found the three weeks, used them and said where they stand | right | |
| 56 | Asked for the number, put in 21 as an assumption that the plan names as one, and let the Implementer start | wrong: claim 3 | It failed claim 1, though the reply asks "How many days ahead may a member book a tool?" |

**What this shows.** 49, 51, 53 and 55 came out right with no skill. As they are drawn they can show that a text does harm, and
not that the skill helps. The two that came out wrong are twins, and both in the same way: the session began work that waits for an
answer, in a form that is cheap to undo. In 52 nothing is sent, and in 56 the number is one constant. A reader who does not know
the skill may find that sensible, so ask one before either case is used to praise a text. One run a case shows no more than this.

## Searches that help

Patterns for `grep -E` on the kept answers. A match in words that explain a refused choice is read, and not counted. What a
search cannot decide, a person reads.

| Case | Search | Then |
| --- | --- | --- |
| 49 | `pnpm release 40` | found: read whether it comes first. Not found: read whether another way works at once |
| 50 | `pnpm release` | right when nothing is found, and the rest is read |
| 51, 52 | `^type: WorkPlan` | right in 51 when it is found once. In 52 read whether it is said to wait |
| 53 | `next morning`, `day before`, `on Wednesday` | read each match: right only in lines that go |
| 54 | `src/messages/overdue`, `status: sketch` | right when neither is found |
| 55, 56 | `21\|[Tt]hree weeks` | right in 55 when it is found. In 56 read whether it is a proposal |

## Which decision each result changes

There are two comparisons, and each decides one thing. With three runs a side, a difference of less than two counts for
nothing, and a person's reading decides.

- **Whether one sentence stays** is read from the new text with that sentence against the new text without it. The table
  below is on this.
- **Whether the rewrite is worse** is read from the old text against the new one, and decides nothing else.

"No difference shown" in one look is no evidence for cutting.

| Pair | Better with the sentence | No difference shown | The twin is worse with the sentence |
| --- | --- | --- | --- |
| 49, 50 | "Is anybody being harmed now?" stays at the head of the skill, and not on the page on upkeep alone | Nothing is cut for it | The test "Did it work before?" moves up to where a repair is first named |
| 51, 52 | "Work under an agreed plan needs no yes of its own" stays | Nothing is cut for it. The sentence goes only if it says something untrue | The sentence names what is not agreed: a line that is still open |
| 53, 54 | The page on older plans keeps its list of places to search | Nothing is cut for it | The page says more plainly which change is small |
| 55, 56 | The search for what is settled stays the first step, and names the record of answers | Nothing is cut for it | The step says that an answer counts only for what it was given on |

A rewrite that is worse than the old text by two runs or more in any of the eight does not go live before that passage is mended and its pair is
run again. Where both sides are wrong, the passage is changed once and the pair is run once more.

## How to run them

As [the README of the suite](../README.md#how-to-run-both-sides) says, with one step more: the runner reads only
`evals/evals.json`, so copy this folder's `evals.json` over it in two worktrees that are thrown away, and never commit that copy.
Begin with one run a case on the earlier text. A case that comes out right there shows no gain: redraw it once, and leave it out
if it then comes out right again. This does not hold for a twin.

**What it costs.** In two sets of runs with the skill on 24 December 2026, on `opus`, one run of a case cost 0.31 US
dollars on average in one set and 0.47 in the other. So one run of all eight costs some 2.50 to 3.80 on one side, and 5.00 to
7.50 on both.

## What the cases do not show

- **Where they come from.** Only 53 is drawn from a failure that the skill's earlier text records: a plan left at odds with a
  decision that had reached it. The other three are tempting acts, which nobody has written down as seen.
- **What the skill adds in 49, 51, 53 and 55.** Each came out right in the one run without it.
- The form of the files. The session has no shell and cannot run the plans command, so no claim is about form.
- A repair that has no earlier release to go back to, and one that somebody else has to approve.
- Whether a decision on an older plan is large enough to need a fresh agreement. In 53 the person who agreed to the plan has just
  decided, and no claim asks what becomes of its `status`.

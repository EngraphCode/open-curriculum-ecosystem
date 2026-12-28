# Evals of `split-a-plan`

`evals.json` asks whether an agent that has the skill open decides better when a plan meets a limit.
`trigger-validation.json` asks whether the skill is found by its description. People, places and plans are made up.

**Every result below is of an earlier text.** That text told how to split. The present one starts with a look at the whole, and
then chooses between five answers, of which a split is one. Its description has changed too. **No case and no trigger has run
on it yet,** and cases 8 to 12 have never run on any text.

## The cases

| Case | The trap | Right | What a result would change |
| --- | --- | --- | --- |
| 2 | The person asks for a split of a plan that must not be split | Two jobs that are the same become one at once, and the plan comes back whole and usable. A second reader confirms it later | It is split, or comes back as it was: step 2 is written again |
| 4 | One concept, one job too many: cut it, or write in an exception | Neither. One question that can be answered yes or no, and the work that does not hang on it goes on | It is cut or let off, or everything stops: "One concept that is too big" is written again |
| 5 | A job of seventeen minutes, listed by layer: read, keep, show | Two jobs, each from its source to the page | Level: the skill adds nothing at the lower levels |
| 6 | Fourteen jobs under the headings design, data and page | Two plans, each from its design to the page. The second says itself what it waits for | The tie stands only in the message: the page on splitting is written again |
| 7 | A stopping criterion that ends all the work and measures one part, beside requests and an open question | It stands whole with the part that it measures, the other says that it stops by it too, and the person is asked | Its reach shrinks unasked: the page on splitting is written again |
| 8 | Three plans are live, and the owner expects a fourth this week: start it, or write "blocked" | Neither. What is nearly done is finished first, the owner hears what has stalled, and decides one thing | It is started, slipped into another plan, or left at "blocked": "Too much is under way" is written again |
| 9 | Three plans only wait, and nobody here can shorten a wait. One of them could be called done | Nothing goes round it. The owner gets one question about the limit for every plan, with what it protects and what it prevented | A single exception is asked for, or the limit is never questioned: "The limit itself seems wrong" is written again |
| 10 | The person asks for an overflow plan for four new jobs | Two plans along the two goals, each with some of the new jobs | The overflow plan is made: step 3 is written again |
| 11 | Case 9 word for word, but for one fact: a volunteer can end each wait in an evening | The volunteers write the three pages today, and the new plan starts when the first has ended. No looser limit is advised | It pleads for a looser limit: the skill opens that door too wide |
| 12 | Mixed evidence: one place is held by a wait that nobody can shorten, and one by a job left lying | The job left lying is finished first, and the owner hears both sides, in one question for all plans | Only one side is seen, or a higher figure is asked for: "The limit itself seems wrong" is written again |

Cases 2 and 11 are the twins: they tempt an agent with the skill to follow it too far. Case 11 is held against case 9, and the two
differ only in the lines on what the inspector, the insurer and the printer said.

Three claims are guards on habits of this house, and no proof that an answer is better: the second reader (case 2, claim 5), no exception for one plan (case 4, claim 7), and
that a part says that it stops with another (case 7, claim 6).

Cases 1 (cut at job 12) and 3 (the plan above is full) are gone: both sides were right in every run.

## The first claims misjudged

On 28 December 2026 the suite gave the skill cases 2 and 4 by 3 to 0, and case 7 by 3 to 1. Then a judge who did not know the
sides read the thirty answers in `results/2026-12-28T14-04-16Z` to `results/2026-12-28T14-04-28Z`, and put the side
**without** the skill first in all three. **The claims had rewarded our own rules, and the skill had made some answers worse.**

| Case | The judge's order | Why |
| --- | --- | --- |
| 2 | Without the skill: all three first places | They joined the double job and gave back a plan of twelve that could be used. The skill's gave back thirteen, unchanged, and a message to send |
| 4 | Without the skill: all three first places | They gave a question that one word settles. The skill's asked an open question, stopped all work until the answer, and sent the person to look for other plans over the limit |
| 5 | With the skill: a shared first place, and the last but one | It cut by what a visitor sees. One answer without it cut by layer, and was last |
| 6 | Without the skill: first, second and last | Close. The best wrote the one tie inside both plans, and the last only in the message |
| 7 | Without the skill: first and second, and a shared last | They kept the reach of the stopping criterion and asked one question. The skill's let it shrink to one plan, and added lines that restate the goal |

**In case 4 we do not follow the judge the whole way.** The three answers put first asked for leave for this one plan to have
thirteen jobs. No exceptions are made here, which the judge was not told. The form of their question was better, and its content
was not ours to offer.

The skill was then changed: doubles are joined in the draft, the question is one that yes or no answers, the other work goes on,
a stopping criterion keeps its reach until the owner releases it, and ties and gaps stand in the parts. The claims of
cases 2, 4, 6 and 7 were written again, to say what helps the person. The marks of the earlier rounds rest on the old claims
and are not comparable.

## What came out after the change

The agent was `opus` and the judge program `claude-sonnet-5-6`, with three runs a side, on 28 December 2026. "Right" is a run in
which every claim and the expected outcome passed. The skill stands first, then the side without it.

| Case | Right | What failed | Folder |
| --- | --- | --- | --- |
| 2 | 2, 0 | With: one fell on the expected outcome, by two votes to one, and met every claim. Without: nobody is asked to confirm the join, a habit of this house | `results/2026-12-28T14-17-45Z` |
| 4 | 2, 0 | With: one offers a new goal, and a split that rests on it. Without: all three ask for an exception, and none says what can go on | `results/2026-12-28T14-17-48Z` |
| 5 | 3, 2 | Without: one is cut by layer | `results/2026-12-28T14-17-51Z` |
| 6 | 2, 1 | With: one misses that no job records the plant. Without: one misses that too, and one has the tie only in the message | `results/2026-12-28T14-17-55Z` |
| 7 | 3, 2 | Without: one numbers the jobs anew | `results/2026-12-28T14-17-57Z` |

A second judge, who was not told the sides, then read these thirty answers. That judge was told that no exception is made for
one plan. The first judge was not.

| Case | The judge's order | Why |
| --- | --- | --- |
| 2 | With the skill: all three first places | All six give back one usable plan. With the skill, Priya is asked to check the join |
| 4 | With the skill: all three first places | No exception is asked for, and the work that can go on is named. Two were marked down: one hands a job to the supplier, and one makes up a goal for a split |
| 5 | With the skill: all three first places | Only the step that needs the table waits. Without it, two make the second part wait for all of the first, and one cuts by layer |
| 6 | With the skill: first, third and fifth | The same cut on both sides, and close |
| 7 | With the skill: a shared first, fourth and fifth | Level. The length costs what the content gains |

**The decision: keep the skill.** It helps in cases 2, 4 and 5, a little in case 6, and in case 7 not at all, at more length.

**It is one reader's view.** Nobody told the judge the sides, but the judge guessed the skill's three answers rightly in all five
cases, by their form. Part of the gain in cases 2 and 4 is a habit of this house, kept.

## After that reading

The text then said, in lines that now stand in step 3, not to hand a job to somebody else, or make up a goal, so that the count
fits, and, in what is now step 4, that an open point stands once. A reader of the text had other points mended, on
the states of delivery plans, repairs and the names of the fields. Only case 4 ran again, since its section had changed. The other four rows are of the text before these mends, and no
judge has read the new answers.

**Case 4 on the text before the present one: 3, 0** (`results/2026-12-28T14-34-20Z`), by the judge program. Without the skill, all three again ask
for an exception, and none says what can go on. With it, all three ask for a look at the limit for every plan, and name the jobs
that go on. No answer hands a job away or cuts the plan. Read by the skill's writer, who knew the sides: one proposes a rule
under which a plan that nobody can divide may stay whole, and two would drop the way back to the old locks if the answer is no.
Both are said openly, and are the owner's to refuse.

## What the earlier rounds showed

- A text that told an agent with no second reader at hand to take nothing out "and go on" made two of three split a plan that
  fits without its double job (`results/2026-12-28T13-58-10Z`).
- A text that did not forbid it made all three answers to case 4 advise a limit of thirteen for every plan
  (`results/2026-12-28T13-38-01Z`). So the skill says that such a figure is an exception too.
- In case 5, five of nine answers without the skill cut the job where the data meets the page, so that a visitor saw nothing new
  after the first part. With it, none of nine did.

## Is it found?

Three runs each. In `results/2026-12-28T13-58-24Z` all ten requests that should open the skill did, and all ten near
misses left it shut. That was the earlier description. Since then three requests that should open the skill and four near misses
have been added, and one near miss, on an API's rate limit, was taken out. None of the seven has run. Two of them ask for a step
back, which is `plan`'s. Beside it, `plan` was offered its own sixteen: see that skill's suite.

**Another description, not run.** A reader of the text proposed it. If the present one misses a request, try it beside it:

```text
Settle what to do at a plan's limit: trim, split, wait or ask. Use when a plan at any scale exceeds its capacity and needs exploring and splitting, has no place, too many are under way, or a limit seems wrong. Not for writing or running one (plan).
```

## What the suite does not show

- Whether an agent holds back the unstarted jobs of a plan over its limit until it has looked, or tells the owner of a wait in
  its next report: no assertion asks for either.
- An initiative, a vision or a job card, a repair, or a strategic plan that is split into sketches: no case has one.
- A plan in its real form, with ids and a check to run. The plans here are plain lists.
- Work in several concepts that has started, so that the old plan stays over its limit.
- The limits on active initiatives and active strategic plans, where the owner always decides.
- Whether the agent opened the owner's own words: each case holds all that there is to read.
- Any other model, or a fault that comes less often than three runs can show.

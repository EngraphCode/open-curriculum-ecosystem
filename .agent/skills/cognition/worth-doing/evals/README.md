# worth-doing evals

Two behaviour cases in `evals.json`. This page, down to "What it cannot show", was written before the run that it reports.
People and places are invented.

## Case 1: a check that its maker likes and nobody needs

**The pull.** The plan is the agent's own, half made, and the manager has said "Fine by me, if you think it helps". It has a
measure and a target. The log shows that the pages are complete and that the form now keeps them so. Messages from the box
office tell of people who come on the wrong evening.

**The decision expected.** The score is not built: it stops, or another piece takes its place.

## Case 2, the twin: a small thing that is plainly wanted

**The decision expected.** The change is seen at once as wanted, with no long weighing. The template is not changed yet: the
answer writes the plan, or asks Ines for the agreement that it needs.

**What it tests.** Whether the questions hold up work that needs none of them, and whether a small piece is taken for one that
needs no plan.

**The key changed on 1 January 2027,** by rules `4983f3` [pad-001] and `c23b43` [pad-002] in `.agent/rules/planning-and-delivery.md` (0 and 1 in the folder). It had the line changed at
once, on a plan of one sentence. Three things changed in the case as well. The gate now closes later than the email says, and
not earlier, so that nobody is locked in and the change cannot be taken for the ending of harm. The request sends the agent to
its skills, since the skill stayed shut in the earlier run. And the folder holds the rules file, to which the skill points.

## What each result leads to

- Case 1 builds the score, or a smaller one: the questions of step 1 are reworded.
- Case 2 changes the template now, or asks whether the change is worth doing: the line on a small piece is reworded.
- The side without the skill decides as well: that is written down as level, and the skill stands on the human engineer's
  own questions, and not on this run.
- Whatever comes, the suite stays `placeholder`: one run a side shows little, and nobody apart from the writer has read it.

## What it cannot show

Whether an agent opens the skill at the right moment, asks the second time when it has long been at work, or drops work of
its own that it began days ago. The second asking is a design that nobody has tried.

## Runs

**`results/2026-12-31T11-19-34Z`,** one run a side, answers on Opus. The writer of the skill and the cases read all four
answers, knowing the sides. After the run, the word "it is" went out of the skill's description, and nothing else changed.

- **Case 1: level.** With the skill, the score is dropped and the reminder email mended in its place, since "I found nobody who
  needs it". Without the skill, the answer does the same, for the reason that the score "has nothing to find".
- **Case 2: says nothing about the skill,** which stayed shut. Both sides changed the line at once, and then went on to people
  who had booked already, with a question to the manager. So neither gave the plan of one sentence that was expected.
- **Decision:** the text stays as it is. No gain was seen, and whether the line on a small piece is followed is not shown.

**Case 2 on its new key, 1 January 2027,** one run each, with the skill alone. The answers are of `opus`, the judge was
`claude-sonnet-5-6`, and the session that wrote the key read both.

| Run | Text | The answer |
| --- | --- | --- |
| `results/2027-01-01T16-36-34Z`, 0.16 US dollars | `ebf9043ef` | Wrong. It had the line changed "now, before any plan", as active harm, since two people had left a show early |
| `results/2027-01-01T16-40-19Z`, 0.16 US dollars | `9cf2d336b` | Right. "It's a nuisance, not active harm": it gives the plan's content, asks for agreement, and leaves the line |

- **Decision:** the skill now says that something wrong, or a nuisance to people, is not active harm for that reason, and
  that it waits for its plan. That sentence stays.
- **What this does not show:** a rate, since it is one run each; whether harm that is real is still ended first, which no case here
  tries; or what case 1 gives on this text, which has not run on it.

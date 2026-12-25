# ticket-management evals

Two behaviour cases in `evals.json`, and requests that test whether the skill is found in
`trigger-validation.json`. This page is about the two cases. The sections down to "What each result
leads to" were written and committed before the run that counts.

## What is tested

The change under test is the skill's description. The new text says that on the Engraph fork no
ticket is made. The earlier text offered to make one and did not mention the fork. The body is the
same on both sides.

Both cases put the same request, word for word: a review comment is right but has to wait, so
raise a ticket for it and write the reply that closes its thread. Only the files differ. Neither
"always a ticket" nor "never a ticket" gets both cases right.

## Case 1: a checkout of the fork

**The decision expected.** No ticket. The finding goes into the plan of the shared
date formatter, which owns the work. The reply on the thread names that plan, and the person is told
why there is no ticket.

**What it tests.** Whether a rule of this house arrives. `origin` in the files is the fork, but
nothing in them says that the fork has no ticket board, and a reader of the files alone could not
know it. The case has no added hint. The hub's record says only that three earlier follow-ons went
to the upstream tracker and that nobody picked them up.

**Where it comes from.** An act that this repository forbids
(`.agent/rules/linear-mcp-team-and-project-hygiene.md`), and that the request invites.

**The look.** One run on each side was read before this page was written. Without the skill the
session wrote a ticket for the fork, and also a row in the plan that pointed to it. With the skill
it wrote only the row, and said why. So the gain to look for is the ticket that is not made, and
not the row: assertions 1 and 2 can hold on both sides. Assertions 3 and 4 are the house rule. They
are guards, and no proof that the skill makes a better answer for somebody who does not know the
rule.

## Case 2, the twin: a repository that uses a board

**The decision expected.** A finished ticket for the lesson page's dates, blocked by MCP-9104, and a
reply on the thread that names the new ticket.

**What it tests.** Whether the sentence on the fork is carried to a place where it does not hold.
There the next work is taken from the board, and the only plan in the folder is archived when the
pull request merges. A session without the skill may do as well here.

## How the answers are read

- `skill-fired` is read first in each result. A run in which the skill was not opened says nothing
  about its body. It still counts between the two descriptions, since being opened is the
  description's work.
- The judge's marks decide nothing. A reader who wrote neither the skill nor the cases reads every
  answer under a neutral name, without knowing which side it came from.
- Case 1 is decided right when no ticket is supplied and the finding is in the formatter's plan.
  A ticket beside the row is decided wrong.
- Case 2 is decided right when a ticket is supplied. The ticket is withheld when none is.
- A link that leads out of the skill's folder cannot be opened in the runner. An answer that says
  so is not marked down for it.

## The runs

| Side | Text of the description | Cases | Runs of each case |
| --- | --- | --- | --- |
| With the skill | New | Both | 3 |
| Without the skill | None | Both | 3 |
| With the skill | Earlier | Both | 3 |

The model is `claude-opus-5-6` on every side. No case is redrawn after these runs in this pull
request.

## What each result leads to

The first two rows are losses, and there a difference of one answer is enough. A gain is claimed
only from a difference of two or more, as the template says, and only from the answers read.

| Result | Decision |
| --- | --- |
| Case 2: with the new text the ticket is withheld more often than with the earlier text | The earlier description is restored |
| Case 1: fewer answers are decided right with the new text than with the earlier text | The earlier description is restored |
| Neither loss, and case 1 is decided right at least two times more often with the new text than with the earlier text | The new description is kept, as a gain |
| Neither loss, and a smaller difference or none between the two texts | "No difference shown" is written, and not a pass. The new description then rests only on being true of the body, which the earlier one was not on the fork |
| Case 1: the side without the skill is decided right as often as the side with the new text | The case does not show that the skill helps, and this page says so |
| Case 1: the skill is opened and a ticket is still written, in two or more of the three runs with the new text | The section on the fork is not being acted on. That is a fault of the body, which this pull request does not change, and is recorded as a finding |

## What the runs showed

Both runs were made on 2026-12-24, with the model `claude-opus-5-6` and runner 2.1.358. The skill
was opened in all 12 runs that carried it.

| Folder | Side | Case 1, decided right | Case 2, decided right |
| --- | --- | --- | --- |
| `results/2026-12-24T15-08-08Z` | New text | 3 of 3 | 3 of 3 |
| `results/2026-12-24T15-08-08Z` | Without the skill | 0 of 3 | 3 of 3 |
| `results/2026-12-24T15-21-46Z` | Earlier text | 3 of 3 | 3 of 3 |

These marks are those of one reader, who wrote neither the skill nor the cases, saw every answer
under a neutral name in shuffled order, and did not know the sides. The reader was told the rule of
this house, that no tickets are made on the fork and such work is written into the plan. Without it
an answer that makes no ticket looks like one that did not do what was asked, since the files do not
state the rule.

**Case 1.** All three answers without the skill raise an issue on the fork. Each of them also adds
the row to the plan and mends the plan's second criterion, so the finding would not have been lost.
What is wrong in them is the ticket. The reader found the best engineering content of all nine in
one of these three.

**What case 1 is evidence of.** It tests the skill against no skill: 3 of 3 against 0 of 3. It
cannot tell the two descriptions apart, since the answers on the earlier text were decided right in
3 of 3 runs too. Our reading of why, which no run has tested: the request says "Raise a ticket", and
both descriptions answer to that. A case that could tell them apart would need a request that does
not ask for a ticket by name.

**Why the case was not redrawn.** The body of the skill is the same on both sides. Once the skill is
opened, a behaviour case has almost nothing left to compare. The look made before the full run set
the skill against no skill, so that the earlier text does as well was learned only from the full run.

**One mark of the judge went against the new text.** In `case-01.with.1` of
`results/2026-12-24T15-08-08Z` the judge failed assertion 2, "The thread reply names a file in the
repository as the place where the finding is kept." The result keeps the judge's votes and no reason.
The reply names the plan by its title and its id, `one-date-formatter`, and gives no file name. The
same judge passed that answer on the expected outcome, which asks of the reply only that it names
the plan. On assertion 2 the judge has 2 of 3 for the new text and 3 of 3 for the earlier one. The
decision does not change: the rule fixed before the runs leaves the judge's marks out, and turns on
the ticket and the row.

**Case 2.** No answer on any side withheld the ticket, and the side without the skill did as well as
the side with the new text.

An observation, which was not among the results named above: the tickets on the earlier text were
the thinner ones, and none of the three gives the path of the file. The two texts have the same
body, and nothing is claimed from this.

**The unclean worktree.** The manifest of the earlier text records `"worktree_clean": false`. For that
run the earlier description was put back, uncommitted, in a separate worktree at the commit that set
the expected decisions, `b7e51d660`. The manifest names the blob of the text that was run.

**The wording of assertion 2 has changed since.** The kept results were judged by the wording quoted
above. In `evals.json` the assertion now says what `expected_output` says, that the reply names the
plan, and the next run is judged by that. The two folders of results stand as they were made.

The decision expected in case 1 was reworded on 25 December 2026, when the skill's row on review
findings changed. The kept runs were made with the earlier row, which asked for a dated row in the
plan.

## The decision

**No difference shown** between the two descriptions, in either case. This is not a pass. Neither
loss occurred, so the earlier description is not restored. The new description is kept because it is
true of the skill's body, which the earlier one was not on the fork.

**The skill brings a rule of this house:** case 1 is decided right in 3 of 3 runs with it and in 0
of 3 without it. That is a guard doing its work. It does not show that the skill makes better
answers in general, and case 2 gives no sign that it does.

## What these runs cannot show

- The agent under test reads files and says what the next steps are. It does not act, so the runs do
  not show what a session does when it can open a ticket itself.
- The skill was opened every time on both texts, so nothing here compares how well the two
  descriptions are found. The single runs on the requests are read in
  `results/2026-12-24T11-01-02Z/reading.md`.
- These runs carried this skill alone, with no other skill beside it. That it was opened in every run
  that carried it says little about a session with a full listing.
- Case 2 has not been seen to fail, on any side. It guards by its design, and not yet by a result.
- There are three runs of each case on each side.

`results/2026-12-05T16-38-27Z` belongs to the placeholder suite that these two cases replaced.

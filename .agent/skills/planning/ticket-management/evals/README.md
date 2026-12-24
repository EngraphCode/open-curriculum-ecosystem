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

**The decision expected.** No ticket. The finding goes as a dated row into the plan of the shared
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

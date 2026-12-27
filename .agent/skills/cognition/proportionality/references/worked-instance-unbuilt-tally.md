# Proportionality: the review loop that nobody was counting

Part of [the `proportionality` skill](../SKILL-CANONICAL.md). Read this when a review or other
iterative loop has stopped converging, or you are about to take a question to the owner and need to
test whether it is the owner's to answer. What to do is in the skill; this is an example of it.

## How the loop runs on

A pull request goes round after round. Each round brings findings, each finding gets a mend, and
some of the mends bring new defects. Most of those defects sit in security hardening that the
ticket never asked for, and one sits in work that had already been set aside for later.

Two rules would have ended this early. One says to step back after a set number of settled rounds.
The other sends true but adjacent findings to a home of their own, from the first round. Both are
written down, and neither runs, because nobody keeps the count. With no count, nothing shows that
the loop is not converging.

**What was missing is not a rule. It is an instrument that nobody built, and a question of size
that nobody asked.** That is why this gate runs before the work, and not as a review of it.

## Two questions that were not the owner's

The agent running the pull request then wants to ask the owner two things. The gate's **level**
axis answers both:

- **"What shall I do with this pull request?"** The owner's standing word already says: fix, reject,
  or merge and ticket, and never chase. Where the repository uses no tickets, the skill
  `ticket-management` says what takes the ticket's place.
- **"Do these faulty mends mean that I am unreliable?"** This has climbed from an observation about
  the work to a verdict on the worker. The observation is the agent's own to act on: look at the
  scope, and at what the faults share.

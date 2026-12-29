---
pdr_kind: governance
---

# PDR-146: Agents Finish a Job in One Go, From a Brief Checked First

**Status**: Accepted (owner-directed, 2026-12-29).
**Date**: 2026-12-29
**Related**:
[PDR-144](PDR-144-the-practices-roles-are-defined-in-one-place.md)
(the roles file, whose checks now name the brief where they named the say-back).

## Context

An Implementer said its job back, a reviewer checked the reading, and only the Coordinator's answer
started the work. Each such job took two goes at the least, and each go makes both sides go through
their whole context again. In one count, from 28 December 2026, 17:00 UTC, to 09:35 UTC on the 29th,
sessions started 301 agents and sent them 392 more messages. Of 28 working briefs that asked for a
say-back, none finished without a further message; where none was asked for, 37% did.

The owner's words, 2026-12-29:

- "make sub-agents finishing in a single go (turn?) a requirement? With the requisite stop on failure
  of that limit, brief post-mortem, fixing the brief, trying again, etc?"
- "always specify the subagent report format, with strict constraints on size and content?"
- "yes to all", and "I expect the improvements to briefs to be ongoing".
- "we make subagent work immutable, if we need different work we stop the old and start a new subagent.
  If we need additional work we start a new subagent. We do not change subagents once they are in
  flight".

## Decision

1. **The brief is checked before the agent starts,** in place of the say-back.
2. **An agent finishes in one go,** or stops and says what the brief lacked.
3. **After a failure the brief or its template is mended,** and a fresh agent gets it; after a second, a
   step back.
4. **A job does not change once its agent has started.** Other work, a mend after a review and changed
   facts are new jobs for fresh agents, and a running agent gets no message but an order to stop. A large
   job that rests on unchecked assumptions has a scout first. A Cricket suite's two stances are one job.
5. **Each brief sets the form and the largest size of the report.**
6. **Templates for briefs are improved as long as the work goes on,** from what is measured.

This replaces what any decision record or role text asked for the say-back. The operation stands in the
page on giving a job, `.agent/skills/start-right/references/coordinator-job.md`, and is not repeated here.

## Consequences

- **What it costs.** The check before the start sees the brief and not how its reader understood it. The
  report's first lines show that, after the work is done.
- **What else it costs.** A fresh agent reads again what the last one knew. Whether that is more than
  waking the last one was not measured.
- **What we judge it by,** agreed by the owner on 2026-12-29: how often a job is accepted the first time,
  and how many agents it takes to finish a piece of work. The share that ends in one go rises by itself
  when more work becomes new jobs, so it is not the test. None of these is a target.

## Falsifiability

- **What would reopen it.** Work that comes back as something else than was meant, more often than
  before; or a count in which jobs with a checked brief need as many further messages as jobs without.
- **What the count does not show.** It compares jobs of different kinds, so it does not prove that the
  say-back was the cause.

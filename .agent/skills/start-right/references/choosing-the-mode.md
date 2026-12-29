# Start right: solo or team: choosing the mode

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this when step 4 of the reading order finds that you are not alone, before you go on. If you have already recorded your claim, keep it, and open no second one for the same work.

## The team pages, and when each is read

- [team-bootstrap](team-bootstrap.md): when a team is expected or another live seat shows, before any source claim.
- [two-seat-mode](two-seat-mode.md): when the team has exactly two active participants.
- [team-responsibilities](team-responsibilities.md): when a team chooses or changes who does what.
- [director-craft](director-craft.md): when you are the Coordinator, to the end of "As you route" before you route, and each other part at its moment, as the table in your template says.
- [coordinator-seat](coordinator-seat.md): before you take a Coordinator's seat over or hand one over.
- [team-cadence](team-cadence.md): once a team session is active, and whenever the work or the team's size changes.

## Mode Selection

This skill is mode-aware. Read the entry below that matches your role, and the references it
names; the rest remains background.

- **solo**: no team is expected and no other live seat is observable. This
  is the ordinary case and the default session entry. A team is expected
  when the owner or the opener names a team, a peer or a role for this
  session, or live coordination has already assigned one; an expected team
  is never solo, however quiet the registry. A team shape or a role in a
  continuation record is a hint about an earlier session and not an
  expectation (`regrounding.md` §Continuation Pointer Contract, item 4). The seat is solo
  only while all three reads of the claims registry and the comms stream
  show no other live seat:
  1. at grounding (the core's reading order, step 4);
  2. again immediately before it records its claim;
  3. again straight after recording it, because seats opened at the same
     moment cannot see each other at grounding and the claim is what makes
     a seat visible.

  A read that shows another live seat ends solo mode at once: the seat
  runs the First Moves of `team-bootstrap.md` from the top, team-start report and wait included,
  before any source edit. It keeps the claim it already holds and widens
  or narrows that one at move 7; it never opens a second claim for the
  same work. A solo seat:
  - follows the core's reading order in full;
  - makes any rename suggestion that is due, then records its claim;
  - arms no comms watcher and no heartbeat, posts no team-start report,
    waits for no peer, elects no gate-runner and makes no closing
    broadcast about a watcher or heartbeat it never armed
    (both serve a team);
  - on an inherited dirty tree reads the last result of the gates itself, as
    `inherited-tree.md` §Reading the gates says;
  - is its own closeout owner and closes with `checkpoint`;
  - takes a blocker to the user, there being no one on comms;
  - re-reads the registry and the stream at each natural boundary, and
    when a peer appears runs the team mode that fits, First Moves
    included.
- **team-closeout-owner**: the agent named to own the full session
  handoff. Run every team reference (`team-bootstrap.md`, `inherited-tree.md`, `team-responsibilities.md`, `team-cadence.md`, `handoffs.md`, `closeout.md`) end-to-end including `closeout.md`'s natural-boundary closeout AND the consolidator role inside `team-responsibilities.md` §3.
- **team-member-non-closeout-owner**: participating agent not owning the
  closeout. Follow the core's reading order and run `team-bootstrap.md` §"First Moves" in full, participate in `team-responsibilities.md` §3 temporary-responsibility coordination, and close out per `closeout.md` "Team member closeout" (the boundary-scoped
  synthesis, not the full handoff workflow) while a named closeout owner is
  live to read it. With no such owner, close your own boundary with
  `checkpoint` (`closeout.md`, the table).

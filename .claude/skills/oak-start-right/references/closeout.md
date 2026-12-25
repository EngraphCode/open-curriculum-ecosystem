# Start right: closing a session's team presence

Part of [the `start-right` skill](../SKILL.md). Read this before leaving a session, solo or in a team.

## Closeout Contract

The knowledge loop needs no Coordinator, and the close is the same procedure for a
seat working alone and for a team; only who runs it differs. Every seat keeps `field-notes` from its
first action, in every session. Every session closes with `checkpoint`, and
`graduate` runs when the checkpoint's consolidation gate fires or the owner sets
a dedicated pass. A Coordinator exists only in some sessions of two or more seats;
who runs the close depends on who is in the session:

| Session                           | Runs `checkpoint` in full                               | Runs `graduate`                                             |
| --------------------------------- | ------------------------------------------------------- | ----------------------------------------------------------- |
| One seat                          | The seat. It is its own closeout owner.                 | The seat, when the gate fires.                              |
| Several seats, with Coordinators  | Each lane's Coordinator, as its lane's closeout owner.  | Each lane's Coordinator, at every closeout (below).         |
| Several seats, no Coordinator     | The seat named closeout owner.                          | The closeout owner, when the gate fires.                    |
| Several seats, no owner named or live | Each seat, for its own boundary only; no seat writes the team's handoff. | Each seat, when its own checkpoint's gate fires. |
| A dedicated pass at the owner's word | Not applicable.                                      | The seat the owner gave it to, whatever its role, until done. |

Only one agent owns the full session handoff or, where Coordinators are held, each lane's, unless
the owner says otherwise.
A seat gives the boundary-scoped team-member closeout below, in place of the
full `checkpoint`, only when a named closeout owner is live to read it. A seat
that cannot name that owner runs `checkpoint` itself: a session that ends with
no checkpoint loses what only its context held.

**A Coordinator's closeout runs before its last records merge**
([PDR-064](../../../../.agent/practice-core/decision-records/PDR-064-coordinator-handoff-two-moments.md)
§Director-session closeout obligations; owner-standing, 2026-06-12). At every
closeout the Coordinator runs `checkpoint` with its full session handoff
and `graduate`, and runs both before merging the pull request that carries its
lane's last records, so their writes ride that pull request and do not force a further one.
The Coordinator makes `graduate`'s judgements and its edits to the foundational
documents (PDR-003) and to its own records; a delegate makes every
other edit (`.agent/sub-agents/roles.md`, Coordinator). This
adds an ordering and an unconditional `graduate` for the Coordinator; it removes
nothing from the seats in the table above.

**When a Coordinator may close.** The owner, 2026-12-24: "A Coordinator can close their own lane,
but if there is a Lead Coordinator then the closing Coordinator needs sign off from the Lead after
critical review by the Lead". So, where there is a Lead Coordinator, a Coordinator's session closes
only when the Lead has reviewed the closeout critically and signed it off. The rest of this
paragraph is ours. A Coordinator's session is not closed until its own lane's records are merged,
nor a Lead's until its own last records are: our reading of the owner's words in PDR-026 (§Merged,
not pushed). What the Lead reads is the team's method: the page a successor would start from, the
open work with its holder, the promises made to the owner, and the claims of fact that favour the
lane.

Every participating agent must close their own team presence explicitly before
leaving the session, even when they did not own the full handoff. At minimum,
they tell the other agents that their session is complete, name whether any
work remains in their boundary, and state the claim disposition.

**Final-heartbeat-end broadcast** (per the
[`liveness-heartbeat-cron`](../../../../.agent/rules/liveness-heartbeat-cron.md) rule).
A seat that armed no heartbeat owes no final one.
When any other agent closes out cleanly, they MUST emit a final heartbeat event
with body naming the session-end state and the disposition of their
heartbeat cron, which they stop before they emit this event.
This prevents the 10-minute retirement rule from firing false-positive on
an agent who closed cleanly but whose heartbeat cron stopped emitting.
Symmetrically, an observer who reads a 10-minute silence MUST apply
[`ping-before-escalate`](../../../../.agent/rules/ping-before-escalate.md) (cross-check
git work-evidence, directed inbox; direct-ping first)
before broadcasting any retirement-detection event. The final heartbeat
is paired with the team-member closeout broadcast below and serves as
the team's signal that the agent has stood down by intent.
Suggested subject format:

```text
Heartbeat-end: <agent_name> (<session_id_prefix>) — session-end, closeout broadcast follows
```

The default closeout state is **no active claims retained**. Relinquish every
claim the session opened before leaving. Keep a claim active only when there is
a specific handoff reason for a follow-on agent, and make that reason explicit
in the closeout message: which claim remains, what boundary it protects, who or
what session should pick it up, and when it should be released if the follow-on
does not arrive. An open pull request the session opened or shepherds is merged
or closed out before the session leaves (`pr-lifecycle`: a draft lasts only
while a session is working on it). Only where another session has taken it on
does its claim stay active until it merges or closes, and the closeout names
the pull request, its next step and that session. The coordination branch's pull
request is no lane's: `coordination-branch-rotation` says when it folds.

When a later agent picks up a session, claim, or boundary that was retained for
handoff, they must notify the other agents before acting. The pickup message
must name the retained claim or boundary, confirm whether they are continuing,
closing, or replacing that claim, and state their next coordination-visible
action. A seat that wakes into a takeover — a STOP, a RELEASE, a default
already executed on its lane — reports its worktree state FIRST, before any
other act: which files are uncommitted, which commit is unpushed, which merge
is mid-flight. A STOP acknowledgement that handed the uncommitted cure over
verbatim let a takeover meet no surprise and reverse within two minutes
(2026-09-06); a seat that acts before reporting can race the default that was
run on its behalf.

Non-closeout agents, where a named closeout owner is live to read it, provide a
boundary-scoped synthesis instead of running the full `checkpoint` closeout
(which carries `session-handoff`):

```text
Team member closeout:
- Boundary owned:
- Outcome:
- Evidence:
- Claims / git state:
- Open pull requests owned (each merged, closed out, or taken on by a named session, with its next step):
- Session complete announcement:
- Retained claims, if any, and handoff reason:
- Pickup notification required for follow-on agent:
- Heartbeat-end broadcast emitted: yes <event_id> / no (reason)
- Surprise or changed understanding:
- Blockers or risks:
- Handoff needed:
```

The closeout owner reads those syntheses, current comms, directed messages,
claims, git status/log, and the relevant plan before updating
canonical continuity surfaces.

## Closeout consolidation discipline for failure-mode events

Per ADR-183 §"Skill amendments" closeout discipline,
agents at session close read their OWN session's failure-mode
comms-events from `.agent/state/collaboration/comms/` and consolidate
them into field notes / `distilled.md` entries — rather than capturing
fresh at session close. The consolidation surface remains the
absorption destination for failure-mode substance; the comms stream
becomes the first capture vehicle during the session, and closeout
consolidation reads the session's already-captured events forward into
the doctrine pipeline (PDR-014 capture → distil → graduate → enforce).

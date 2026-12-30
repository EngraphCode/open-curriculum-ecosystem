# Start right: a Coordinator takes a seat over, or hands it over

Part of [the `start-right` skill](../SKILL.md). Read this before you take over a lane or the
Lead's role, or hand one over, with [handoffs](handoffs.md) §Coordinator Handoff, which says how the two
messages are sent. The aim is that the seat has one holder at every moment. Who holds it now is on
[the seat's page](../../../../.agent/memory/operational/director-handoff.md). What the role is stands in
[`roles.md`](../../../../.agent/sub-agents/roles.md) §Coordinator.

**This page is for a seat that a session holds.** A Coordinator that the Lead started as a subagent holds a job and no seat: it takes nothing over, and leaves its state on the goal's page.

## Taking it over

**The readiness check comes before you claim any authority:** steps 1 to 3, and the output of step 3
pasted.

1. **Read the live state:** the outgoing Coordinator's message or handoff record, where there is one; the
   places that [`repo-continuity.md`](../../../../.agent/memory/operational/repo-continuity.md) §Where the Present
   Is lists; the plan that you will direct, and what its acceptance must test, or ask the owner; the
   newest messages; and the newest field notes.
2. **Answer these from what you read,** and not from assumption:
   - Who is live, on which lane, and with which claims? If the team has ended, who works, and at whose
     word?
   - Which open verdicts are yours, and what does each need before its merge or its acceptance?
   - Which work is held back by something that only the owner can decide or do, is each such thing on a card, and what
     can the team do now?
   - What is the one next safe step?
   - Is the outgoing Coordinator really standing down: by a written stand-down that names you, by a
     retirement message that names you, or by the owner's word? A heartbeat that stopped is none.
   - If you take the Lead's role: what did the owner last type to each lane's holder, and does any stop or
     hold still stand? Ask the outgoing Coordinator and each holder, before your first order. Say openly
     what you could not find out.
3. **Run the liveness check, and paste its output:**

   ```bash
   date -u +%Y-%m-%dT%H:%M:%SZ
   pnpm agent-tools:collaboration-state -- claims active-agents --active .agent/state/collaboration/active-claims.json --now <that time>
   ```

   Read the outgoing Coordinator's `freshness_status` and `fresh_until`. The tool works the age out in
   UTC: never do it by hand or against a local clock, since a successor once took a seat early over an
   hour that was not there. A `stale` row does not show a stand-down, and a `fresh` one is a reason not to
   act. Where the registry file does not exist, as in a new clone, say so and paste the written stand-down
   or the owner's word instead; with neither, ask the owner. Where the file has no row for the outgoing
   Coordinator, say so openly: the written stand-down that names you, or the owner's word, then decides.
   With neither, ask the owner, also where a retirement message does not name you.
4. **While an answer or the output is missing, you are not ready:** read on, and do not acknowledge. A
   gap in what the owner last typed to a lane, once you have said it openly, does not count; but until
   its holder or the owner has told you that no stop or hold stands, give that lane no order to start or
   go on. Too early is worse than too late. Check at first hand the fact that your authority rests on,
   most strictly when it suits you.
5. **Take the seat:** open your own claim, in place of theirs where the registry holds one, then
   acknowledge, write yourself on the seat's page, and start again what the seat still needs
   ([waiting and watching](waiting-and-watching.md)).

## Handing it over

The owner starts every handover, and a context reading never stops a seat or starts one.

1. Bring [the seat's page](../../../../.agent/memory/operational/director-handoff.md) up to date.
2. Have it tested from outside: `checkpoint`, `session-handoff.md`, step 11b.
3. Have your successor started last ([handoffs](handoffs.md)), and send them the first message.
4. Ask for their readiness check, the pasted output included, and hold the seat until their
   acknowledgement reaches you.
5. Only then run your own closeout. Where the whole team ends there is no successor, and your closeout is
   the last act.

**OCE's own handover artefacts on tracked surfaces (the seat's page, field notes, continuity rows) land
batched into the next substantive or consolidation pull request, never a dedicated handover branch or pull
request (owner ruling 2026-07-15).** Another repository's records follow that repository's rules. The
handoff record itself is untracked by design (ADR-203, PDR-094): it stays on the disk of the computer that
wrote it, and the successor reads it there.

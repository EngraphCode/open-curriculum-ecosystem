# Start right: traceability, cadence and revising the route

Part of [the `start-right` skill](../SKILL.md). Read this once a team session is active, and whenever the work or the team's size changes.

## 4. Work With Traceability

For every meaningful decision, verification, or coordination-visible action,
leave a brief trace in the appropriate current surface:

- comms for live peer coordination;
- claims for current ownership;
- decision threads or escalations for structured async decisions;
- the future action-log surface once one exists.

Use concise audit language:

```text
Intent:
Reason:
Action:
Evidence:
Result:
```

Record intent and brief reasoning, not hidden chain-of-thought.

## 5. Maintain The Team Cadence

Read the claims and the messages at three points: before your first edit; before you delegate,
commit outside your claim, or touch what a peer names; and at the end of a turn that changed shared
state. Read them on a timer only where nothing can wake you. With exactly two sessions, each also
sends its partner the state line that `two-seat-mode.md` gives. Where a rule says "one cadence", it
means 120 seconds: a measure for an answer, and no timer.

Every loop has an exit, and stops after five idle rounds whatever exit you named. A watcher stops
after three quiet periods, and says why it ended. Only the owner raises these numbers, allows a loop
with no end, or changes a rhythm that they set.

That reading covers every live surface that can carry the session's
coordination:

- owner chat for current-turn direction;
- directed inbox / directed comms addressed to the agent;
- shared comms for team-wide updates;
- active claims for ownership changes;
- relevant conversations, sidebars, joint decisions, and escalations when the
  current route depends on structured async coordination.

An ArcAngel / rapid-comms channel tail does not replace that reading: it
carries dialogue only. The move-1 all-channels canonical comms watcher covers
shared comms and the directed inbox; it does not watch claims,
conversations, or escalations. Read those at the three points. Keep the canonical watcher running alongside any
ArcAngel tail, unless every other live seat can be messaged directly (`team-bootstrap.md` First Moves).

**Put whatever of your state decides another's next act where they can read it:** what you will touch, what you
wait for, and what you hold. A wait that stands only in one session's thoughts ends with that session.

- Say so while you wait for the human engineer, while a helper of yours runs for more than two minutes, and while
  you wait for the session that runs git in the coordination worktree, naming the paths. Never poll in silence.
- Announce a run of the whole gates in a tree that others share, with its start and likely end. The others there
  start none.
- The first message introduces you to an active coordinator, and a lane's names its worktree beside the claim. An
  agent that another started does the same.
- Move the to-do list, and the heartbeat's label where one runs, at each real change of phase and at a long wait
  for the human engineer, not once for each piece of work.
- Whatever you hand out, or somebody must start again, has a deadline and what happens without an answer.
- Tell the others of a fault in the shared tools when it occurs, in brief: what you saw, the cause, the cure. At
  the close it goes into the field notes.
- Nothing is owed for what holds up nobody.

A push slot is a turn, never a notice. A message naming a sequencing point
("tell me before you push", a shared port, a gate the host can run once) is a
request for the turn: the seat asks, waits for the one-word confirmation,
pushes, and the holder releases the slot by word; the forcing fact (the port,
the host load, the gate) is named each time the slot changes hands. "Tell me
before you push" can be read as notify-and-go (two seats did), and then two
pushes can meet on the thing the slot protects. Curing one such hazard, such as a shared
end-to-end port, does not end the need for the slot while the host load stays.

With exactly two sessions the state line goes to the partner, a Coordinator included. Otherwise send
the Coordinator a question or a request, and never the state of your work. State goes into the
normal records, and the Coordinator reads it there when it is needed. To be silent while you work is
right. Send at once what somebody has to act on: a question, a block, a request.

### Answer what was sent to you

**Answer a message that gives you work, or asks you something, soon and in your own words,** if only in one line
that says when the full answer comes. For new work: reply, then claim, then start. Without that, the sender
cannot tell a message that was taken in from one that was lost.

- Say what you took from it and what happens next, never a bare "ACK". Do not write "verified" of what you were
  only told.
- On an item that two of you want, read all since your last post, post one line, and then nothing until the other
  answers.
- **On the stream only:** answer within 120 seconds, and look by hand while you are deep in something else. Reply
  to the sender alone, unless all need it, and link the stored message, with its id read from the store. Ask for
  such an answer by `ACK-REQUESTED` in the subject, only in a message to one session that carries work or a request,
  and answer each that bears it. Reply with `comms reply --to-event-id <id>`, which makes the link; `comms direct`, and
  `comms send` to everybody, link only with `--in-response-to <id>`. Say in the title which message you answer. A line
  marked `[OBSERVED]` is no order to you. Where one session holds a chain of commits, answer its deadlines once.

### A block goes up whole

**Settle with another session what lies between you by writing to it. Take a block, a refusal, a permission prompt
or a question that the records and the decision lenses do not settle to your Coordinator, and not to the human
engineer, and go on with the rest.**

- **With a peer,** settle whom to ask, by which channel, by when, and what happens with no answer. The human
  engineer is asked only what is theirs: direction, scope, a delay that they named, or what lies outside the other's claim. The message runs
  beside your own work and beside what you put to the engineer, and is no step to finish first.
- **First find out why it refuses,** and read the text that bars it to its end: it often names the way on. Use the
  cures that it names, and see what the session that is held up can still do. Then say what would lift it and what
  that costs, not only who must act. Never offer to weaken the control as the way past.
- **Give the act word for word, the refusal's text,** what another session would need to take it over, and what you
  can still do.
- **Another session takes it over only where yours lacks a tool, a sign-in or access.** Never ask the human engineer to step into one
  session for that. An act that a guard, a permission or a classifier refused is refused for every session,
  whatever verdict of an agent stands behind it. The Coordinator looks for a permitted way that does not bring
  about the refused effect. Where there is none, the refusal word for word and the exact command go up to the human engineer.
- **A quality gate that refuses for a fault is another thing:** mend the fault and run it again.
- **Bring what is left up at once, as a verdict with your advice.** A member of the team who has no work is a fault
  to mend or to pass up, and not a state to report.
- Ask about a limit in one line before you spend effort on measuring round it. A suppression that must be put back
  after every change is a fault in the code, and not in the tool.
- **Send one message for each question,** with the question as its first line, then the facts and your verdict. A
  question inside a status report can be read too late (seen once). Send it directly where that reaches the
  Coordinator, else as an event to it. A block, and a question whose answer others will act on, go on the stream as
  well, and your message points there.
- **No answer after one interval: one message more, and keep working.** Silence gives no leave. What cannot be put
  off carries its deadline, and what you will do then within your own authority. A peer's deadline that you cannot
  check binds nobody.
- **A pause that a Coordinator announced holds for that one alone.** What cannot wait goes to the Lead, else to
  another Coordinator, and only with neither to the human engineer.
- Read a message that was shown cut short in full before you act on it.

### What the human engineer stopped stays stopped

**Before a wake-up, a timer or a monitor's line sets you to work, read the human engineer's latest message.** If it
says stop, pause, wait or go elsewhere, that holds, and the timer ends.

- A watch that vanished with no notice while they were active was probably stopped by them. Hunt no fault, and check
  and arm it again only after their pause.
- **Paused by the human engineer,** stop the watcher and the heartbeat and keep the claim, with a handover record where work is under
  way that says who paused you and when. On a bare stop, post nothing. Only their word in that same session lifts it, as far as the word goes: no message passed on by another does.
  Then see first that your watches run. If the claim was swept meanwhile, open it again from the archived row, and
  attach the handover record again.
- **Facing a session that has announced such a pause,** take neither its claim nor its silence for an end. Its work goes
  to another only where the pause named the session and not the work.
- **Paused by a coordinator,** go on only at a release that names you, all paused agents or everybody.
- **Moved by the human engineer to other work,** tell the team at once: the new work, how long, and what becomes of the old.

### When a session falls silent

Before you say that another session is gone, read [when-a-session-falls-silent](when-a-session-falls-silent.md).

## 6. Revise The Route As The Work Changes

Roles can dissolve when their pressure disappears. A scout can become an
implementer only after a new route, claim, and evidence expectation are posted.
A marshal role should end when the shared scarcity it owns is clear.

Apply the dissolution test to your OWN seat, at every team-size change — not
only to roles you would dissolve in others. "Performing the role more
quietly" is still preserving overhead the team shape no longer needs; a
coordinator seat at n=2 owner-visible is default-absent (per
[PDR-082](../../../../.agent/practice-core/decision-records/PDR-082-n2-collaboration-mode.md)'s
n=2 owner-visible mode, explicit owner opt-in aside), and the right move is
to propose dissolving it yourself rather than waiting for the owner to make
the call. The trigger is the WORK SHAPE, not the calendar: when the
remaining work serialises onto one seat, the other proposes its own
dissolution before the owner has to. Of one such case the owner said (2026-09-03):
"the overhead of coordinating two agents is greater than the benefit".

If multiple viable routes remain, use a bounded proposal:

```text
Proposal:
Options considered:
Default if no reply by <UTC timestamp>:
Who must object:
```

Use rapid voting or consensus only as an experiment when the team explicitly
needs it; otherwise choose the lowest-authority resolver that can decide.

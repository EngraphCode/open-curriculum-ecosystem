---
id: seat-register-liveness-separation
node_type: delivery
name: "The statusline shows which session is the Lead, and which job is finished"
overview: >-
  The Lead Coordinator keeps one small file that no clock changes; the
  statusline of the session it names says "Lead", and that of a session whose
  job is signed off says "finished".
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: coordination-substrate
impact_areas:
  - practice-and-estate
tickets:
  - MCP-528
depends_on:
  - plan: held-seat-observability
    kind: beneficial
last_updated: 2026-12-24
---

# The statusline shows which session is the Lead, and which job is finished

**Why this is a sketch again.** The human engineer ratified an earlier form of
this plan on 2026-08-07, for the role then called Director. It was never built.
Its goal stands: what shows who holds a role must not decay on a clock. Its
means do not: a register of seats, with commands, a validator, a decision
record and a detector of a vacant seat. Under the
[plan-node schema](../plan-node-schema.md) a change of scope returns a node to
`sketch` until it is ratified again, so the earlier stamp is not carried over.
Git holds the earlier text.

## What the human engineer decided

On a question card, on 2026-12-24: the statusline marks which sessions need
them, a finished job, and which session is the Lead. A job is the whole line of
work that a session holds. "Finished" shows only after the Lead Coordinator has
reviewed the job and signed it off. The page they answered also said that
holding a job or the Lead's role "ends only by an act, never by time".

Which sessions need them, and the removal of the five team icons, are in
[`held-seat-observability`](held-seat-observability.plan.md).

## Goal

The human engineer sees which window is the Lead's, and which session's job is
over, and neither mark goes out because time has passed.

## User groups and value

- **The human engineer.** Knows which session to talk to, and which one can be
  closed or given something new.
- **The Lead Coordinator.** Signs a job off by writing one line.

## Mechanism

**One file,** `.agent/state/collaboration/lead.txt` in the primary checkout. It is
untracked, and the Lead Coordinator writes it by hand:

```text
lead: a1b2c3 2026-12-24T16:30:00Z
finished: d4e5f6 the new names of the roles
```

- `lead:` names the session, by the first six characters of its id, with the
  time of writing, read from the clock. There is one such line.
- `finished:` names a session and its job. The Lead Coordinator adds it after
  reviewing the job and signing it off, and removes it when that session gets a
  new job. A job still open has no line.

**The file shows who the Lead is, and never decides it.** The authority rests on
the outgoing Lead's written stand-down or the human engineer's word. Nobody
takes the role by writing the file, and no other program reads it as proof. The
incoming Lead rewrites the `lead:` line when it acknowledges the handover, so
until then the mark stays on the session that still holds the role.

**What shows.** A session compares the ids in the file with its own. The Lead's
statusline says `Lead` after its name. A session with a finished job says
`finished:` and the job's name, without control characters. Each mark is on that
session's own statusline and nowhere else, so when the session is no longer
running its mark is gone with it, and no check for that is needed. A line that
does not have this form shows nothing; whoever wrote it sees at the next redraw
that no mark came.

**One computer.** The file belongs to one computer, so a Lead on another one is
not shown.

## What this change makes untrue

Searched on 2026-12-24 for the word "director", and for every use of a claim's
`role`, in `agent-tools/src`, `agent-tools/docs`, the skills with their
references, and `.agent/sub-agents/`. Nothing in this step changes a claim. The
only code that reads the value `director` is the statusline's, and it goes with
the five icons, in the other plan's step 1c.

- **With this change:** `.gitignore` gains the file beside `owner-jobs.md`; and
  `docs/engineering/developer-experience.md` gains the two marks.
- **After, by the holder of the roles:** the handover's steps in `start-right`'s
  `handoffs.md` gain the rewriting of the line.

## Acceptance criteria (each with a proof)

1. **Each mark is on the right session only.** `repo-safe`: with the file above,
   the first session shows `Lead`, the second shows its finished job, and a
   third shows neither.
2. **Time does not remove a mark.** `repo-safe`: the same marks show when the time
   in the file is a week old.
3. **A bad line shows nothing.** `repo-safe`: a missing file, an empty one, an id
   of another length and a line with an escape character neither show a false
   mark nor stop the rest of the statusline.
4. **The file stays out of git.** `owner-held`: with the file in place, the builder
   looks once at the primary checkout's status, sees that it is not listed, and
   records that on the pull request.
5. **It holds in use.** `owner-held`: the human engineer sees `Lead` move to the new
   session at the next handover, and `finished` appear after a sign-off.
   Recorded on the pull request.

## Todos

- [ ] One pull request, with a budget of two review rounds: the reader, the two
      marks, their tests, `.gitignore` and the text above.

**What it waits for:** nothing in code. It is placed after the other plan's step
1c, because both change the same files and those marks matter more. Without that
step it still ships whole: the two marks would stand beside the old icons.

**Fit with work under way in the same code.** The reader follows the shape that
the bell's reader had before pull request 971 took the bell out: a module of its
own, with one line where the segments are joined.

## Estimate

Spend by component, summed over every turn, for one builder and two readers: 65
turns; 1.3M cache creation; 9.3M cache read; 59k output; plain input under
1,000. At list price that is $9.54. It rests on the same measured agents, and
the same prices, as the other plan's
[estimate](held-seat-observability.plan.md#estimate), and the turns are the
uncertain part. **Where to stop and look:** at twice those figures, or at a
third review round.

## What was cut from this plan, and why

- **The `seats` register, its commands, its migration, its validator and its
  decision record.** One file with one writer gives the same marks.
- **The detector of a vacant seat.** It is not among the marks that the human
  engineer chose. A session that waits for a Lead who does not answer may tell
  them, once, under conditions that they set on the same day.
- **The hint line in `claims adopt`.** It served the register.

## Out of scope

- **Claims, their limits and their heartbeats.** They measure activity, and stay
  as they are.
- **A list of open jobs.** Only what is signed off is written here.

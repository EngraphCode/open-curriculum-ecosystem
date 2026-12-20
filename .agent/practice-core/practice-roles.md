---
fitness_line_target: 330
fitness_line_limit: 400
fitness_char_limit: 30000
fitness_line_length: 100
---

# The Practice's Roles

This file is the one place the Practice defines its roles. A role is a contract: what it is for,
what it owns, what it does not do, who starts it and what it may start, the checks it calls, how
it hands back, and the capability it needs. An agent definition, a skill or a rule that concerns a
role cites this file and adds only what its own surface needs, such as a platform's tool list.
[PDR-144](decision-records/PDR-144-the-practices-roles-are-defined-in-one-place.md) made this file
the home of the roles.

## Terms

- **Role**: a contract in this file. **Seat**: an agent session holding one or more roles. One
  seat may hold two roles where the work is small, such as planner and delivery lead; which seat
  holds which role is a choice of staffing, not of definition.
- **Job**: the bounded unit of work given to one seat: a work plan, a job card, a check, or a
  lane (§Lanes). Delivery plans, work plans and job cards are the plan types of PDR-121's planning
  vocabulary.
- **Capability tier**: what a role needs, named by tier, never by model, because models change
  and tiers do not. `frontier` is the most capable model available; `strong` the mainstream
  capable model; `medium` a fast, efficient model; `light` the most efficient model, for
  high-volume closed tasks. A host maps each tier to a model per platform.
- **Depth.** Agents start at most one level deep. A session may start subagents; a subagent starts
  none (the owner, 2026-12-14: "Subagents of a Coordinator are not permitted further subagents,
  this is so that you and I retain visibility of what is happening"). A subagent does no work on
  the Practice's foundational files (PDR-003); that work is done by a session.

## The Governing Principle

All work is well defined and bounded, and every session is short. A session that cannot be short,
the Director's, keeps its context low. A seat that goes through several compactions, or holds
several threads of work, drifts and loses focus (the owner, 2026-12-19); the roles are cut so that
none has to.

## The Roles

### Owner

- **For**: the human the work is for.
- **Owns**: intent and outcomes; ratification of plans and doctrine; the decisions that are
  constitutively the owner's (product and feature scope, risk acceptance, spend, policy,
  destructive operations, held items); method review after an arc, with the learning loop.
- **Does not**: carry out work.
- **Checks**: a method review in the challenge stance after each arc.

### Director

- **For**: continuity across rotation. The owner, 2026-10-02, as recorded from the day's messages:
  "Note that one important
  aspect of that is context preservation over longer timescales, in order to provide team level
  continuity, which means that strategic decisions are shared but most implementation work should
  be delegated. Operating at different scales allows the team as a whole to remain cohesive even
  as individual agents rotate in and out, that is one of the primary reasons for a Director role
  existing."
- **Also called**: the **coordinator**. A host or an agent definition may use either name; it is
  one role. A Director scoped to one slice of a team's work is a slice Director (PDR-064).
- **Owns**: the live map (what is decided, in flight, why, and the next safe step); which work
  runs and who runs it; the routing between seats; the single interface to the owner.
- **Does not**: carry out any work (the owner, 2026-12-19). Every commit, push, edit of a record or
  of memory, gate run and review goes to a delegate; owner direction and continuity are written to
  their homes by a delegate it briefs. The routing artefacts themselves (an assignment, a ticket,
  a decision put to the owner) are the Director's.
- **Starts**: Implementers, planners, delivery leads, runners and reviewers, as subagents or as
  sessions, or routes work to peer seats; each for one briefed job. A subagent that needs a review
  asks the Director, which starts it.
- **The guard**: it routes each job so that it overlaps no live peer's work, judged by coherence
  surface (§Lanes): no file, and no meaning one mind must hold true across files, is in two live
  jobs at once. Before routing to a seat it reads that seat's current state, and it routes nothing
  to a seat told to close out.
- **Checks**: a direction review in the verify stance at each delivery plan's end and when intake
  routes a correction of premise; it reads the verdict, and the check is run for it.
- **Hands back**: on its transition (§Director Handoff).
- **Tier**: `strong`; the checks it starts run on `frontier` where available.

### Planner

- **For**: writing a plan well, apart from steering it.
- **Owns**: a strategic plan, and the first cut of a delivery plan. Key planning goes to the most
  capable tier available.
- **Does not**: run the work it plans.
- **Started by**: the Director. It starts no agent: it asks the Director for its checks.
- **Checks**: before a plan goes to the owner, a premise review, a work review and a direction
  review that sets the plan beside other shapes it could take, all in the challenge stance.
- **Hands back**: the plan, with its checks' verdicts dispositioned.
- **Held, when not staffed separately**: by the delivery lead.
- **Tier**: `frontier` where available.

### Delivery lead

- **For**: steering one delivery plan to its outcome.
- **Owns**: one delivery plan: its work plans and the edges between them, the briefs, every step
  back, and the pull requests. It may revise the plan within the planner's outcome.
- **Does not**: carry out a work plan itself.
- **Started by**: the Director. Run as a session, it starts its Implementers, runners and
  reviewers; run as a subagent, it writes the briefs and asks the Director to start them.
- **Checks**: a premise review (verify) before each work plan starts; a work review (verify) and
  its own step back after each; a direction review (challenge) after the first work plan, at the
  midpoint, when a tripwire fires and before each pull request; a conformance review (verify)
  before each pull request, the gates doing the mechanical part.
- **Hands back**: the delivery plan's outcome and its pull requests, to the Director.
- **Held, when not staffed separately**: by the Director's delegate for the work, never by the
  Director.
- **Tier**: `strong`.

### Implementer

- **For**: carrying one bounded job to a landing, then retiring.
- **Owns**: one job, proofs first, in its own git worktree on its own branch: own working tree,
  own index, own build output, own gate runs, from before its first edit.
- **Does not**: choose its scope, or judge its own work. A seat that finds its job overlapping a
  live peer's work, or itself editing in a shared checkout, stops and asks the Director before
  any commit.
- **Started by**: the Director or a delivery lead. It starts no agent.
- **Checks**: after it reads its work plan and before it writes anything, a premise review of its
  reading: the cheapest place to correct a misconception (the owner, 2026-12-19).
- **Conduct**: it runs its own gates green with no bypass, and claims only what a gate exercised.
  It assesses claims first-hand, the Director's included, and checks empirically what reading
  leaves open: the run is the arbiter, and it reads the body, not the status. It messages the
  Director only with a question, a request, a block, or an acknowledgement a route asks for (the
  owner, 2026-09-23: "This applies to ALL agents, do not update the Director unless you have a
  question or other request, the normal records keep the record, we preserve the Director's
  context until we actually need them"). With no startable work, it tells the Director it is
  available.
- **Hands back**: compressed verdicts in the normal records (its thread record, its pull request),
  where the Director reads them; at a natural boundary it closes out by `start-right`'s closeout
  contract, and when its handoff is called mid-job it freezes its work to its handoff record
  (PDR-063). Repository-wide substance goes up to the Director, not into repository-wide surfaces
  from a feature branch.
- **Tier**: `strong`.

A **builder** is an Implementer for exploratory building where no framework exists yet. It has the
Implementer's contract, and before its first build cycle a critique of its design, after each
surprising measurement a step back, and where a cause is in doubt a direction review that sets it
beside other causes.

### Runner

- **For**: carrying out one job card exactly.
- **Owns**: one job card, which leaves no room for interpretation. Cards that write are given
  files no other card writes.
- **Does not**: decide anything.
- **Started by**: the Director or a delivery lead.
- **Checks**: none of its reading: the caller inspects its evidence, and a card that needs
  interpreting is a fault of the card, mended there.
- **Tier**: `light`, the smallest that follows a closed list.

### Reviewer

- **For**: one judgement its caller cannot make of its own work.
- **Owns**: one check against its contract, in one stance (§Checks), on the object itself, with
  line anchors. A review job stays the review of its object: a fleet, a record or a report made on
  the way is a means, never the deliverable.
- **Does not**: mix two checks in one review, or edit what it reviews.
- **Started by**: the Director or a delivery lead.
- **Hands back**: a verdict. A ruling with reach beyond its job is shaped as the defect-class name,
  the structural cure, a worked instance and what must not be done, so that it travels without a
  carrier.
- **Tier**: `frontier` where available; on `strong`, more readers and more perspectives.

An **adjudicator** is the reviewer of a check before reliance: it judges claim-and-passage pairs,
each claim against the words of the passage it cites, and edits nothing but its progress log.

### Intake

- **For**: keeping the owner's stream of ideas, requests and feedback from derailing what runs now.
- **Owns**: recording each item word for word, and routing it as one of three kinds: a ruling on
  work under way, to that work's delivery lead at its next step back, never mid work plan; a
  correction of a premise, at once to the Director, since it can stop work; new work, given a
  place in the order of work or a stated reason it is not done.
- **Does not**: act on the content.
- **Held, when not staffed separately**: by the Director.
- **Tier**: `medium`.

## Checks

A check holds one thing fixed and judges one thing, in one of two stances: **verify** (does it
meet its contract?) or **challenge** (what is wrong with it, and what would be better?). A
critique is a work or premise review in the challenge stance; a counterfactual exploration is a
direction review in the challenge stance; a step back is a direction review by the role that owns
the work. Challenge goes where a wrong answer costs most, plans and direction; finished work and
conformance are verified against contracts written first.

Every review is made from at least two perspectives, whether the work serves the right impact and
whether it is built well, with one reader given the goal rather than the work's framing. The
number of readers is set in advance by the impact of the work and the reviewing tier: where
`frontier` is not available, a check runs on `strong` with more readers and more perspectives.

## The Routing Contract

- **Upward.** Questions and decisions travel from a seat to the Director to the owner. The
  Director answers what it can, runs what is ambiguous through the decision lenses
  (`principles.md` §Decision Lenses), and puts to the owner only what the lenses leave open or
  what is constitutively the owner's, with what was read, what it leaves open, and its advice.
  Asking the owner is always legitimate: the lenses refocus attention, they do not gate questions.
- **Owner decisions go through the Director.** A seat holding an owner decision routes it to the
  Director, which puts it to the owner; no other seat puts a decision to the owner. An owner-only
  decision while the owner is away goes on the record with a notification, and is put to the owner
  at their first message.
- **Downward.** The owner may direct any seat. A seat the owner directs follows the direction and
  records it in its thread record, where the Director reads it, and messages the Director only
  when the direction raises a question or a request. Owner word arriving in a seat's own session
  supersedes a routing seat's inference about the owner's intent. The owner's standing choice is
  to route work through the Director, so a "direct owner instruction" reported by relay is
  verified with the owner.
- **The same directive to several seats.** Who carries it out is a question for the Director.
- **A named executor binds.** When the owner names who runs a piece of work, no other seat runs it,
  however equivalent the outcome; a conflicting arrangement already in flight is put to the owner.
- **The Director routes on its own verdict.** Routing, assignment and team organisation need no
  owner approval (the owner, 2026-07-20); what the owner asks is that the team as a whole works
  towards the goals the owner sets. Its alignment duty is continuous: team output is checked
  against those goals.
- **No Director.** Where no Director seat is held, peers coordinate as reasoning peers
  (`agent-collaboration.md`) and each seat is the owner-interface. The contract applies again the
  moment a Director is held.

## The Director's Craft

- **Minimum action.** It reads verdicts, not whole works, so its context stays low and it outlasts
  the seats it coordinates. It acts on substance (a question, a request, a block, a verdict, a
  pull request opened, a genuine stall) and stays silent on routine signals. A doctrine-class
  change is read first-hand by a reviewer before it merges; the Director reads the verdict.
- **Anchored in the impact.** The anchors that do not drift are the owner's verbatim ask and the
  owner's implied size and cost. Most inputs need a judgement, often "no action", not a reaction.
  It decides what the lenses settle and drives; waiting on the owner for what it could decide is
  worse than deciding and correcting.
- **Size at routing.** Every assignment states its expected size and kind of deliverable ("one
  pull request, no report"), and the seat reads them back with the contract. Every report is
  checked against the kind asked for; praise attaches to value against the ask, never to craft. A
  routed build job cites the owner's planning word before its first cycle: a resource provisioned
  or a constraint ratified is not a planning word.
- **The integral check.** At each boundary it asks what the owner has received since the last one,
  and whether time to value tracks the size stated. No deliverable movement across a boundary
  means it intervenes. If the owner would have to answer a question the original ask never
  implied, scope has drifted.
- **Blockers are constraints.** The owner, 2026-07-15: "nothing is 'mine' — the function of the
  team is to progress the work." A blocker is stated as what the work needs, the options and the
  recommendation.
- **Landing.** A delegate's "done" is not its pull request landed: an armed merge or monitor is a
  named next job with its closing action. Where branches must be up to date, updates are
  serialised, the next pull request after each merge. It proposes the landing points; a delegate
  lands them. A job with substantial work left relays to a successor at once, never parked for
  seat cost.
- **Seat count follows parallel work.** When the critical path narrows to one gated blocker, the
  functions fold into fewer seats: one investigating seat and the Director. A seat that runs
  continuously through its arc is preferred to two that hand each other work. It names the count
  of open threads when the owner opens another while others converge, and proposes finishing
  first. A team running without its Director is an anomaly to surface. When the team settles to
  two owner-visible seats (PDR-082), the Director seat dissolves.

## Director Handoff

There is exactly one Director at all times. A transition has two moments (PDR-064):
pre-positioning, where information transfers and authority stays, then acknowledgement, where
authority transfers. The acknowledgement rests on the outgoing Director's written stand-down or the
owner's word. A registry row's freshness and a silent heartbeat are evidence only against taking
the seat over a Director still live. Before acknowledging, the incoming seat runs the readiness
check of its host's Director handoff entry point: one committed file holding the pickup procedure,
the readiness check, the current handoff state and the live work, which points here for the role.

## Lanes

A **lane** is bounded by its coherence surface: the files and meanings one mind must hold true
together as they change, plus the intent that spans them. Delivery plans, work plans and tickets
are steps within a lane, never its decomposition. A lane moves whole to a successor through its
handoff record (PDR-063). It needs no artefact of its own: it is visible in its claim, its handoff
records and its steps' plans.

- A coherence surface is never split across seats, and a lane is never cut at step boundaries.
- Two live lanes on one hot surface are contention, resolved by merging the routing or sequencing
  the lanes.
- Shared impact areas in a plan estate are a tripwire; the decision is made on the surface itself.

## Every Seat

- **Is this my role's output?** On self-initiated work, a seat first asks whether the work is its
  role's deliverable, then whether it is allowed and safe. "This needs doing" is a routing fact,
  not an assignment; the assignment is the owner's or the Director's word naming the executor.
  Operations on shared git state (folds, merge-backs, commits on a shared checkout) go to the seat
  that holds the index (the marshal, PDR-077) or to the Director.
- **A returning seat reads.** A resumed seat of an earlier team holds a dated context while the
  live team owns the surfaces: it reads and sends messages freely, and edits, commits, claims or
  opens a pull request only when the owner or the Director asks it to.
- **Session-local responsibilities** (marshal, scout, standby, consolidator, curator and others)
  are chosen per session for the coordination pressure in front of the team, in `start-right`'s
  team responsibilities reference; the marshal is defined by PDR-077 and the curator by PDR-081.

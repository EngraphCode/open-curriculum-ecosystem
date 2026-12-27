---
name: oak-ticket-management
description: "Write and tidy tickets: one story each, links, milestones. Use to create, defer, order or link tickets, or before writing on another's issue or board. On the Engraph fork no ticket is made: this says where such work goes. Not for plans (plan)."
---

<!-- Generated from `.agent/skills/planning/ticket-management/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Ticket Management

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

Author and curate the ticket graph deliberately — scoping, relationships, milestone homes, and the standing curation sweep. Use when minting any ticket, deferring or sequencing work, wiring blockedBy chains, placing milestone homes, or when the graph has grown dense enough that only its authors can navigate it. The graph is authored, not endured. In a checkout of the Engraph fork, only the next two sections apply.

## No tickets on the Engraph fork

The Engraph fork (`origin` under `EngraphCode`) never uses Linear: no ticket is minted, moved or
pointed at there: the human engineer has ruled so. A connector that is present, or a habit from Oak's
line, is no reason to write one. That one is not signed in is not raised with the human engineer unless work that was
asked for needs it. Before you write on Oak's tracker, look in the instructions that this computer gives you
at the start for whether it is open to us, and then read [`references/oak-line-tickets.md`](../../../.agent/skills/planning/ticket-management/references/oak-line-tickets.md).
If you find no limits there for the organisation that this repository was forked from, take its systems as closed to you,
its public web pages apart, and ask.
What a skill sends to a ticket goes here instead:

| What the ticket would hold | Where it goes on the fork |
| --- | --- |
| A review finding that its pull request does not cure | In the plan that will do the work, as work, or as an issue with the role that will judge it. An older plan that still has a `## Review dispositions` section takes a dated row there. Where no plan owns the work, the thread record takes it. The reply on the thread names that place, and [PDR-140](../../../.agent/practice-core/decision-records/PDR-140-review-response-pricing.md) says which push carries it; for a route that comes after the ledger push of a records-class pull request, its clause 9(c) names another home, and the reply names that one |
| Work to be done later, such as a class D major version | The plan node that owns it, or a new sketch node where none does; its order is a `depends_on` edge |
| Dates, milestones, versions, delivery state, public deployment addresses, the record of a ratification | The lane's thread record. A plan under `.agent/plans/tiers/` states its own delivery state and holds the record of what was `agreed` |
| Anything internal | No file of this public repository. Give it to the coordinator, or to the owner where there is none |

## Somebody else's ticket

On a ticket, board or tracker that is somebody else's, set only links to our own tickets, and the status.
The description, the comments and the priority are theirs, and a field that is not on this list is not
written. Being right about the content is no leave to correct it. Do set the links and the status, or the
two boards stay cut off from each other.

- **Look at the field before the call.** An edit that is put back still stands in the log, as words that a
  colleague did not write. Reading is free, unless the instructions that this computer gives you at the start
  close that tracker to us, or say nothing about it and it belongs to the organisation that this repository was
  forked from.
- **Send what you have to say to the owner of the record,** and ask them to write it. The record decides
  whose it is, and not the dependency, the fix or a shared series of numbers.
- **Where the human engineer has set a limit for that place, it comes first,** and the stricter answer
  holds. This list allows nothing that such a limit forbids. The limits in force are in the
  instructions that this computer gives you at the start.
- **Mention or tag no person in a ticket without the human engineer's express request.** It notifies a colleague, and cannot
  be taken back. A permission holds for that one time.
- **Before you save to a document that has no merge,** such as one in Linear, read it as it is now, and send
  only your change, never the whole from your own last copy. Their edits were wiped so twice in one afternoon.

## The owner's ruling on the graph

Owner ruling (2026-07-27, verbatim): *"we need better scoping and better relationships between
tickets, that is a thing we do, not a thing that happens to us."* The ticket graph is an authored
artefact with the same care standard as code: scoped stories, explicit edges, named homes, and a
curation practice that keeps it navigable by someone who did not write it.

## Scoping — at mint time

- **One story per ticket.** The test is the same as small-PRs: a reviewer (or picker-upper) can
  hold the whole story at once. A ticket needing "and" twice in its title is usually two tickets.
- **Pointers, never specs**: carry the finding, its evidence
  home (PR thread, report, comment id), the cure SHAPE, and the decision moments — never
  co-designed implementation detail that will be stale at pickup.
- **Provenance and evidence ride the ticket**: who found it, where the first-hand evidence lives,
  and any owner words verbatim. A ticket whose evidence lives only in a chat transcript is
  unpickable.
- **Blocking posture is explicit** when a dated gate exists — the worked form: a
  "BLOCKS / DOES NOT BLOCK <gate>" header line in the description (instance: the Wednesday
  submission record on MCP-201..213).
- **An issue with no children is delivered by exactly one pull request,** which closes it with `Fixes`,
  `Closes` or `Resolves` in the tracker's form. One pull request may close several. Settle this before a
  branch exists, and the closing word before the pull request opens. An issue that needs a second one is
  broken down first: by repository, work inside a repository from work outside it, and deciding from
  building. Otherwise it is half done, and nobody can see which half.
- Milestone homes are
  PROPOSE-AND-AGREE with the owner, on a card that says in words what each ticket is about —
  never set unilaterally, never dangled.
  Three owner rulings from one milestone-reshape sitting (2026-07-26): "Milestones are not
  mine only, they require my agreement, you can suggest changes" — the guard bans unilateral
  changes, not proposals, and a proposal complements every ticket number with prose ("I
  don't know what MCP-121 is about … you need to complement ticket numbers with actual
  prose"); "we never leave work dangling, never" — moving work out of a window is legitimate
  only when it lands in a named milestone with a date and carriers, so "later" is a place,
  never a state; and control surfaces (allowlists, gates) are living capabilities, never
  freezes ("we want that ability to turn things on and off, not feature freeze, this isn't a
  CAB") — audit milestone names and descriptions for freeze vocabulary.

Milestones are simple and completable, and reflect changes visible outside the team; a theme
is a label, never a milestone (owner: "milestones should be simple and completable, and they
should reflect externally visible changes", and of themes, "we have labels for that").

## The repo holds the knowledge; the ticket holds the work

Owner ruling, 2026-07-31, verbatim substance: *"all long-term important
information from both runs is recorded in the repo, not just in tickets; the MCP
Linear project should only contain information relevant to the imminent
submissions; general work and knowledge stays in the repo."*

The split is by **lifetime and audience**, not by convenience:

- **Repo** — anything whose value outlives the ticket: doctrine, rationale,
  mechanisms, worked instances, evidence a successor needs. Its homes are the
  ordinary ones (ADR / PDR / rule / skill / governance doc / thread record).
- **Ticket** — the work item: scope, sequencing, blocking posture, and pointers
  into the repo homes above.

Two consequences that bite in practice. A **delivery-scoped project** (a
submission, a release) carries only what is relevant to that delivery; general
engineering knowledge that happens to be discovered inside it is re-homed to the
repo and the ticket keeps a pointer — a ticket is not a filing cabinet, and a
project scoped to a deadline is not an archive. And the ticket tracker is an
**external system**, so anything load-bearing that lives only there is outside
every repo continuity, review, and consolidation surface: if it matters after the
ticket closes, it is not recorded until it is in the repo.

This composes with § Scoping's *pointers, never specs* — same discipline, one
layer out: the ticket points at the evidence, and the evidence lives where it will
still be found.

## Relationships — edges are authored, not implied

- **Sequencing lives in blockedBy edges, not in description prose.** Deferred work is legitimate
  ONLY as an explicit chain (owner ruling 2026-07-26: deferrals need "explicit tickets and
  explicit sequencing for pick up"; worked instance: MCP-152 → MCP-214 (build) → MCP-215 (serve)).
  "Later" without an edge and a carrier is ignoring, not sequencing.
- **Every edge answers a question a picker-upper would ask**: what must be true before this
  starts (blockedBy), what waits on this (blocks), what shares its evidence base (relatedTo).
  Edges that merely cluster topics are noise — remove them.
- **A finding routed by the review-triage rule** ([`pr-lifecycle` Phase 4](../../../.agent/skills/change-custody/pr-lifecycle/references/phase-4-triage.md), state 3) mints its
  ticket at the moment of routing, with the thread reference in the ticket and the ticket
  reference in the closed thread — the pair is the audit trail.

Work that spans two projects carries a linked ticket in each (owner, 2026-07-29): the edge is
authored in both, so neither project's board hides the other half.

## Curation — the standing sweep

The graph decays without tending: blockers discharge silently, scopes drift, deferred chains
lose their carriers. Curation is a periodic, deliberate pass. The
Lead Coordinator or, where there is none, the one Coordinator that the others have agreed on,
says when it is due and gives it to a lane:

1. **Discharged blockers**: tickets whose blockedBy resolved — unblock explicitly and route or
   backlog deliberately.
2. **Stale scopes**: tickets whose described world has moved (superseded rulings, landed cures) —
   re-true the description (its Definition of Done only by the ceremony below) or close with the
   superseding pointer; a ticket steering a future
   reader wrong is worse than no ticket.
3. **Orphan edges and dangling deferred work**: chains whose carrier evaporated get re-carried or
   surfaced to the owner; dense subgraphs only their author can navigate get a one-paragraph map
   comment on the root ticket.
4. **Duplicates**: same finding from different reviewers converges on one ticket with the second
   source cited (worked instance: MCP-199 absorbing a duplicate finding without a new ticket).

A ticket a retired seat left In Progress is re-labelled at the next seat's spin-up, by the seat
that takes the work. It is not churned in between: a status changed with nobody working the
ticket is a false signal.

## Linear Platform Behaviours (operational facts, recorded 2026-07-31)

- **A closing keyword closes its ticket at the merge.** `References`, `Refs`,
  `Related` or a bare mention closes nothing: use one only for a parent or a
  related issue, and say which it is. A parent may have many pull requests, is
  closed by none of them, and closes with its last child; a childless ticket
  kept as a lasting record counts as a parent. Reopen
  a parent that a merge closed before its last child was done, or it silently
  reads Done.
- **A ticket's state is not the work's state.** After a merge that names a
  ticket, read the ticket's state against the work: a merge can close a
  ticket whose work is unfinished, and a ticket can read Done while the
  work it names has not started (two tickets, 2026-07-24 and 2026-07-25). Where
  they disagree, reopen the ticket with a comment saying why. Reopening
  keeps the contract the ticket holds; a new ticket would split it.
- **The Linear MCP connector refuses ticket writes whose payload carries
  internal planning detail and repo paths** (it treats a general Linear
  permission as insufficiently specific) — keep ticket bodies
  plain-language and pointer-shaped (which the plain-language discipline
  wants anyway), and carry internals in repo surfaces the ticket points at.

## Definition-of-Done Ceremony (owner discipline, MCP-356)

A ticket's Definition of Done changes only by PROPOSAL COMMENT followed by
owner ratification — never by direct edit. A DoD is the owner's acceptance
contract; editing it in place moves the goalposts invisibly. Propose the
change as a comment naming old text, new text, and reason; the owner's
ratifying reply licenses the edit.

## Routing Boundaries

- Owner decisions discovered during ticket work (milestone homes, blocking-posture confirmations,
  scope collisions with owner words) surface as cards at their action moment — the graph records
  the decision, it never makes it.
- This skill governs the GRAPH; the work inside a ticket is governed by its own lane's doctrine.

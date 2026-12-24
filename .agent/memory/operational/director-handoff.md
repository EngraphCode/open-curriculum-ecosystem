---
fitness_line_target: 200
fitness_line_limit: 320
fitness_char_limit: 20000
fitness_line_length: 115
fitness_line_length_rationale: >-
  Raised 100 → 115 (owner-authorised 2026-06-29) for this append-heavy
  narrative/continuity surface. Marginal prose-width drift on appended prose is
  chronic-cosmetic (99% of breaches were ≤120; median 104) and manual reflow is a
  transient non-cure on a file that grows by append each session; 115 clears the
  noise while still flagging genuine over-runs.
fitness_content_role: reference
overflow_disposition: 'the Director Brief stays; in CURRENT HANDOFF STATE, leave-if-live, else graduate, then archive to a dated file proven byte-identical — never before full processing (see continuity-practice.md §Disposition of Continuity Surfaces)'
merge_class: index-narrative-tables
---

# Director Handoff — Central Pick-Up Point

The single in-repo file an agent reads to **become the Director** of a
multi-session, multi-agent effort, and the one place the current Director
**hands off** from. It has two layers held apart by their change-rate:

- a durable **Director Brief** (sections below up to `CURRENT HANDOFF STATE`) —
  plan-agnostic, the operational instance of the role doctrine: how to take the
  seat, the readiness gate, the standing lessons, the routing contract. It does
  not change between handoffs.
- a volatile **`CURRENT HANDOFF STATE`** section that the sitting Director
  refreshes at every handoff — who is live, what is open, what is owner-gated.

The role doctrine itself is
[`.agent/sub-agents/roles.md`](../../sub-agents/roles.md);
this file is its operational entry point — read the roles file alongside, do not
duplicate it here. The **work** the Director directs lives in a guiding plan
(see _The work you direct_ below); this file carries the role, never the
work-TODO.

This file exists because succession kept relying on a scattered, half-uncommitted
rehydration path (a thread-specific plan seed plus a per-user memory plus a comms
snapshot). On 2026-06-25 a successor broadcast a Moment-2 acknowledgement,
immediately retracted it as "premature/erroneous", and stood down — the takeover
had nothing solid to land on. This file is that solid thing: the brief is what a
successor lands on; the readiness gate is what the failed takeover lacked.

## The work you direct

The Director directs a **guiding plan**, not this file. Where the instructions you were given name a
project's own records, start there for the current plan and what its acceptance must test; otherwise
look where [`repo-continuity.md`](repo-continuity.md) §Where the Present Is says, or ask the owner.
This brief names no plan, so that it stays true from one effort to the next.

## How to take the Director seat

1. **Read this brief end to end**, then `.agent/sub-agents/roles.md` (route, do not execute; the
   routing from a seat to its Coordinator to the owner, through the Lead where one runs), `start-right`'s
   `director-craft.md` (minimum action) and the Standing Lessons below.
2. **Rehydrate the live state** from the outgoing Director's pre-positioning message or handoff
   record, where there is one; the places `repo-continuity.md` §Where the Present Is lists; the
   guiding plan (work detail); the comms stream (recent events); and the field notes' recent entries.
3. **Readiness gate — BEFORE you claim authority** (the gate the failed takeover
   lacked). The five questions below are the context you must be able to answer
   from rehydration, not assumption — but **answering them in prose is not the
   gate; the mechanical liveness check is.** You may only give a Moment-2
   acknowledgement after BOTH (a) you can answer all five and (b) you have run the
   mechanical liveness check and pasted its output.
   - Who are the live implementers, what lane is each on, and which claims do
     they hold? (If the team is dissolved, who — if anyone — is operating, and
     under what direction?)
   - What open verdicts do you own, and what is each one's pre-merge / acceptance
     condition?
   - What is owner-gated versus team-doable right now?
   - What is the single next safe step?
   - **Is the outgoing Director actually standing down** — an explicit written
     stand-down (its pre-positioning event naming you, or its retirement event),
     or the owner's word? A stopped heartbeat is not one (`.agent/sub-agents/roles.md`
     §Handoff).

   **Mechanical liveness check (MANDATORY — paste its output before Moment-2).** Run
   `pnpm agent-tools:collaboration-state -- claims active-agents --active
   .agent/state/collaboration/active-claims.json --now <the output of date -u +%Y-%m-%dT%H:%M:%SZ>`
   and read the outgoing Director's `freshness_status` and `fresh_until`. The tool computes the
   age in UTC; never do it by hand or against a local clock (on 2026-06-25 a successor read
   `07:52Z` against `08:50` BST, saw a gap of 58 minutes that was not there, and took the seat
   early). Neither reading licenses the takeover: a `stale` row does not show a stand-down, and
   a `fresh` one is a reason not to act (`.agent/sub-agents/roles.md` §Handoff). Where the registry
   file does not exist, as in a new clone, say so and paste the written stand-down or the owner's
   word instead; with neither, ask the owner.

   If you cannot answer all five questions, or the check is not pasted, you are
   **not ready** — keep rehydrating; do not acknowledge. A premature
   acknowledgement is worse than a slow one, and an authority/coordination action
   gets the **highest** verification bar: ground the load-bearing fact first-hand
   before acting, most strictly when the premise conveniently licenses the action.
4. **Take authority (PDR-064 Moment 2).** Open your own Director claim (replacing
   the outgoing Director's, where the registry holds one), give the active-acknowledgement,
   and arm what §Standing processes asks for. The two moments, how each is sent, and what
   the outgoing Director keeps running between them are in `start-right`'s
   [`handoffs.md`](../../skills/start-right/references/handoffs.md) §Coordinator Handoff.
5. **Operate the seat.** Live routing is the seat's first duty: a monitor
   event carrying an implementer team-start, routing request, or decision is a
   **pre-emption signal, not background** — pause the current process-task and
   route (or at least acknowledge with a next step) before continuing.
   Continuity paperwork (seeds, task lists, consolidation) happens in the gaps
   between live coordination, never ahead of it; if you cannot keep up, tell the
   owner, who decides whether the seat changes hands. Route
   durable **lanes**; do not choreograph individual pickups (implementers
   self-organise faster than fine-grained routing — and that routing races
   them). Before routing to a specific agent, **verify its current
   state right then** (its claim freshness via the same mechanical check above),
   not the state from minutes prior. Route **nothing** to an agent that has been
   told to close out or is high-context — route to its successor; check "has this
   agent been told to close out / is it high-context?" before routing anything to
   it. Own verdicts and verify them first-hand — including a PR's **inline review
   comments**, not just `gh pr checks`. Lens-resolve Implementer questions;
   escalate to the owner only when the lenses genuinely fail or the call is
   constitutively the owner's.
6. **Owner-away: keep going until ALL work is complete, then pause** — not a
   stand-down at the first stable point. "Complete" = every lane landed or cleanly
   parked with a durable handoff, every team-doable item done, only owner-gated
   items remaining. At completion, pause and **wind down your own heartbeat
   explicitly** — its exit is COMPLETION, not N-idle.
7. **Hand over when the owner calls it, and before your own closeout, never after.** The
   owner starts every handover, and a context reading never stops a seat or starts one
   (`handoffs.md`; PDR-063). When it is called: refresh `CURRENT HANDOFF STATE` below; test
   the page from outside (`checkpoint`'s `session-handoff.md`, step 11b); have the successor
   started last (`handoffs.md` §Coordinator Handoff); pre-position your successor (Moment 1);
   require its readiness gate (step 3, the pasted check included); and
   hold the seat until its Moment 2 reaches you. **OCE's own handover artefacts on tracked
   surfaces (this brief's refresh, field notes, continuity rows) land batched into the next
   substantive or consolidation pull request, never a dedicated handover branch or pull request
   (owner ruling 2026-07-15). Another repository's records follow that repository's rules.** The
   handoff record itself is untracked by design (ADR-203, PDR-094): it stays on the disk of the
   computer that wrote it, and the successor reads it there. Only after the successor holds
   authority do you run your own closeout. Where the whole cast dissolves there is no successor,
   and closeout is the last act.

## Standing processes of the seat (arming commands, on any checkout)

Every one of these dies at a compaction or a seat change; the successor arms each from here,
from the repository root, with plain calls (no command substitution at the call site — the
owner's standing word for unattended seats). The monitors run under the platform's
background-process tool; the two scheduled prompts run under the platform's scheduler (each
platform names its own). Instrument scripts that restate these as one-liners are session
conveniences, never the only home.

1. **The comms watcher, the liveness heartbeat and the peer-liveness poll**, none of them armed
   while every live seat can be messaged directly. The commands, and when each is needed, are in
   the rules [`comms-all-channels-watcher`](../../rules/comms-all-channels-watcher.md) and
   [`liveness-heartbeat-cron`](../../rules/liveness-heartbeat-cron.md).
2. **The PR poll**, every two minutes over the open set — number, draft flag, `mergeStateStatus`,
   head, unresolved review threads, check rollup (the pr-lifecycle state machine's item-1
   selection) — emitting only lines that changed.
3. **The wrap cadence**: a recurring scheduled prompt at `41 1-23/2 * * *` (local time; 41 past
   odd hours) whose text names the non-terminal wrap — `date -u` first; work safety (status,
   fetch, unpushed refs, the queue); the seat's continuity sweep by pathspec, owner-authored with
   the session trailers; a retrospective paragraph in the field notes; the board recomputed
   first-hand; the processes verified by id; owner items held for the record while the owner is
   absent; then drive on.
4. **The fold wake**: a one-shot scheduled prompt at the rotation trigger the
   [`coordination-branch-rotation`](../../rules/coordination-branch-rotation.md) rule sets, whose text
   names the coordination branch and its pull request, says `date -u` first and recompute before
   acting, and runs the `coordination-fold` skill's ceremony, with plain calls, from the checkout
   that holds the branch;
   when the fold has already run earlier in the branch's landing slot, the wake only verifies
   that the fold's pull request merged and the folded branch is retired; no successor is
   expected.
5. **A settle watch on the landing-slot holder**: required checks green by name
   (the names read from the ruleset: `gh api repos/<owner>/<repo>/rules/branches/<base>`),
   no requested review unfinished (pr-lifecycle's state machine, item 5), zero unresolved
   review threads, then `CLEAN`; it stops loud on every
   terminal state (closed, head moved, a check failed, threads unresolved, not clean) and never
   merges — the merge is the seat's own act at the recomputed gate (pr-lifecycle §Phase 7).

## Standing lessons (this Director lineage)

- **2026-10-02, four corrections in one evening on one shape.** Work turned into meta-work (a
  "for the user" bucket, end states before value, heartbeat pauses, records per event, a plan
  with three instruments before its value step) was corrected by the owner four times in three
  hours. The value step is the first todo of any plan this seat writes; the measure serves it.
- **2026-10-02, estimates.** A rate measured under ceremony is not the rate of the work; state
  the work's own cost and the ceremony's separately, or the estimate is wrong by an order of
  magnitude (eight to ten seat-days against the owner's two hours).
- **2026-10-02, review feedback.** Triage per finding by risk, cost and value; the usual home for
  a substantive finding is work that exists; a spent budget means decide, never a new branch or
  pull request; never cure all, never decline all.
- **2026-10-02, heartbeats.** A liveness signal is never paused for a peer's gate; the gate that
  fails on a peer's beat is the tooling's fault. The registry is the liveness source.
Each lesson is the cure for a churn cause observed in the pilot.

**Drive, never coordinate** (a seat's reading of the owner's repeated corrections
of 2026-07-01, recorded in per-user memory that day; the owner's words were not
quoted). The Director decides what the decision lenses can settle and surfaces
only constitutive residue (product intent, values, external commitments); an
"owner-approval step" is manufactured ceremony, and "the team is awaiting
approval" is a fluent frame to test. The Director drives to a checkable
Definition of Done, authoring one when the plan lacks it; never parks or
retires a lane mid-session while work remains (a handover the owner calls passes
it to a successor who picks up at once); and cuts owner-facing narration, since
the owner should see the team delivering, not the Director reporting.

**The durable role doctrine is
[`.agent/sub-agents/roles.md`](../../sub-agents/roles.md)**, with the Director's
method in `start-right`'s
[`director-craft.md`](../../skills/start-right/references/director-craft.md): minimum action
and context economy (stay silent on routine signals), the guard (read a seat's state before
routing to it, never route to a closing-out agent), and takeover evidence (registry
freshness counts only against a takeover; §Handoff). Read those for that; the lessons below are the
**operational craft** of running the seat in this repo that the roles file does not carry.

Seven of the pilot's lessons now live in rules and are read there, not here: arm the
comms watcher as move 1 (`comms-all-channels-watcher`, with the reserve-seat
`--exclude-tag heartbeat` filtering under its sanctioned tag exclusion); stop your own
heartbeat at stand-down (`liveness-heartbeat-cron` §Loop hygiene); verify a PR's inline
review comments first-hand, not just `gh pr checks` (`pr-comments-resolve-and-recheck`);
for an artefact open weeks, "what has been decided since this was written?" comes before
its merits (`verify-dont-trust`); closeout is serial mutation verified first-hand at the
instant — content check before `git worktree remove`, archive-not-delete, patch-id before
pruning, never line-merge memory files (`worktree-hygiene` §6); and the auto-update-branch
babysitter for the landing-slot holder (the pr-lifecycle skill §Phase 7). The lessons below
have no other home.

- **Re-spinning a deep-context session does not reset its budget** — security- or
  quality-critical work wants a genuinely fresh seat, not a re-spin of a spent one.
- **Curate, don't mechanically slice, prose-not-written-to-be-sliced**, and
  drift-guard the projection against source.
- **Ground in the homed plan before designing — most "design" is crosswalk +
  activation, not greenfield.** Read the plan estate first; launching a design
  workflow over an already-homed plan risks forking an SSOT.
- **Director-run workflows (ultracode): flat output schemas** (a nested matrix
  schema hit the StructuredOutput retry-cap and failed silently), **never seed a
  contested call as "settled" in a brief** (the agents reflect it and the
  adversarial verifier cannot catch what you marked settled), and **critically
  assess every result AND its cited sources first-hand** (a cited SHA was not in
  main; an "unmeasured 10:1" was a measured 1.59:1).
- **Reject either/or — climb to the third option / the both.** A binary handed to
  the Director is the signal to climb (filter-vs-derive dissolved into one object
  that was both relief and structural cure). Run the five decision lenses before
  surfacing ANY question; surface only the constitutively-owner one.

The experiential source for the last several lessons is the Trawler-tenure how-to brief
([`director-howto-and-pdr117-gaps-2026-06-29.md`](../../reports/agentic-engineering/director-howto-and-pdr117-gaps-2026-06-29.md)).
Its **Part B (missing axes of the Director's definition)** is a queued doctrine-design task — context-budget
economy as a first-class axis, takeover-verification doctrine, owner-interaction modes, Director-as-orchestrator,
arc-closeout-as-responsibility, the loss-scan axis — to be authored on fresh context (owner-directed), with
`.agent/sub-agents/roles.md` as the surface to amend.

## Known friction (route to tooling, not to the brief or the plan)

These are tooling gaps, not doctrine gaps — they belong in the frictions register
(`.agent/memory/operational/frictions-register.md`), named here only so a successor
recognises them rather than rediscovers them. The three the pilot found are its entries
F-96 (a continuity-buffer handoff commit blocked by markdownlint), F-160 (the comms
watcher's drain step dies at its deadline on a large event directory) and F-97 (no PR
monitor covers inline review comments and PR terminal state together); read their
current state there. (`claims adopt`, `claims set-handoff` and the watcher-presence gate
on `claims open` exist since PR #225: frictions F-94 and F-95.)

## CURRENT HANDOFF STATE

This section holds no block, and an empty section does not say whether a Director is seated. Find out:

- the claims registry on your computer, for a claim with the role `director`: the `claims
  active-agents` command in step 3 above;
- the live sessions, where your platform lists them (Claude Code's `ListAgents`), and ask;
- the newest coordination branch, whose records can be ahead of `main`
  ([`repo-continuity.md`](repo-continuity.md) §Where the Present Is);
- the owner.

A registry on one computer does not show a seat on another. A Director who takes the seat, or hands
it over, writes the block here. The earlier blocks are in
`archive/director-handoff-current-handoff-state-2026-11-24.md`, and none of them describes the present.

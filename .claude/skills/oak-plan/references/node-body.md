# Plan: what a plan's body defines

Part of [the `plan` skill](../SKILL.md). Read this before writing or revising the body of a `*.plan.md` node. Also when slicing its work at pickup, and when a fresh session is to implement it.

## Body Requirements

Every non-trivial `*.plan.md` delivery node MUST define the parts below, except where one is
marked optional. A strategic node or a runbook has the parts its
[template](../../../../.agent/plans/templates/README.md) gives it; part 2 binds it too, and where it is
non-trivial those parts say what its end goal, mechanism and means are
([PDR-018](../../../../.agent/practice-core/decision-records/PDR-018-planning-discipline.md)), with no
added section and, in a strategic node, no list of work items. A plan under
`.agent/plans/tiers/` has the fields and headings that the shapes in
`.agent/ontologies/planning/` give its tier, and no others, so it has no
`## Review dispositions` section.

1. **Goal** — the user-impact outcome sought.
2. **User groups and value** — the groups who will experience or consume
   the outcome (end users — including deliberately proxy ones with an
   honest claim boundary, stakeholders and audiences, developers and
   agents, operators), and for each group the value provided, stated in
   experience terms. Where genuinely nobody experiences the outcome
   directly, say so in one line and name where the value routes. Pure
   innovation is often not meeting a pre-existing need, so proving a pre-existing need in advance is not required where
   the work's purpose is to reveal possibility: declared offered or
   hypothesised value (possibility, comprehension, inspiration) with an
   honest claim boundary satisfies this requirement (owner ruling,
   2026-08-31; worked instance: the semantic-search-showcase plan, whose
   first sketch met every then-current requirement while missing its
   users). Falsifier: if this section fills with interchangeable
   boilerplate rather than decision-bearing content, the requirement has
   become ceremony and must be reshaped, not deleted silently.
3. **Mechanism** — why the named means produce that outcome.
4. **What this change makes untrue** (plans authored from 2026-12-22) — see the template.
5. **Acceptance criteria, each with a proof** — outcome-measuring, not
   activity-measuring, and each proof typed (`repo-safe` for
   test/CI-provable, citing the instrument; `owner-held` for a state
   the repository cannot attest — an external console, dashboard or
   service — naming who verifies it, the owner or a seat reading that
   system at the owner's word, and where the dated observation is
   recorded; the schema's definition governs).
6. **Out of scope** — what the plan explicitly will not do (YAGNI).
7. **Todos** (optional to write; reading the ledger, below, is not) — sliced at pickup by the implementer, each slice a
   single-story PR within its round budget
   ([PDR-132](../../../../.agent/practice-core/decision-records/PDR-132-changeset-health-round-budgets-bind-at-authoring-time.md):
   round budgets bind at authoring time; slicing at plan time is free,
   slicing at the first over-budget review round is the measured
   expensive path). Two budgets, distinct and neither restated here: PDR-132's
   round budget, which a slice must be stateable within, and PDR-140's
   settlement-push budget, which the pull request's description declares at
   PR-open and the review cost gate reads and enforces at the push, where the
   estate carries that gate (OCE's `agent-tools review-cost`, 2026-09-12).
   The plan's estimate is coarse by
   design — a slice that would need more than the declared default is a slice
   to split, not a larger number. A delivery node is one step of a lane, never
   the lane: a node reframed as "the lane's design step" authors the per-step
   nodes rather than absorbing them. Slicing at pickup CONSUMES the plan's disposition
   ledger
   ([PDR-140](../../../../.agent/practice-core/decision-records/PDR-140-review-response-pricing.md)):
   the canonical ledger surface is a `## Review dispositions` section
   in the plan file itself — one dated row per routed finding, naming
   the source PR, the finding in one line, and the routing rationale —
   with the plan's linked ticket as the carrier only when the ticket
   exists and the disposition says so. At pickup the implementer
   enumerates that section (and the named ticket, when cited), reading
   and dispositioning every row before implementation begins; an
   absent section means an empty ledger, never an unchecked one.

Plans are public-repository artefacts: **mechanism only**. Anything
internal — dates, vendor detail, organisational specifics — rides the
linked ticket, never the plan body. On the Engraph fork, what goes to
Linear or a ticket goes where
[`ticket-management`](../../../../.agent/skills/planning/ticket-management/SKILL-CANONICAL.md#no-tickets-on-the-engraph-fork) says.

A plan that a FRESH session must implement is a self-contained repo
artefact, never a chat artefact (owner ruling 2026-09-01, verbatim: "it
must be copied to the repo, so a fresh session can implement it, that
means it needs to be self contained and not rely on hidden context"):
mechanism, exact files, tests, any registry ceremony, sequence and proofs
in the node; dates, versions and deployment URLs on the ticket; the
seat-facing state (branch, worktree, uncommitted edits) on the thread
record — three homes, no hidden context.

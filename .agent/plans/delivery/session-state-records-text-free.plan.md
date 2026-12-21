---
id: session-state-records-text-free
node_type: delivery
name: "Session-state records with no free text, owned by a session"
overview: "Make heartbeats, claims, commit-queue entries and watcher files pure typed state owned by a session, with the state of work derived from git and GitHub and a retention that ends with the session."
status: sketch
ratified_by: null
ratified_date: null
ratified_where: null
serves: coordination-substrate
impact_areas:
  - practice-and-estate
tickets: []
depends_on: []
last_updated: 2026-12-21
---

# Session-state records with no free text, owned by a session

The owner's point 3 and his requirements of 2026-12-21, designed in §9 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md), which this
node carries out. Its §9 table gives the fate of every string field.

## Goal

No session-state record can hold free text or a description of work; each belongs to a session;
the state of work is derived from git and GitHub as one of the five states when a tool needs it;
nothing is recorded as complete or safe below a draft pull request; and a record dies with its
session.

## User groups and value

- Every agent: knowledge can no longer be parked where no one reads it, and a claim cannot call
  uncommitted work complete.
- The owner: "safe" has one checkable meaning.

## Mechanism

1. First pull request, red-first: the three schemas of design §9, `closed-claims.schema.json` retired, and a new watcher schema; a test
   that walks every schema and fails on a string with no enum, constant, closed-set pattern or
   format; the CLI writers and `state-io-write-validators.ts` refusing anything else; the close
   command deriving the state of work and refusing to close in the first three states; the
   session-start sweep removing records of ended sessions; the closed-claims archive retired.
2. Second pull request: the rules, skills, conventions page, state README, ADR-199, PDR-094,
   PDR-078 and ADR-186 listed in design §9, in one change.

## Acceptance criteria (each with a proof — required)

1. The schema walk test fails on any free string. Proof: `repo-safe`, the unit test.
2. Closing a session with uncommitted, unpushed or pull-request-less work is refused. Proof:
   `repo-safe`, an integration test against a temporary repository.
3. A record of an ended session is removed by the next session start's sweep. Proof:
   `repo-safe`, an integration test.
4. Both pull requests are merged. Proof: `repo-safe`, the merge commits.

## Todos (optional; proofs on todos optional)

- Two pull requests, round budget 2 each. 300k tokens, tripwire 600k.

## Out of scope

- The comms stream's narrative and directed events, which keep their text.

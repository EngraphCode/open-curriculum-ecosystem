---
id: session-state-records-text-free
node_type: delivery
name: "Session-state records with no free text, owned by a session"
overview: "Make heartbeats, claims, commit-queue entries and watcher files pure typed state owned by a session, with the state of work derived from git and GitHub, a retention that ends with the session, and the role and events ontologies held as structured data in the Practice's folders."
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

The owner's point 3 and his requirements and rulings of 2026-12-21, designed in §9 of the design,
[`local-state-lesson-extraction-design-2026-12-21.md`](../../reports/agentic-engineering/local-state-lesson-extraction-design-2026-12-21.md), which this
node carries out. Its §9 table gives the fate of every string field. Not among the three steps
the owner approved on 2026-12-21: he decides it once those report their measured costs (design §7,
Order).

## Goal

No session-state record can hold free text or a description of work; each belongs to a session;
the state of work is derived from git and GitHub as one of the five states when a tool needs it;
nothing is recorded as complete or safe below a draft pull request; a session's records end with
the session; and the role and events ontologies are structured data in the Practice's folders,
the events taking their role values from the roles by reference.

## User groups and value

- Every agent: knowledge can no longer be parked where no one reads it, and a claim cannot call
  uncommitted work complete.
- The owner: "safe" has one checkable meaning, and a role is defined once.

## Mechanism

1. **The five states.** The owner agreed the reading on 2026-12-21: exactly five states
   (`uncommitted`, `committed-not-pushed`, `pushed-no-pr`, `draft-pr`, `open-pr`), with no other;
   a session with no work has no work state; a merged or closed pull request ends the record.
2. **Retention.** A session's records end with the session. A record whose session is not live is
   removed by the same ordinary means as any other record, however its session ended; there is no
   separate mechanism for it.
3. **The claim's `role`.** A closed list: the roles defined in `.agent/sub-agents/roles.md` (the
   owner, 2026-12-21). Its one reader today, found by a search of `agent-tools/src` on
   2026-12-21, is the status line (`agent-tools/src/claude/statusline-session-shape.ts`), which
   shows the session's own role and marks a team as directed when any fresh claim's `role` is
   exactly `director`; `cli-claim-commands.ts` writes it from `claims open --role`. Both move to
   the closed list.
4. **The two ontologies, as structured data in the Practice's folders** (the owner: "that becomes
   a link between the role ontology and the events ontology, both of which must live in the
   Practice folders"; and "all schemas and ontologies must be structured data"). Requirements:
   - The roles are defined in a structured data file in the Practice's folders, which the events'
     schemas reference for their role values, and from which the prose of `roles.md` is derived or
     against which it is checked, so there is one definition. Which of the two is this node's own
     design. "By reference, defined once" is the Coordinator's reading of "a link", for the owner
     to correct.
   - The events ontology (the event, claim and record schemas) lives today in
     `agent-tools/src/collaboration-state/schemas/`, read by `collaboration-json-validation.ts`.
     They are already structured data in form (JSON Schema files, draft 2020-12). OCE's definition
     puts the Practice's substantive content in `.agent/` (`.agent/practice-core/practice.md`,
     §Tooling) and its tooling in `agent-tools/` (`.agent/README.md`), so re-homing the schemas
     under `.agent/`, with the code then reading them there, is this node's work. The move is not
     designed here.
   - `roles.md` is a Practice Core member (`.agent/practice-core/index.md`). PDR-003 does not name
     it; its foundational set ends with "any directive document that operates at the same
     authoritative layer", and the design reads `roles.md` as at that layer, so the change to it is
     made by a session, not a subagent.
5. **First pull request**, red-first: the three schemas of design §9, `closed-claims.schema.json`
   retired, and a new watcher schema; a test that walks every schema and fails on a string with no
   enum, constant, closed-set pattern or format; the CLI writers and `state-io-write-validators.ts`
   refusing anything else; the close command deriving the state of work and refusing to close in
   the first three states; the closed-claims archive retired.
6. **Second pull request**: the rules, skills, conventions page, state README, ADR-199, PDR-094,
   PDR-078 and ADR-186 listed in design §9, in one change.
7. The structured role ontology, the reference from the events' schemas and the re-homing of the
   schemas, in the pull requests this node's design gives them.

## Acceptance criteria (each with a proof — required)

1. The schema walk test fails on any free string. Proof: `repo-safe`, the unit test.
2. Closing a session with uncommitted, unpushed or pull-request-less work is refused. Proof:
   `repo-safe`, an integration test against a temporary repository.
3. A record whose session is not live is removed by the same path as any other, with no branch on
   how the session ended. Proof: `repo-safe`, an integration test.
4. The claim's `role` accepts only the roles of the structured role ontology, taken by reference,
   and the status line reads the closed list. Proof: `repo-safe`, the schema and unit tests.
5. The role and events ontologies are structured data files in the Practice's folders, and the
   code reads them there. Proof: `repo-safe`, the tree and CI at merge.
6. Every pull request is merged. Proof: `repo-safe`, the merge commits.

## Todos (optional; proofs on todos optional)

- Two pull requests for the records, round budget 2 each: 300k tokens, tripwire 600k. The role
  ontology and the re-homing of the schemas are not re-priced here: they are priced when this
  node's own design gives them their pull requests.

## Out of scope

- The comms stream's narrative and directed events, which keep their text.

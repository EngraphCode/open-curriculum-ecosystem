# Graduate: steps 1 to 3, documentation, plans and the sweep of ephemeral surfaces

Part of [the `graduate` skill](../SKILL.md). Read this at steps 1, 2 and 3, before the first act on
documentation, plans or ephemeral surfaces; and when a plan is completed, archived, narrowed or superseded.

**Nothing that must be known stands only in a plan.** A plan that has ended keeps its file, as the record of what was
done. Before a plan is marked complete or archived, move all its documentation to permanent homes.

1. **Verify that documentation is current.**
   - Decisions, system behaviour and technical reference stand in ADRs, `docs/`, READMEs or TSDoc. A plan holds only
     status, next steps, execution instructions and links: move out of active and recently completed plans whatever says
     how things work.
   - When a workflow surface was renamed, sweep milestones, roadmaps, active, current and future plans, templates and
     platform memory for the old term.
   - Read the platform's own plans too (such as `~/.claude/plans/`), at the first consolidation after they are written,
     since a platform may prune them by age. Take what they hold to the canonical plan or a permanent doc.
   - **At every dedicated pass** (the owner's direction), check two signals. Neither publishes anything.
     - Is the newest `oak-ecosystem-progress-*` report in `.agent/reports/` materially stale against what has shipped?
       Then draft a successor for the owner's approval.
     - Have the onboarding entry paths changed materially since the last persona-simulation evidence
       (`.agent/plans-backlog-2026-07/developer-experience/active/onboarding-simulations-public-alpha-readiness.md`,
       which is only read)? Then record in the field notes that a rerun is recommended.
2. **Bring every plan's state up to date.**
   - Read every surface that advertises plan state: frontmatter status, narrative status, next steps, current-state
     notes, roadmap and parent tables, READMEs. No two may differ when the pass ends, and the record names the surfaces
     swept.
   - After an archive or a deletion, sweep for plan paths that should now point into `archive/`, and for deleted
     platform-plan paths that should point at what they delivered.
   - Sweep for orders as well as links: a plan that tells somebody to edit a deleted file orders the impossible, and a
     search for links does not find it.
3. **Sweep the ephemeral surfaces, and home what is settled** by the [homing
   methodology](../../../../.agent/memory/operational/ephemeral-to-permanent-homing.md). Everything goes to a permanent home
   or, if it is not useful, is removed. Never delete in silence without homing.
   - **Capture surfaces:** `.agent/memory/active/field-notes.md`, prompt artefacts.
   - **Comms events, always:** `.agent/state/collaboration/comms/` and the generated `shared-comms-log.md`. They are not
     in version control (ADR-199, PDR-094), so nothing else holds them. Extract the owner's directions, surprises
     between agents, tooling friction, decision timelines, PDR-066 failure-mode and behaviour-note events, and
     coordination cures, each to the smallest fitting home. Remove or archive an event only at step 3a
     ([`step-3a.md`](step-3a.md)).
   - **The owner's words:** those said in the owner's own chat reach the handoff and thread records, and the comms
     stream only where a seat mirrors them. Read those records for them before you size a pass on comms alone.
   - **Plans,** as in step 1.
   - **Platform memory, Claude and Codex at least:** `~/.claude/projects/<project>/memory/` (`MEMORY.md` and its
     entries); `~/.codex/memories/`, `~/.codex/history.jsonl`, `~/.codex/archived_sessions/`; another harness's own,
     where present. Name each absent or unreadable surface (`not present`), and never skip it in silence or invent a
     path. What is of use across platforms goes to the field notes, or straight to its home if stable.
     - Such a memory is a buffer on the way to the repository. The look ends in a named place there, or in "nothing" with
       its reason. Never claim a look that was not made.
     - First the text stands in its home; then the entry is marked with that place and keeps its words; then its line
       leaves the index. Old lines of entries that have moved go too.
     - The folder is shared by every session on the computer: write your own dated block, resume from yours and not from
       the latest, and never rewrite another's.
     - A lasting note gives no state that will change as a fact: it says where the state stands, and to read it again.
     - At a session's start only your own platform's memory is read. The same thing in a second platform's memory is due to
       move.
     - Craft for one platform may stay. Facts about the person go to the operator's profile.
   - **Entry points:** `CLAUDE.md`, `AGENTS.md`, `skills.md` and their like, swept again after `session-handoff`.

## Plan supersession discipline

This section is for `*.plan.md` nodes. A plan under `.agent/plans/tiers/` is replaced and keeps no map: git holds the
old text.

When a `*.plan.md` node is narrowed, reframed or superseded, the same change set MUST also land a mapping. For every
dropped scope item it records:

1. **Item moved:** the verbatim frontmatter id or section heading.
2. **New owner plan:** the path of the plan that now owns the scope.
3. **Acceptance lane:** the named todo or section there.
4. **Rationale for move:** one sentence.

The mapping is an appendix on the plan that was narrowed, reframed or superseded, **never a standalone plan**. That plan
keeps its place; a superseded node also names its successor in `superseded_by`
([`plan-node-schema.md`](../../../../.agent/plans/plan-node-schema.md)).

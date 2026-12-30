# Graduate: steps 7c and 7d, the thread-register and collaboration-state audits

Part of [the `graduate` skill](../SKILL.md). Read this at steps 7c and 7d, when auditing the thread register,
or claims, conversations and escalations.

**7c. Audit thread-register freshness.** <a id="thread-register-freshness"></a> (PDR-029.) Walk all six checks; none is
skipped in silence. A script reads the source and makes the lists, dates and ages: never make them by eye, and use no
platform-specific tooling. Look for the script in [`.agent/scratchpad/`](../../../../.agent/scratchpad/README.md); write it if
none is there, and keep it if it is useful again. You judge what each finding means. The sources are `§ Active threads`
and `§ Paused Threads` in [`repo-continuity.md`](../../../../.agent/memory/operational/repo-continuity.md#active-threads), and
the records under [`threads/`](../../../../.agent/memory/operational/threads/).

1. **Stale `last_session`:** on an active thread, an identity row whose `last_session` is more than 14 days old.
2. **Orphan threads:** an active thread whose `Participating agent identities` table is empty.
3. **Missing fields:** a row without `agent_name`, `id` (an older row may lack one), `platform`, `model`,
   `session_id_prefix`, `role`, `first_session` or `last_session` (PDR-027).
4. **Duplicate rows:** two rows of one thread with the same `(agent_name, id)`, or the same
   `(agent_name, session_id_prefix)` where they have no `id`. They should be one row.
5. **Tables against files,** by name and in both directions: each active thread's record stands at its declared path
   (`threads/<slug>.next-session.md`), each paused one under `threads/paused/`. Flag too any record or row that calls
   its thread retired while it sits in a live folder or table.
6. **Retired records:** a `*.next-session.md` in neither table is retired, and must open with a [retirement
   banner](../../../../.agent/memory/operational/threads/README.md#retirement-banner-convention). Without one it reads as live,
   so add the banner in the same consolidation.

The audit changes nothing but that banner. Write every find in the session's own record, one line each:
`[thread-slug-or-path]: <observed state> (<what the rule says it should be>)`. The owner is given no list of them. What
only the owner can decide goes to them on a card as it is found, and is not gathered there, as `.agent/skills/start-right/references/putting-a-question.md` says.

**7d. Audit collaboration state.** <a id="stale-claim-audit"></a> Report the live state before you archive anything.
Here too, to report a thing is to write it in the session's own record, and what only the owner can decide goes on a
card. Findings are informational unless the state is malformed. `<path>` is the absolute path of
`.agent/state/collaboration/active-claims.json` in the primary checkout, and the time is read from the clock.

1. **Active claims:** `pnpm agent-tools:collaboration-state claims status --active <path>`. It works out each claim's
   `fresh_until` and `freshness_status`: never do so yourself. Report id, thread, agent, fresh or stale, and the number
   of areas.
2. **Stale claims:**
   `pnpm agent-tools:collaboration-state claims archive-stale --active <path> --now <iso> --platform <platform> --model <model>`
   moves them to `closed-claims.archive.json`. Never move one by hand, and never delete one: other records cite its id.
3. **Fresh but quiet:** a claim whose agent has no `last_session` update in the thread record since `claimed_at`. It may
   be a crash. Report it; it blocks nobody, and the next stale pass cleans up.
4. **Recent closures:** report each with its kind. `explicit` is a session's own; `owner_forced` cites the owner's
   direction as evidence.
5. **Conversations,** `.agent/state/collaboration/conversations/*.json`, ages by script. Report each thread. An open one
   whose latest entry is more than 7 days old is stale: report that too, as no blocker. In open conversations only: a
   `decision_request` with no later `decision` or `resolution` is an unresolved decision.
6. **Sidebars,** in open conversations only, by `sidebar_id`: stale when the latest entry is no `sidebar_resolution` and
   the latest request's `expires_at` has passed. Report it, and never close it yourself: whether
   it is closed is the owner's to decide.
7. **Joint decisions,** in open conversations only, by `joint_decision_id`: overdue with no acknowledgement after
   `ack_due_at`; malformed when `complete` without evidence, or when a `role_handoff` lacks `handoff_to`, or lacks both
   evidence and `next_action`. An unacknowledged proposal is no settled commitment.
8. **Escalations,** `.agent/state/collaboration/escalations/*.json`: each cites `conversation_id` and
   `originating_entry_id`; a closed one also cites `resolution_conversation_entry_id`, and that entry is the decision.
   The escalation file is only the live case.
9. **Evidence bundles:** a non-trivial protocol claim in a plan, claim or decision thread names its statement, class,
   evidence, verification status, and next action or owner. Report what is missing.
10. **Schemas:** `pnpm --filter @oaknational/agent-tools validate-collaboration-state`. It checks every claims,
    conversation and escalation file against its schema, names each invalid one, and exits 1. Report those as malformed. It
    reads the claims at the coordination home, and the conversations and escalations in the checkout it is run in.

A finding that affects another thread's next safe step also goes to `repo-continuity.md § Active threads`.

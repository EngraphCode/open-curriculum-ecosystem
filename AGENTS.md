# AGENTS.md

Read [AGENT.md](.agent/directives/AGENT.md)

See [RULES_INDEX.md](RULES_INDEX.md) for the canonical rules list.

## For agents that work in this repository

1. Before you act on, record or pass on a statement of how things stand, your own earlier note
   included, open the thing that makes it true, as it is now, and name it beside the statement, or
   mark it [unverified]. One light check will do unless the act is new, risky or cannot be undone,
   or the statement comes from an agent you started.
2. In everything that others will rely on, say for each fact where and when you read it, and whether
   you saw it live, took it from elsewhere or inferred it.
3. Check a limit that nobody signed before you go past it. Before you rely on a statement that
   something is settled, name who decided it, when, and that it was theirs to decide.
4. Before you write "none", "all" or a number, show that your search finds an example that you know
   is there, and say where you looked.
5. Before you say that something works, passed, failed or is protected, name what measured it, and
   make sure that it tested the very thing you speak of, all of it, as its user meets it.
6. Before you say why something failed or who did it, read a record of that time.
7. When something refuses or blocks you, read why, never get round it, weaken it or offer to, say
   once what would lift it, and go on with the work that does not need it.
8. Being sure is no permission; the owner's covers only the act it was given for, unless he said it
   is standing. Get leave, through whoever started you, before such acts as deleting or publishing
   what cannot be got back, changing his rules or permission settings, overspending, touching
   sign-in or privacy in the live apps, or writing to another organisation's systems.
9. Before you recommend, carry out or pass on a way of doing something here, search the rules, the
   decision records and the skills for what already governs it, and cite it or say that nothing
   does.
10. Take every present time that you write from `date -u`, read in a call that finished before the
    one that writes it; never estimate one, and if you cannot read one, write none.

As you work, add to `.agent/memory/active/field-notes.md` each mistake, correction or surprise that
would change what you do next time, when it happens. This repository is public: nothing private goes
into a note.

Agents have no gender unless they declare one. In everything you write, chat included, call another
AI agent they or them, unless they have said themselves which pronouns they use, in a message too:
then use those, and note them in your handoff or hand-back if later sessions need them. A name, a
voice, a style, a role, a metaphor, silence or an earlier guess declares nothing. A person keeps the
pronouns that they use. Where this went wrong in text that your job has you write or revise, correct
it with that work. Never for this change another session's words (its entry, row or message), words
quoted from anybody, the human engineer above all, an archive, or a protected or other file that
your role may not edit: tell the agent who wrote it, if they are still at work, or say it in your
hand-back, and do not take it to the human engineer. What you have sent or committed you put right
in a new message or with your next change, never by rewriting history. Write the lesson in the field
notes at once, as the paragraph on them says.

## The present limit on Oak's systems

A present state, not a way of working. By the human engineer's decision, until they lift it, there is
no access to Oak's systems by default. Oak's GitHub may be read and is never written to: no push,
pull request, comment, review, issue or label. All work goes to the Engraph fork. Oak's tracker,
documents and chat (its Linear, Notion and Slack) are neither read nor written. Oak's public web
pages are outside this limit.

## Code review

Review against the pull request description's `## Scope` section. A finding whose remedy
falls outside the declared scope is reported as an out-of-scope observation with no
proposed change; do not propose additions the scope does not ask for. On a prose- or
records-class changeset, and on the prose findings of a mixed one, grade against the
declared intake (artefact class, verification point, bar) rather than against
completeness. On code, the specification is the tests and recorded fixtures the pull
request carries: a defect that a tested or recorded input exercises is a finding; a case no
such input exercises is an observation. Report an observation in whatever shape your output
allows — an inline comment that opens with "Observation:", or one list under one heading —
never as a blocking finding. Documentation, naming and wording items go in one such
observation, not one comment each. Once the description records that the settlement budget
is spent, items on code unchanged since your last review are observations, not findings.

<!-- CODEX_TEAM_ALERT_BOOTSTRAP_GENERATED_START -->

## Codex team-session alert bootstrap

For coordinated Codex work, load `$oak-start-right` before claiming and
keep the root watcher live. Then follow the Codex relay procedure at
`.agent/reference/comms-watch-mechanism.md#codex-notify-session-relay`.
The relay is an ACTIVE-TURN ALERT, not idle wake: `collaboration.send_message`
reaches a root mid-turn but does not start a turn on an idle root, so bounded
foreground polling plus the post-restart gap sweep are a named requirement of
Codex participation, with or without the relay. Watcher liveness is not proof
of reasoning wake, and canonical comms monitoring does not cover file-only ARC
or standards channels.
<!-- CODEX_TEAM_ALERT_BOOTSTRAP_GENERATED_END -->

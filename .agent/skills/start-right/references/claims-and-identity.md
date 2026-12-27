# Start right: claims and the session's identity

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this in the cases that step 4 of the reading order names, before you write.

If a dirty slice has no matching active claim or recent comms event, do not
classify it as orphaned until `repo-continuity.md` Next Safe Steps, the touched
thread record, and any active plan have been checked for owner-direction
landing notes or explicit hold-state. Some legitimate slices become visible
there before a claim or comms event exists.

Before any edit, enumerate the areas you intend to touch, register
your own active claim through the collaboration-state helper when available,
and leave an artefact proving the registry was
consulted. When the session is playing a named coordination role
(director, peer, marshal, curator, implementer, ...), pass it via
`--role <role>` on `claims open` so peers and glance surfaces can resolve the team shape from
the registry; the vocabulary is open and honest-by-convention. If no
entries other than your own exist and the comms log shows no live peer,
the session is solo: record your claim, read the registry and the log once
more straight after recording it (seats opened at the same moment see each
other only then), and proceed without broadcasts.
The solo test and what follows from it are stated once, in
[`choosing-the-mode.md`](choosing-the-mode.md); a seat making a thorough start applies the same test.

Three moments are missed most. A session that began by only reading records its claim before the first edit
too: a review turns into edits, and nobody else can see that the files are taken. A new worktree and its claim
are one step. Work that grows past the claim widens it before that edit. Take a chain of small requests as work
from the first of them: ground yourself and record your claim then, however small it is.

An area is a path, a plan, a decision record, a workspace or a git surface. Find yours from the landing target
and the plan that it names, and not from memory; slightly too wide is better than too narrow. Change claims and
other shared JSON only by their command, or by a small edit where there is none, and never write the whole file.
When the human engineer closes a claim in an agent's place, write that closure by hand with the kind
`owner_forced`, and cite their direction: `claims close` records only `explicit`.

On overlap, consult the shared communication log and any
open decision-thread and escalation files before deciding whether to
proceed, ping, append a decision thread, request a sidebar, record a
joint decision, open or close an escalation, or ask the owner (in a
team with a Coordinator, every other seat takes an escalation or a question for the
owner to its Coordinator).

An overlap is weighed, and is no lock. Go on with care where the parts do not touch; send a message for a plain question; open a
conversation where both must keep to the answer; escalate when you cannot agree. The holder of a claim is the authority on the state
of its lane, and where its branch holds the mend already, no second session works on it. Shared records may be written whoever claims
them. A clean look is a snapshot: announce a sweep before it starts, and look again just before you act. A claim counts for four hours
from its last heartbeat unless it says otherwise.

 A seat whose live peers can all
be messaged directly opens its claim with `--direct-messaging`, in place of a live watcher.

With your first records commit in this repository, on the branch of your work, put yourself
in the identity table of each thread whose work you do, also in passing; to read a record or
mend a link in it is not that. Find the threads from the tables of active and paused threads in
`.agent/memory/operational/repo-continuity.md`, not from memory. Keep the table's own columns. If
a row has your name and id, or, where it shows no id, your name and `session_id_prefix`, set its
`last_session` to today, and its model if that changed; otherwise add a row. Never change another
session's row. Work with no thread writes no row: your claim carries your identity. If another
agent started you, write no row unless your brief asks for one: the identity tool may give you
your starter's name. A name comes from the tool or the owner, an id only from the tool; a seed is
the harness's own session id, never one made up. With no seed, write `unknown` as the prefix, ask
whoever briefed you for a name, and go on with the work. The `role` is a short label, with any
pronouns that you have declared; this repository is public, so nothing private goes in it.

`session_id_prefix` is the bare first six characters of the seed (on a cloud seat the platform's
session id, `CLAUDE_CODE_REMOTE_SESSION_ID`, without its type tag; elsewhere the harness's session
id), or `unknown`, never the longer token that screens show. It matches a row only where the row
has no `id`.

A Coordinator writes its own row, in the worktree cut for its records.

When you write the row, use an existing owner-assigned
`agent_name` if one matches. Otherwise derive a session display name with
`pnpm agent-tools:agent-identity --platform <label> --format display`, the label
your platform (`claude-code`, `codex`, or another harness's label). This command and
`collaboration-state` each take `claude` as well, and derive the same name and id from it; write
`claude-code`, the label the thread records use. The CLI reads (in
order) `PRACTICE_AGENT_SESSION_ID_CLAUDE`, `PRACTICE_AGENT_SESSION_ID_CODEX`, the
cloud seat's `CLAUDE_CODE_REMOTE_SESSION_ID`, then the harness-native
`CLAUDE_CODE_SESSION_ID` (present in every Claude Code Bash tool shell) and
`CODEX_THREAD_ID`; the Claude seeds count only on a Claude platform, so a seat
opened from a Claude shell keeps its own identity. Platform hooks set the platform-suffixed Practice
variable: the Claude Code `SessionStart` hook
(`.claude/hooks/practice-session-identity.mjs`) appends
`PRACTICE_AGENT_SESSION_ID_CLAUDE` to `$CLAUDE_ENV_FILE` for shells created
after the write. If none of these is set in your shell
(e.g. the hook artefact has not been built yet), pass
`--seed "<stable-session-seed>"` explicitly. Do not use personal-email
fallback.

Before any thread registration or shared collaboration-state write, run the
PDR-027 identity preflight with the current platform and model values, for
example:

```bash
pnpm agent-tools:collaboration-state -- identity preflight --platform claude-code --model <model-id>
```

On Codex the same command takes `--platform codex --model GPT-5`, before any shared write.

Codex sessions with `CODEX_THREAD_ID` available must not write new thread rows
or collaboration state as `Codex` / `unknown`; use the derived `agent_name` and
`session_id_prefix`. Codex `SessionStart` hooks may inject the same block as
developer context, but the preflight command remains the correctness check.

A session's prefix lasts and its name can change. Where the two do not agree in a record or a
message, say so there or in your hand-back, change no row for it, and go on; the work is the
prefix's. For a session that is gone and has no id, cite the prefix and not the name.
Where two live sessions share a first name, everybody writes the full names.

Call another agent "they" on every surface, unless that agent has itself declared other pronouns. Keep a
declaration where later sessions see it, and mend a wrong pronoun wherever you find it.

Before staging or committing, which a Coordinator leaves to a delegate, use the always-active commit-and-push skill. Commit in a
worktree: the primary checkout stays on the default branch, and the hook refuses
a commit there.

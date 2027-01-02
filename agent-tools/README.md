# agent-tools workspace

This workspace is the TypeScript home for agent operational CLIs.
AGENT.md links here for the CLI catalogue instead of repeating the commands.

## Boundary

`agent-tools` is a host-local implementation surface, not the Practice
itself. It operationalises capabilities that a hydrated Practice may need,
but the portable contract lives in `.agent/` doctrine, rules, skills, and
commands. Another repo could provide equivalent capabilities in Python,
Rust, Java, shell, CI jobs, editor extensions, MCP tools, or no local tool
at all when the capability is unnecessary there.

Keep this workspace's TypeScript-specific state thin. Behaviour that should
travel between repos belongs in the Practice or in an ecosystem-agnostic
capability description; TypeScript implementation details stay here.
In particular, agent collaboration, coordination, work management,
direction, lifecycle, identity, claims, handoff, review routing, and
adjacent mechanisms are Practice substance by default per
[PDR-035](../.agent/practice-core/decision-records/PDR-035-agent-work-capabilities-belong-to-the-practice.md).
This repository's local implementation boundary is recorded in
[ADR-165](../docs/architecture/architectural-decisions/165-agent-work-practice-phenotype-boundary.md).

It provides a unified `agent-tools` entrypoint with topic dispatch for the
hot collaboration tools, plus specialised operator tools that still own their
domain-specific flows:

- `agent-identity`: derive deterministic agent display names from explicit stable seeds.
- `collaboration-state`: safely mutate shared collaboration state with identity preflight, immutable comms events, transaction-guarded JSON writes, and TTL cleanup.
- `branch-touched-files`: report the files touched by a branch against a base ref.
- `compare-env-examples`: show a person or an agent how the real `.env` and `.env.local` files differ from the committed `.env.example` beside each: names a real file lacks, holds in another order or section, or has that the example does not name (`pnpm agent-tools:compare-env-examples`). It shows no value and no comment of a real file, and shows a name only when an example, or the code or docs, holds it as a variable at `HEAD`; any other is given by its line number. Exit 0: every file was read whole, whether or not they differ. Exit 1: a file was not read, or was read only in part, and the report says which; or git could not read the committed files, and there is no report, only a line on stderr. A quote left open that a later line closes reads as one value; names inside it are not seen.
- `context-cost`: estimate chars/4 token cost for an arbitrary fileset from repeatable glob inputs.
- `arc-metrics`: measure an arc from the vendor's session transcripts — active hours against a named gap threshold, model calls and tokens counted once per API message id, median context per call (per session only), compactions, usage-limit stalls, and owner messages read from the transcript's own attribution (the owner's turns, and the messages a running turn absorbed) with the excluded count reported beside them. It measures the main sessions' transcripts; the sub-agent transcripts the vendor nests under each session are not counted.
- `skill-use`: keep each skill's use log from the session records of Claude Code and of Codex; a session on any other platform leaves no line. `harvest` reads the record of every session launched in one of the repository's checkouts (the primary checkout and every worktree git lists, inside it or beside it, with the sessions' sub-agent records; a session launched anywhere else is passed over and counted) and brings `.agent/skills/<skill>/logs/use.jsonl` in the primary checkout up to date: one line per use (the owner typing or mentioning the command, the agent calling the skill, an agent reading its text or running a shell command over it), holding times, session keys, the platform and skill names, never prompt text. A session's key is the first 8 characters of its id: a log knows a session by that prefix alone. The logs are machine-local and git ignores them; `harvest` refuses to write one git does not ignore. Whether an ask's text was read is decided over that stretch of the session (from its start, or the compaction before the ask, to the next compaction or the end of the record; a read anywhere in it counts, before the ask or after it, and a sub-agent's does not), by one rule: the Read tool over the skill's text always counts, and a shell command counts only when it runs a program that prints the text over the path (`cat`, `head`, `tail`, `sed`, `awk`, `less`, `more`, `bat` or `nl`); a command that only names the path is a `shell` line and no read. Codex records are read from the Codex home (`$CODEX_HOME`, by default `.codex` under the home directory; `--codex-dir` names another), compressed rollouts included, and a machine with no Codex has no Codex session, which is no failure. Codex records no call of a skill and has no read tool, so a Codex line is never a `call` or a `read` and never carries `prompted`: an agent's opening of a skill's text is a `shell` line, the owner's `$<name>` is a `command` and `/<name>` a `mention`, and the text was read when a command printed the skill's file or the platform delivered it. Only a Codex session started at the terminal or in the editor has owner lines: the record of one run by `codex exec` or over MCP does not say who wrote its prompts. The platform's own reviewer's records are left out and counted. A Codex id begins with the time it was made, so a Codex session's key is the last eight characters of its id, which are random. In a script a Codex agent ran, every string is read as a command, so shell counts can over-read. A Codex agent's commands are read from `exec_command`, `shell` and `shell_command` calls, `exec` scripts and `apply_patch` patches; every other tool call is counted and not read, and most of those run no command. A Codex session with a record or a line that was not read keeps its saved lines as they stand, and gains only the lines not yet saved, until it is read whole. On a Node with no zstd the compressed rollouts are left out, and the run says how many. `report` counts what the logs hold, skill by skill, and says how many sessions of each platform have a line in scope.
- `worktree-env`: give the worktree it is run in its own copies of the primary checkout's `.env.local` files, from a closed list, for a job that needs the Oak API or Elasticsearch. It is run for such a job and not when a worktree is set up. It never replaces what is already there, writes nothing unless git ignores every path on the list, makes each copy readable by its owner alone (on Windows a copy is only as private as its folder), and prints an outcome and a path for each file, never any of its text. A file already there is reported as the same as the primary's, different, or not compared.
- `claude-subagent-limits-hook`: tell a Coordinator which of its subagents have run past the limit of their type. It is a hook and not a command; [the hooks README](../.agent/hooks/README.md#subagent-limits) says when it looks and what it keeps.
- `claude-agent-ops`: run a summary-first health probe for agent infrastructure drift, run preflight checks, and clean up leftover agent worktrees.
- `codex-reviewer-resolve`: resolve a repo-local Codex reviewer adapter to the exact `.codex` and canonical `.agent` files that should ground a review.
- `protocol-conformance`: recompute the estate's collaboration-protocol tier from artefacts and gates and compare it against the declared floor.
- `mcp-conformance`: run MCPJam conformance suites (lockfile-installed `@mcpjam/cli`) against a deployed MCP surface — verdicts BY NAME against committed baselines (default), capture observation seeds for authoring baselines via `--seed`, or drive every advertised tool once with its advertised example inputs and render the reviewer walkthrough pack via `--drive` (root alias `pnpm mcp:conformance` — pnpm 12.17.0 writes its own lines to stderr, so stdout holds the run's output alone).

## Structure

```text
agent-tools/
├─ src/bin/        # CLI entrypoints
├─ src/core/       # Shared runtime/session helpers
├─ tests/          # Shared test fakes and existing co-located coverage
├─ e2e-tests/      # E2E suites
└─ smoke-tests/    # Running-command smoke checks; test:e2e runs every *.smoke.ts
```

## Commands

From repo root:

```bash
pnpm agent-tools:build
pnpm agent-tools:lint
pnpm agent-tools:test
pnpm agent-tools:test:e2e
pnpm agent-tools agent-identity --seed example-session-id-001 --format display
pnpm agent-tools collaboration-state identity preflight --platform codex --model GPT-5
pnpm agent-tools context-cost --glob '.agent/directives/*.md'
pnpm agent-tools arc-metrics --vendor claude --json
pnpm agent-tools skill-use harvest --dry-run
pnpm agent-tools skill-use report --since 2026-11-01
pnpm agent-tools:worktree-env
pnpm agent-tools merge-bot pull-request comment --pr 42 --body-file /tmp/reply.md
pnpm agent-tools merge-bot pull-request dispatch-workflow --workflow upstream-carrier.yml
pnpm agent-tools:claude-agent-ops health
pnpm agent-tools:codex-reviewer-resolve code-expert
```

## Unified entrypoint

`pnpm agent-tools <topic> <action> [options]` is the stable hot path for
collaboration tooling. The package scripts for `agent-identity`,
`collaboration-state`, `branch-touched-files`, and
`context-cost` are thin
shortcuts to the same built `dist/src/bin/agent-tools.js` file; they no longer
run `pnpm -s build` before every invocation. After editing `agent-tools`
source, run `pnpm agent-tools:build` once before using those built CLI scripts.

**Run the agent tools only as built, through the `pnpm agent-tools` commands,
never with a build inside the call.**

- Build once after you edit their source, merge the default branch or switch
  branch, and the primary checkout's at once after a merge.
- Call them after a running check or build has ended, not during it.
- A branch that changes the shape of shared state never runs its tool on the live
  state: a command that only reads may migrate it. One early migration stopped
  every seat's heartbeat.
- Your name and id come from the tool at each use, with `--seed` only where no
  seed is set. If the name changes under one id, go by both and say so.

Examples:

```bash
pnpm agent-tools agent-identity --seed example-session-id-001 --format json
pnpm agent-tools collaboration-state claims list --active .agent/state/collaboration/active-claims.json
pnpm agent-tools branch-touched-files --json
pnpm agent-tools context-cost --glob '.agent/directives/*.md'
pnpm agent-tools --log-json agent-identity --seed example-session-id-001
```

`pnpm agent-tools:graph-check --ontology <folder> [--against <commit or branch>] '<glob>'...` checks any Turtle
files against every rule of an ontology, and prints every error of every file in one run, each with its file, its rule,
its subject and its message. It knows no rule itself. A file that cannot be read today and a rule that cannot be run are
errors like any other. A file that cannot be read at the commit to compare with is compared by its newest version before
it that can, with a warning, so that a branch can mend it and not lose what it held. Where no version at its path can be
read, nothing is compared for it, and the warning says so. Where git does not show which version is the newest that can be
read, that is an error, which says why: a clone without the whole history, for one. A glob finds names that begin with
a dot too, and no file that git ignores. The last line says how many files there were now and at the commit, and how many
rules ran. It ends with 0 where no error is found, 1 with any error, and 2 where nothing could be checked.
What each folder of an ontology is for is told in
[`read-ontology.ts`](src/graph-check/read-ontology.ts), and the facts that a rule can ask for beside the files in
[`read-files.ts`](src/graph-check/read-files.ts). Among these is which files and folders are there in the whole
checkout, now and at the commit: each of the two is given only where the terms of the ontology declare its word,
`fileThere` or `folderThere`. Nothing uses the command yet: `pnpm agent-tools:plans` is what counts for plans.

`pnpm agent-tools:plans` checks plan files against the rules of the planning
ontology. It prints which folder each repository's plans are read from, and what
is wrong, from the vision down: a plan stands before those that it is above, and what is wrong in
its own fields before what follows from its links. So mend the first fault first. Then it prints which delivery plans are in progress; which work plans wait
for another or conflict with one, and with which;
what is stated with nobody acting on it; and which proofs nobody writes yet, since they
name no file, or one that is not there and that no plan writes. `--map` adds what serves
what. With an error it prints only the requests, and the goals that no delivery plan advances yet. By itself it reads this repository's own plans. For another repository's,
give `--root <repository>=<whole path>`, with the folder that holds them.
`--files` gives the checkout of a repository whose files the plans name. A folder that a plan names is searched to its
bottom, among the files that git lists, and may hold no plan that was not read. No link is followed, so a link to a folder
counts as such a plan, and so does each place behind it.
`--records` gives a folder of decision records or things in use. Each file there is one of these, as a page of Markdown or
as Turtle, or is refused, also a `README.md`, and a page with a second record further down. Three things are passed over:
`.DS_Store`, which macOS makes by itself; what is neither Turtle nor a record in `records/non-compliant-plans/`, since the
human engineer had that one folder left out of the check; and a file that the run reads as something else, such as a plan.
The command compares
the plans with those of `origin/main` where the branch left it, and prints that commit. A merge that waits to be committed
counts as made, of however many branches. A plan there in an older
form is read as far as it goes, and the print names what could not be compared. One that cannot be read there is
an error, also once it is mended here, since nobody can compare it with what it was. If main has been mended since, merge
main into the branch. On main itself the plans are compared with those before its last merge, so there the error ends with
the next merge after the mend. While a file that git tracks is changed there and in no commit, they are compared with those
of its last commit. Where git tells of no change there and was told to say nothing of a file (`git update-index
--assume-unchanged` or `--skip-worktree`), the command does nothing but say how to undo that, since nobody can tell
whether main is as committed.
A local main that is ahead of `origin/main` is compared as a branch is, with main where it left that.
A commit that main has only by a branch that it merged is refused where it is checked out by its id or
as `main`, since main never stood there. Only a page of Markdown is told no more once it is moved, with the text that
main has, to `records/non-compliant-plans/`, and the move counts once its new place is staged with `git add` and no other
new file has that text. `--against` is for a
repository with no remote: there it takes the branch `main`, and no other. Where there is a remote, the plans are compared
with `origin/main` alone, as it was last fetched. Until it has been fetched the command does nothing but say how to fetch
it, and a branch that is given is refused where it stands at another commit. A plan of today that cannot be
read, or that is in Markdown, is an error too, which also says what is wrong with it on main. So is every page of
Markdown in the folder of plans, a `README.md` too, also one that does not say that it is a plan: words about the plans stand
outside that folder. So is a file that
the disk does not give, one that is not UTF-8, one with another ending in the folder of plans, and a symbolic link, which is
never followed. So, wherever it lies, is a file of Turtle that cannot be read, and the same data in another form (`.nt`, `.nq`,
`.trig`, `.n3`, `.jsonld`, `.rdf` or `.owl`) that holds a plan or cannot be read. Outside the folder of plans a file with any
other ending is not looked into. The rules get what can be read of each such file. What they find in it, in each plan that is linked with it,
and in each that stands below it at any depth, may follow from what could not be read. So it is no error: the print has it
under "Not certain until the files above are mended", with the files that it may follow from, and the other counts then say
"at least". The print names each such file, and says of which ones no rule has judged
anything. Where a file read whole shares an id with another, as far as that one can be read, neither is believed and both
are told. One refused from the start (Markdown, or Turtle with no page) is left out alone, and the shared id is not told.
Only where Markdown has the id of an entry, a gain or the like of the file read whole are both told, and neither is believed.
A link to an id that stands in no file, those with such a fault among them, is an error. While one of these gives no id, and
main knew none at its path, nobody can say where such a link leads. So it is not certain then, and nor is what is found in
its plan, in those below that, or of a plan that only main has. What is found of a plan that stands in no file that was read
is as certain as what is found in the files that name it. While any file
cannot be read whole, nothing is certain that a rule finds which judges over every plan: the ontology says of a rule that it
does, by `plan:judgesOver`. An error of another rule that rests on plans with no link to such a file may
still follow from what could not be read, so the print says which errors to mend first, and names each plan that is linked
with such a file, or that stands below it. A file with such a fault is known by the id that its text gives its plan, and by the one that
its path had on main only where the text gives none: a started plan whose file holds another plan now is told as gone.
The list of repositories and the register of requests stop the run where they cannot be read, since nobody then knows
which plans and requests there are. `--stamp` writes into
each plan a new version where its text has
changed, and `--ids` prints new ids. The Coordinator who runs a delivery plan, or a repair that is in none,
gives its work out, and who has taken it stands in no plan. It is a
command of its own, and no topic of the unified entrypoint, which would
otherwise load the graph engines for every topic. It reads the rules from
`.agent/ontologies/planning` in the checkout that it is run in, and it needs
`pnpm agent-tools:build` first. `--help` has the rest.

`pnpm repo-validators:check` runs the same command from source over this
repository's own plans, in `.agent/plans/tiers`. An error in one fails the check. Without a vision
there, `planning-vision.ttl`, it is refused.

The templates of the tiers of plan, in `.agent/skills/planning/plan/assets/minuteabouts`, are the plans of one made-up
project, in Turtle. What they say is edited there. Their comments are made from the planning ontology: to change the
words of one, change `.agent/ontologies/planning`.
`pnpm --filter @oaknational/agent-tools validate-planning-reference` names the first line of each template that is not as
the ontology makes it, and runs every rule over the plans. `pnpm repo-validators:check` runs it too.
`validate-planning-reference:fix` writes the comments and the versions; run `pnpm skills:generate` after it, which copies
the files beside the adapters of the skill.

`pnpm agent-tools:session-cost <session id> --project <folder>` prints what a Claude Code session has cost so far, at list price: the main session, each agent below it, and the sum. It writes no file and prints no text of a transcript. It needs `pnpm agent-tools:build` first. `--help` has the rest.

With `--starts` it also prints how the main session and each agent began: the tokens at the first request and at the first act (`Edit`, `Write`, `NotebookEdit` or `Agent`), how often the context was cut before that act, and the ten largest files that `Read` had given by then. The middle figures of each kind of agent follow. `--page <path>` adds, for each agent, whether that page was read before its first edit of code, and whether its brief names it. Only `--starts` prints the paths of files.

It leaves out of the lists what came by another way than `Read`: by a shell command, a skill, or the platform itself, as `CLAUDE.md` does. So the files on a list do not add up to the tokens. An image counts no characters. A page that a shell command names is taken as named, and not as read. A file that a shell command wrote is no act and no edit of code, so an agent that works that way acts later here, or never. An act that failed counts as one.

An agent that was carried on from another session has no start here, nor has a main session that says itself that it goes on from another. Where only the other session says so, the start is printed, and its line ends with "may be the start of another session". A fork agent is sent all that whoever started it held, but its list has only what it read itself.

### Is the human engineer here?

`pnpm --silent agent-tools:presence` prints, on standard output, `here`, `away` or `unknown` on the
first line and the reason on the next. It needs `pnpm agent-tools:build` first. The first rule that
matches decides:

1. They said "I'm away", and have not said "I'm back" since: `away`.
2. The screen is locked: `away`.
3. A session has waited for them for more than ten minutes, and they have written to no session
   since it began to wait: `away`.
4. A key or the mouse was used here in the last 15 minutes: `here`.
5. Otherwise: `away`.

If what they said, the lock or the idle time cannot be read, the answer is `away`. If the sessions
cannot be told, or whether they wrote to one, rule 3 is passed over.

It is a best guess, and only a Mac can be read: on another computer the answer is `unknown`, unless
they said that they are away. Whether the idle time is right after the computer slept without a lock
is not proven. No reason gives a measured time, so no record of a person builds up in the transcripts.

When they say "I'm away" or "I'm back" to a session, that session runs
`pnpm agent-tools:presence away` or `pnpm agent-tools:presence back`. What they said holds for the
whole computer. `away` outranks what is measured, and `back` goes back to measuring.

**The exit code gives the answer too**: 0 for `here`, 10 for `away`, 11 for `unknown`. Anything else
is no answer. pnpm reports 10 and 11 as a failed command, which they are not.

**From another program**, run the built file with Node, from any folder:
`node <checkout>/agent-tools/dist/src/bin/presence.js`. It starts at most three programs, one
after another, and stops each after one second.

### Put lines into this computer's Claude Code settings

`pnpm agent-tools:local-settings add <lines file>` puts the lines of a small JSON file into
`.claude/settings.local.json` of the checkout it is run in, and `remove` takes the same lines out
again. That file must exist; one that holds `{}` is enough. The human engineer runs the command, in
their own terminal. It needs a terminal, which stops an accidental run and not a determined program.
A lines file holds `env`, `hooks` or both, and
nothing else. The command:

- shows the settings file's name and the exact lines, and writes only when they type `yes`; any
  character outside printable ASCII is shown as a `\u` escape;
- shows nothing of the settings file, which can hold secrets;
- changes nothing else in the file, and nothing at all if the lines are there already, or if a
  variable is there with another value;
- replaces the file whole, with the same access rights, and leaves no copy of it. Only a forced kill or
  a loss of power in the middle of the write can leave one, `settings.local.json.<number>.tmp` beside
  it: delete that, since it holds the same secrets.

A hook can run any program, and can answer a permission prompt, so read the lines before you type
`yes`.

[`local-settings/presence-sound.json`](local-settings/presence-sound.json) is a short sound, played
only when `presence` answers `here`. A question card or a permission prompt sounds once nothing has
been typed in its session for about six seconds: each key press there puts the sound off.

```bash
pnpm agent-tools:local-settings add agent-tools/local-settings/presence-sound.json
pnpm agent-tools:local-settings remove agent-tools/local-settings/presence-sound.json
```

## CLI Norms

Every agent-tools CLI command — top-level `agent-tools`, every topic
subcommand (`agent-identity`, `collaboration-state`,
`branch-touched-files`, `context-cost`, `claude-agent-ops`, etc.), and
every action within those topics — MUST satisfy the following help
contract. This is a hard requirement.

Authoring note for new tsx-invoked entry points: register each new entry
file in `knip.config.ts`'s agent-tools entry list AT AUTHORING TIME, or the
entry reads as unused and its imports cascade into false unused-export
findings. Then un-export whatever nothing imports — an un-exported unused
type alias trips `noUnusedLocals`, so delete it rather than de-export
(cost of learning this late: one commit bounce, 2026-07-06).

- **`--help` accepts no value** and prints the full usage block for the
  command at hand: command name, all required flags marked clearly
  (asterisk, `REQUIRED` tag, or grouping header), all optional flags
  with defaults, expected value formats (uuid, ISO-8601, glob, enum with
  allowed values), and at least one example invocation.
- **On invalid flags, missing required flags, or unsupported enum values,
  print the error line AND the same full help block, then exit non-zero.**
  A single-line error response (`missing required option --xyz`;
  `unsupported area kind: foo`; `Exit status 2` with no detail) is
  insufficient.
- **Enum-shaped flags (`--area-kind`, `--platform`, `--phase`, similar)
  must list allowed values on validation failure**, not just say
  `unsupported`. The error message names the offered value, the allowed
  set, and the flag.
- **`--help` is wired at every subcommand depth**, not just at the top
  level: `pnpm agent-tools collaboration-state claims open --help` MUST
  print the `claims open` usage block, not the `collaboration-state`
  overview.

The norm exists because source-grep is an unreliable fallback under
in-flight refactors:
the source structure can change between agent invocations, so the CLI
help text must be the canonical discovery surface. Owner direction
2026-05-05 after the 7-agent coordination session. Source: Claude
per-user memory `feedback_agent_tool_help_on_invalid_flags`.

In resumed, compacted, or multi-agent sessions, read the topic-specific
`--help` before relying on remembered flag shapes. Flag names can differ even
inside one topic. When searching or passing literal shell text that contains
backticks or other shell-active characters, use single quotes so the shell does
not rewrite the pattern before the CLI or `rg` receives it.

### Comms body input: `--body` vs `--body-file`

`collaboration-state comms append / send / direct / reply` accept the
event body via either `--body <inline-string>` or
`--body-file <path>`. The two flags are mutually exclusive.

Use `--body-file` when:

- the body contains backticks `` ` `` (markdown code fences,
  identifier references like `` `field_name` ``);
- the body contains dollar signs `$` that should NOT be expanded as
  variables;
- the body contains shell history-expansion characters like `!`;
- the body contains unmatched single quotes that would break single-
  quoted shell strings;
- you want the body composition entirely outside the shell argv
  layer (programmatic or template-generated content).

Use `--body` (inline) when:

- the body is short and plain-text;
- the body's content is known to be free of shell-special characters
  AND the caller controls outer quoting (e.g. inline strings without
  backticks or unescaped dollars).

The hazard: a double-quoted `--body "..."` argument allows the shell
to evaluate backtick-wrapped spans as command substitution and
dollar-prefixed tokens as variable expansion BEFORE the CLI receives
them. The body that the CLI then writes is silently corrupted. This
failure mode was observed at least three times across separate
agent sessions (see `.agent/memory/operational/pending-graduations.md`
entry "CLI body backtick-shell-substitution cure pattern" for the
cross-session trace).

`--body-file` is the cure: the shell parses only the file path; the
file contents are read literally by the CLI without any shell
interpretation. Typical usage:

```bash
# Write body to a tmp file (any heredoc / printf / editor-generated file works)
cat > tmp/event-body.txt <<'EOF'
Body with backticks like `agent-tools` and dollars like $HOME survive intact.
Multi-line content is fine.
EOF

# Pass the path; shell only parses the path, not the content
pnpm agent-tools:collaboration-state comms direct \
  --comms-dir .agent/state/collaboration/comms \
  --to-agent-name 'Other Agent' \
  --to-id 1bb4df59-58e8-5b71-b41b-eebd1f587dda \
  --to-platform claude \
  --to-model claude-opus-4-7 \
  --to-session-prefix d4aad7 \
  --kind directed \
  --subject 'A subject' \
  --body-file tmp/event-body.txt \
  --platform claude --model claude-opus-4-7 \
  --active .agent/state/collaboration/active-claims.json
```

The CLI owns its own mechanics: `--now` defaults to the wall clock (only `claims archive-stale`,
`comms append` and `identity audit` still require it), the sender identity derives from the platform
session seed, and on `comms send`, `comms watch` and `comms validate` the registry and
stream paths resolve to the primary coordination home, so an agent never copies timestamps, ids or
registry paths between commands. On those commands the explicit flags stay for deterministic tests,
recovery and replay, never as the normal path (OCE friction F-19, settled 2026-06-28). `comms
direct` and `comms reply` still take `--active` and `--comms-dir` explicitly.

To capture a command's output in a script, capture stdout alone. pnpm 12.17.0 writes its script
preamble and its failure lines to stderr, so the captured value is the command's own (seen
2026-12-23). A capture that joins both streams takes those lines too; call `node
agent-tools/dist/src/bin/agent-tools.js` directly there.

For directed messages (`comms direct` / `comms reply`), the body
(whether inline or from file) must contain at least one non-
whitespace character after trimming; an empty file is rejected as
"--body (or --body-file contents) must not be empty".

Further hardening of comms body input (event-spec JSON file mode,
write-time body sanitisation) is tracked in
[`frictions-register.md`](../.agent/memory/operational/frictions-register.md)
entry F-32.

### Human collaboration TUI

The collaboration TUI is a human observer surface about agent collaboration,
not an agent command-reading protocol. It lives in `agent-tools` because it
reads the same collaboration-state registry, comms, and claim data that the
agent commands maintain; that is a deliberate boundary choice with tension.
To keep that choice contained, the terminal app uses local Ink primitives and
does not depend on a separately built design workspace.

Humans use the live terminal view:

```bash
pnpm agent-tools collaboration-state tui
```

Agents and logs should prefer non-interactive outputs:

```bash
pnpm agent-tools collaboration-state tui --format text
pnpm agent-tools collaboration-state claims active-agents \
  --active .agent/state/collaboration/active-claims.json
pnpm agent-tools collaboration-state comms render \
  --comms-dir .agent/state/collaboration/comms \
  --output .agent/state/collaboration/shared-comms-log.md
```

The TUI's startup smoke runs in the [smoke suite](#the-smoke-suite); to run it alone:

```bash
pnpm agent-tools:build
cd agent-tools && node --import tsx smoke-tests/collaboration-tui-start.smoke.ts
```

## `agent-identity` quick reference

- `--seed <seed>` — explicit stable seed. If omitted, `--platform <label>` is
  required and the CLI reads `PRACTICE_AGENT_SESSION_ID_CLAUDE`, then
  `PRACTICE_AGENT_SESSION_ID_CODEX`, then `CLAUDE_CODE_REMOTE_SESSION_ID`,
  then `CLAUDE_CODE_SESSION_ID`, then `CODEX_THREAD_ID`, then Antigravity's
  stable `conversationId` surfaces.
- `--platform <label>` — the seat's platform (`claude-code`, `codex` or another
  harness's label). The three Claude seeds count only on a Claude platform, so a
  seat opened from a Claude shell keeps its own identity.
- `--format kebab|display|json` — output slug, display name, or full result.
- `PRACTICE_AGENT_IDENTITY_OVERRIDE` — bypasses wordlist derivation with a
  type-total override result.

There is no `git config user.email` fallback. Platform wrappers or harness
environments must pass an explicit session seed. Current wrapper status,
including the difference between derived identity, Claude's statusline, and
Claude's session-title hook, plus the current-state Codex statusline item
allowlist note, is documented in
[docs/agent-identity.md](docs/agent-identity.md).

Examples:

```bash
pnpm agent-tools agent-identity --seed example-session-id-001 --format display
pnpm agent-tools:build
node agent-tools/dist/src/bin/agent-tools.js agent-identity --seed example-session-id-001 --format json
PRACTICE_AGENT_IDENTITY_OVERRIDE="Frolicking Toast" pnpm agent-tools agent-identity --seed any --format display
```

## `collaboration-state` quick reference

- **Every entry point that reads the claims file is a migration trigger.**
  `claims`, `comms append` / `comms send`, and the audits all read the
  active-claims file through the migrating reader, so the first such call
  after a rebuild that ships a newer registry schema runs the one-time
  migration — and the migration archives nothing by design (the operator
  conserves the blob). A comms broadcast is therefore a transactional touch,
  not a read: on 2026-09-04 the 1.3.0 → 1.4.0 queue split ran under a
  merge-landed broadcast seconds after the primary's dist was rebuilt and
  before the planned by-hand archive copy, so no pre-migration copy of that
  day's file exists. When a landing changes a state-file schema, sequence it
  as archive copy → rebuild → first write, and use absolute paths in every
  shell call on this repo (the shell's working directory persists between
  calls; one `cd` into a subdirectory made later relative paths read as
  "file missing").
- `identity preflight` — emit the collaboration-state identity block with
  `agent_name`, `platform`, `model`, `session_id_prefix`, and seed source.
- `comms watch` / `comms inbox` / `comms list` headings and summary lines,
  `comms peer-liveness` identity labels, and active-agent routing summaries show the prefix as the
  **visual-disambiguator token** — a display-only render-time derivation
  with a bare-prefix fallback for id-less blocks. Never type the token into
  a flag or an authored `session_id_prefix` cell; the join key stays the
  bare prefix. Derivation, doctrine, the statusline hold-out, and a
  drift-tested example: [docs/agent-identity.md](docs/agent-identity.md).
- `comms append` / `comms send` / `comms render` — append immutable
  communication events; every write renders `shared-comms-log.md` beside the
  comms directory as part of the write, and `render` re-renders it on demand.
  Use `send` for the low-boilerplate path with canonical paths resolved. `send` prints JSON with `event_id`,
  `event_path`, and `shared_log_path` so agents can verify the write target.
  Comms writes check the active-claims registry and refuse live collisions on
  the canonical PDR-076a `sameAgentRoutingKey` (the stable `id`); a matching
  route with a different `sameIdentity` result (currently `id` plus `model`)
  is rejected as a collision.
- `comms validate` — parse and schema-check the true-JSON collaboration-state
  estate, including active claims, closed claims, comms events, conversations,
  and escalations. Malformed or schema-nonconforming files fail loudly with the
  offending path named.
- `comms inbox` / `comms watch` / `comms direct` / `comms reply` — read the
  canonical comms event stream, keep a long-lived watcher open, author
  first-strike directed messages, and reply to an existing directed message
  without hand-writing JSON. On `direct`, `--to-session-prefix` is optional
  when `--to-id` resolves to a fresh CLAIM row in the live registry — the
  prefix derives from that row; `comms direct --help` carries the full
  arm-by-arm contract (derivation source and provenance, exact-match where
  derived, disagreement, unresolvable). The worked examples
  below supply the flag because their example ids resolve nowhere. **`inbox` and `watch` default to all-channels
  behaviour**: every event relevant to the agent — broadcast narrative,
  narrative whose `audience` includes the agent, narrative `addressed_to` the
  agent, directed-kind messages to the agent, and lifecycle moments — is
  surfaced with self-exclusion only (through the canonical ID-keyed routing
  identity comparator). Each emitted event is tagged `[BROADCAST]`, `[GROUP]`,
  `[DIRECTED]`, `[OBSERVED]`, or `[LIFECYCLE]` on its first line so the agent
  knows the channel at a glance. Identity
  defaults to the platform-derived Practice session id (matching `comms send`
  / `comms direct`); explicit `--agent-name` + a REQUIRED non-empty
  `--session-prefix` is available for admin/test overrides (a supplied
  `--session-prefix` is trimmed and must be non-empty on any path). `watch` polls the comms
  directory every `--poll-ms` and records seen event ids in a durable cursor. Omit
  `--comms-dir` and `--seen-file` together to resolve the PRIMARY coordination
  home and derive `comms-seen/<exact display name>.json`; `--repo-root`
  overrides that derived home. Resolution precedence is explicit
  `--repo-root`, then a validated `PRACTICE_COORDINATION_HOME`, then the
  git-native primary checkout. The two path flags form an atomic override pair
  and, when both are supplied, are preserved verbatim. `watch` creates the
  comms directory and seen-file parent in either mode. Its strict `0.2.0`
  heartbeat records the lexically absolute comms source actually drained;
  `assert-watcher-live` and the `claims open` F-95 gate accept it only when
  that source matches the canonical coordination-home comms directory.
  `reply` swaps the source `from` / `to` identities and defaults the subject
  to `re: <source subject>` unless `--subject` is supplied.
- `claims open|heartbeat|close|archive-stale` — mutate active and closed
  claim state through the JSON transaction helper. `claims open` prints the
  generated or supplied `claim_id` as JSON and refuses live identity-route
  collisions. While another agent is live it also refuses a session with no
  live comms watcher, unless the session passes `--direct-messaging`: its
  declaration that it can message every live session directly, which the
  claim's `notes` record.
- `claims list|mine|show|status|active-agents` — inspect active claims,
  active-agent routing tuples, and freshness from `heartbeat_at ?? claimed_at`
  plus the claim TTL.
- `conversation append` — append a structured decision-thread entry.
- `escalation open|close` — write an owner-escalation record.
- `check` — parse collaboration JSON and comms events for a quick sanity check.

Codex sessions with `CODEX_THREAD_ID` available must not write shared state as
`Codex` / `unknown`; run preflight first and use the derived identity. Pass
`--active` when preflighting before a write so reused live routing tuples fail
before the shared-state mutation.

Example:

```bash
CODEX_THREAD_ID=019dd34d-cb6a-74e0-a29d-6cb8a65ea14b \
  pnpm agent-tools collaboration-state identity preflight \
    --platform codex \
    --model GPT-5 \
    --active .agent/state/collaboration/active-claims.json
pnpm agent-tools collaboration-state claims list --active .agent/state/collaboration/active-claims.json
pnpm agent-tools collaboration-state claims mine --active .agent/state/collaboration/active-claims.json --platform codex --model GPT-5.5
pnpm agent-tools collaboration-state claims active-agents \
  --active .agent/state/collaboration/active-claims.json \
  --closed .agent/state/collaboration/closed-claims.archive.json
pnpm agent-tools collaboration-state claims open \
  --active .agent/state/collaboration/active-claims.json \
  --thread agentic-engineering-enhancements \
  --area-kind files \
  --file agent-tools/src/collaboration-state/cli.ts \
  --intent "Implement collaboration-state CLI ergonomics." \
  --now 2026-05-10T12:15:00Z \
  --platform codex \
  --model GPT-5.5
pnpm agent-tools collaboration-state claims open \
  --active .agent/state/collaboration/active-claims.json \
  --thread agentic-engineering-enhancements \
  --area-kind files \
  --area-pattern "agent-tools/src/collaboration-state/*.ts" \
  --area-pattern "agent-tools/tests/collaboration-state/*.test.ts" \
  --intent "Inspect collaboration-state CLI surfaces." \
  --now 2026-05-10T12:15:00Z \
  --platform codex \
  --model GPT-5.5
pnpm agent-tools collaboration-state comms send --title "Heads-up" --body "Rendered via immutable event." --platform codex --model GPT-5.5
pnpm agent-tools collaboration-state comms direct \
  --active .agent/state/collaboration/active-claims.json \
  --comms-dir .agent/state/collaboration/comms \
  --to-agent-name "Coastal Cresting Prow" \
  --to-id 1bb4df59-58e8-5b71-b41b-eebd1f587dda \
  --to-platform codex \
  --to-model GPT-5 \
  --to-session-prefix 019e1b \
  --kind coordination-request \
  --subject "Please check this" \
  --body "Short directed message body." \
  --platform codex \
  --model GPT-5.5
pnpm agent-tools collaboration-state comms reply \
  --active .agent/state/collaboration/active-claims.json \
  --comms-dir .agent/state/collaboration/comms \
  --to-event-id 11111111-1111-4111-8111-111111111111 \
  --kind coordination-ack \
  --body "Acknowledged." \
  --platform codex \
  --model GPT-5
cd <repo-root> || exit 1
pnpm agent-tools collaboration-state comms watch \
  --platform codex \
  --model GPT-5 \
  --supervisor-pid "$PPID" \
  --step-timeout-ms 120000 \
  --max-events-per-drain 100
pnpm agent-tools collaboration-state comms validate
# watch emits all channels — broadcast, group, directed, observed, lifecycle
```

## `coordination` quick reference

- `successor-name [--base <ref>]` — prints the next coordination branch name,
  `coordination/<UTC date>-<sha6>`, from the FULL sha the base ref resolves to;
  read-only, never cuts the branch (the `coordination-fold` skill's cut recipe does).
- `fold-clock --pr <n> [--repo <owner>/<repo>] [--successor <sha>] [--json]` —
  prints a fold's measured clock as one line: the
  ready-mark (the last `ready_for_review`, else the opening), checks green on the
  base branch's REQUIRED contexts (the merge door's own definition for the records
  class; a vendor's review runs as a check-run and never counts; each context is
  judged by its latest run, check-runs and commit statuses alike), each Bot review
  round (a request answered by that Bot's next review; a newer request supersedes
  an open one at once), the merge, and with
  `--successor` the successor tip's first check-run start. Every interval is minutes
  from the ready-mark. Read-only on the session's own `gh` login through the
  keyring-pinned read executor (no ambient token). Exit 0 on success, 2 on any
  error with stdout empty. The `coordination-fold` skill's step 10 puts the
  line in the field notes where a fold took too long.

## Claude statusline quick reference

The Claude Code statusline is rendered by the built adapter
`dist/src/claude/statusline-identity.js`, invoked via the project shim
`.claude/scripts/statusline-identity.mjs` (configured in
`.claude/settings.json` `statusLine`). It reads the JSON payload Claude
Code passes on stdin and renders identity, marks, model, context/usage percentages,
and git location. What each mark means is in
[Developer Experience](../docs/engineering/developer-experience.md#what-the-rows-show).
The row `doing:` shows the words that a session gives with
`claims heartbeat --doing "<words>"`, which stand in
`practice-statusline-doing/` in the user's state home.
Environment controls:

- `PRACTICE_STATUSLINE_ORG` — the organisation whose logo to show: `oak`,
  `jcdotnet`, `engraph` or `practice`. Unset or blank, there is no logo. A name
  that matches none shows no logo and a loud statusline warning.
- `PRACTICE_STATUSLINE_ENABLE_HOLIDAYS` — `true` shows a holiday's logo while
  the holiday lasts, in place of the organisation's if there is one: a
  Christmas tree from 1 December to 6 January, by the computer's local date.
  Unset, blank or `false`, there are none; any other value is a loud warning.
- `PRACTICE_STATUSLINE_MOTION` — set to `off`, `static`, `none`, or
  `reduce` (case-insensitive) to hold a logo on its first frame; other
  values leave motion on. A logo moves one frame at each redraw, and only
  then; `engraph` has one frame, so it stays still.
- `PRACTICE_STATUSLINE_LOG_FILE` — diagnosis logging: set to a path ending
  `.log` and the adapter appends one timestamped line per invocation
  carrying the stdin payload as received — terminal line breaks
  stripped, interior line breaks collapsed to spaces, every other
  byte preserved (malformed and noop payloads included); unset or
  blank means no logging; any other non-`.log` value renders a loud
  statusline warning, including on payloads that otherwise render
  nothing. The
  destination is a boundary: symlinks refuse to open, non-regular files
  never receive a write, a pre-existing file is retightened to
  owner-only before each append, and native Windows, where file modes
  cannot make a file owner-only, gets no log. Write refusals are swallowed — the
  statusline never breaks for its own
  diagnostics. The log grows unbounded and carries session ids and
  paths: delete it after the diagnosis.
  Set it per-machine in `.claude/settings.local.json` under `env` (e.g.
  `".logs/statusline.log"` — the repo's gitignored log directory) and
  restart the session; usage-segment diagnosis walkthrough:
  [troubleshooting §Statusline segments missing](../docs/operations/troubleshooting.md#statusline-segments-missing-or-payload-diagnosis).

Each run that renders also saves the account's allowance figures that the
harness sends it, to the session's own file,
`<state home>/practice-statusline-allowance/<seed>.json` (the state home is
`XDG_STATE_HOME`, or `~/.local/state`). The file holds each window that has a
used share, its reset time where given, and `written_at`, and nothing else. A
session reads its own with:

```bash
jq '{written_at, read_at: (now | todate), windows: (.rate_limits | map_values({used_percentage, resets_at_utc: (if .resets_at then (.resets_at | todate) else null end)}))}' "${XDG_STATE_HOME-$HOME/.local/state}/practice-statusline-allowance/$PRACTICE_AGENT_SESSION_ID_CLAUDE.json"
```

There is no figure where there is no file (an unset variable names none), where
`written_at` is more than ten minutes before `read_at`, or for a window that is
absent. The file holds no figure for any one model.

Logos are data, in `src/claude/logos/`. To add one, or a holiday, write its
data file there and list it in `src/claude/logos/index.ts`. A colour that no
logo has used yet is one more line in `COLOURS`, in `src/claude/logo.ts`, which
also says what a logo is.

Every open session redraws its statusline every few seconds, so a redraw is kept
cheap. `pnpm -C agent-tools statusline-cost [folder]` measures the built one: its
processor time, its time by the clock and the git commands that it runs. Run it
before and after a change to the statusline, on macOS or Linux.

## `claude-agent-ops` quick reference

- `health` — run the summary-first agent-infrastructure health probe
- `preflight` — run quick cleanliness plus non-mutating infrastructure checks
  (`pnpm portability:check`, `pnpm repo-validators:check`)
- `cleanup [--remove]` — list the leftover `.claude/worktrees/agent-*` worktrees with no
  uncommitted change; with `--remove`, remove them, and prune git's records of missing
  worktrees. A worktree with changes, or whose state cannot be read, is kept and named. Read
  the list first: it can name worktrees of other live sessions. Removal also loses a worktree's
  ignored files, such as `.env.local`, and the commits of a detached worktree that are on no
  branch

With no command, or with `--help` or `-h` anywhere on the line, it prints the help and does
nothing else. An option or argument that a command does not take is refused before anything is
done: the help is printed, then the error, last.

The `health` command is intentionally content-free by default. It reports
structural drift across command adapters, reviewer registrations, hook Policy
Spine coherence, practice-box state, and continuity-prompt freshness.

Examples:

```bash
pnpm agent-tools:claude-agent-ops help
pnpm agent-tools:claude-agent-ops health
pnpm agent-tools:claude-agent-ops preflight
pnpm agent-tools:claude-agent-ops cleanup
```

## `codex-reviewer-resolve` quick reference

- `<agent-name>` — print the repo-local Codex adapter path plus the canonical `.agent` files that the reviewer must load first
- `--json` — emit the same data as JSON for automation or audit logs

The resolver expects the live repo pattern: a central `.codex/config.toml`
registration plus a self-describing `.codex/agents/*.toml` adapter whose
`name` and `description` match the registry entry.

Examples:

```bash
pnpm agent-tools:codex-reviewer-resolve sentry-expert
pnpm agent-tools:codex-reviewer-resolve architecture-expert-fred --json
```

## `skill-evals` quick reference

Runs a canonical skill's declared evals (`<skill>/evals/evals.json`, the cases; `evals/trigger-validation.json`, the
trigger examples) through the host eval runner, `claude plugin eval`, and retains the evidence in the repository.

- `run --skill <canonical dir> --host-skill <name>` — project the fixtures into a temporary plugin whose skill is the
  host adapter's frontmatter over the canonical body (the files the adapter carries placed beside, each read from
  its canonical, since the adapter's copy has its relative links re-pointed for the repository; a link into a sibling
  skill's references is pointed at `references/<sibling>/` under the skill and the linked file is projected there
  from its canonical source, transitively, so the projected skill reads what the canonical links; a link to a
  sibling's `SKILL-CANONICAL.md` is left as written, the sibling being reached as a skill, via `--also`), run the cases with
  the with-without ablation and the trigger examples without one, and retain the runner's result, every run's trace
  and final answer, and a manifest (blob ids of every carried skill's canonical and adapter files and of the sibling
  references projected under it, the repository head, the runner configuration, the cases asked for and the cases
  that ran) under `<canonical dir>/evals/results/<started-at>/`, every machine-local path scrubbed
- `--also <canonical dir>=<name>` (repeatable) — carry another skill in the plugin, so a case that declares
  `skills_expected` (canonical names) can exercise a handoff to it; each expected skill gets its own fired indicator
- `evals.json` declares the suite's `standing`, trigger examples included: `real` when its prompts do not name the
  skill and a session with the skill is expected to decide better than one without it (see Evals in
  [`skill-canonical-template.md`](../.agent/skills/skill-canonical-template.md)), `placeholder` when that is not so, or
  not known. The run prints the standing on the line of every suite and keeps it in the manifest and the `--json` summary, so
  a placeholder's pass is not read as approval of the skill; a result kept under a manifest `schema_version` before
  1.5.0 carries no standing. A suite with no standing or another value is refused, and
  so is a `real` suite with a prompt that names its skill (`/name`, `name skill` or `skill name`, with or without the
  host prefix), since a session without the skill could then only say that it is missing. The skill-form validator
  reads the same file by the same reader, so both refusals also come at a push
- A case in `evals.json` may declare `workspace`, a list of `{ "path", "content" }` files the agent finds in its
  working directory when the case starts, for a method that reads a repository. Each path is relative, in letters,
  digits, `.`, `_` and `-`, with no dot segment, and names no session configuration (`.claude`, `.git`, `.mcp.json`,
  `CLAUDE.md`, `CLAUDE.local.md`, `AGENTS.md`, at any depth, in any case); two paths of one case that are the same,
  differ only by case, or are a file and a directory of it are refused. The files are projected as data under
  `workspaces/<case>/` at the plugin root, outside the eval directory (the runner takes every `case.yaml` below that
  directory for a case), and each such case gets one `scaffold.sh` whose text is the same for every case and copies
  the directory named after its own; no path or content is ever written into shell. The runner is passed `--scaffold`
  only for a suite whose selected cases declare a workspace, and runs the script as the operator in the agent's
  working directory, once per arm, so both arms find the same files (observed on the runner on 2026-12-10)
- A case may declare `writes`, a list of `{ "path", "assertions" }` files the agent is to leave in its working
  directory, new or edited, for a skill that exists for an act and not for an answer. The rules for a `workspace` path
  hold for each path, and a path may name a workspace file, which the agent then edits. Such a case is given Write and
  Edit, and no other tool beyond those every case has. The runner takes its grant for a whole suite, so the tool passes
  `--allow-tools 'Write(*)' 'Edit(*)'` only when a selected case declares `writes`, and every other case and every
  trigger example has both tools disallowed by name. Each declared file is kept, every machine-local path scrubbed,
  under `files/<case>.<arm>.<run>/` in the run's evidence, as `write-01.txt` for the first file, `write-02.txt` for the
  second and so on. A copy opens with two lines of the tool's own, the file's declared path and an empty line, so that a
  script the agent wrote is not taken for one of this repository's; the agent's text follows them. The judges read the
  agent's file and not the copy. A copy without those lines was kept before the tool wrote them. The manifest lists
  every one for every run that left a trace (`suites[].written`): the declared `path`, and in `kept` the copy, or
  `null` for a file the run did not leave, whose judges the runner then fails (observed on runner 2.1.358). A result
  kept under a manifest `schema_version` before 1.6.0 carries no such list. A file that was not declared is not kept.
  Read the kept files before you commit them, as you read the answers. For a case that writes, a symlink in the
  agent's working directory stops the run: the runner's folder is left in place and no manifest is written
- `project --skill <canonical dir> --host-skill <name> --out <dir>` — write the same projection for inspection; nothing
  runs
- `--suite all|cases|triggers`, `--case <glob>` (narrows within each suite; an emptied suite is not invoked; a glob that matches both a `case-` and a `trigger-` name is refused, and a suite whose result names a case it was not asked for fails before the next suite runs),
  `--ablation with-without|none`, `--runs <n>`, `--max-cost-usd <usd>` (the runner's ceiling; a run cut by it is
  recorded PARTIAL), `--judge-model <m>` (another judge than the measured one), `--model <m>`, `--max-turns <n>`, `--trigger-max-turns <n>`,
  `--timeout-seconds <n>`, `--keep-plugin`, `--json`
- Exit 0 done; exit 1 a named operational refusal (the kept plugin directory is named); exit 2 usage

Four facts of the runner shape the projection, read first-hand from its traces and its binary on 2026-09-27. The agent
under test runs in a temporary workspace, empty unless the case declares workspace files, and may read nothing outside
it except the plugin's own files, so the method reaches it through the plugin's skill file alone and is never placed
in the workspace: the without-arm, which has no plugin, has no route to the method (a workspace copy would have given
the baseline the text, which the first form of this tool did). A `tool_used` grader counts the call, not its outcome, so the skill-fired indicator is paired
with a trace check that no read under the plugin's `skills/` was refused. Its `input_match` is a regular expression
over the serialised input, and the Skill tool names a plugin skill `<plugin>:<skill>`, so the indicator is anchored
with a negative lookahead: `oak-specify` never counts `oak-specify-connection`. And the judge reads only the rubric,
so the rubric for the expected outcome says when the method's absence is correct. The runner's default score
threshold would exit 1 on any case below 1.0; the tool passes `--threshold 0` and reads pass, fail and score from the
result, which is the evidence.

Each case is judged by one `llm` grader per assertion (`graders/assertion-01.md`, `assertion-02.md`, …, numbered in the
fixture's order) and one for the expected outcome (`graders/expected-outcome.md`). An assertion about a written file has
a judge of its own too (`graders/write-01-assertion-02.md` is the second assertion about the first file), which is shown
that file and not the response; the judge of the expected outcome is shown the response and told which files it is not
shown. A judge's result is a majority of
pass or fail votes with no reason, so one judge over every assertion could not say which assertion failed. Every
grader carries weight 1: the runner scores a run as the weight of its passed scored graders over the weight of all of
them and passes it only at a score of 1 (read from the binary of runner 2.1.336), so a run passes only when every
assertion, the expected outcome and the readable check hold. The tool reads the same verdict from the graders, lists
every run that did not pass in the manifest (`suites[].failures`) and prints one line for each under its suite, the
arm named so a baseline failure reads as one:

```text
cases: 3 cases, ablation with-without, USD 1.20, failed runs 2, suite standing: placeholder (a pass does not show that the skill helps)
  FAIL case-01 with run 2: assertions 2, 4; expected-outcome
  FAIL case-01 without run 1: assertion 3
```

The verdict is the scored graders' alone, as the runner's is. A run that reached its turn limit after every scored
grader passed carries an error and is still a pass: it is listed under `suites[].notes` and printed as
`NOTE trigger-04-fires with run 1: passed, with error: …`, never as a failure. A judge with no verdict is told apart
from one that failed and still stops the run passing: the judges the runner skipped at the cost ceiling, and any
grader whose pass is recorded as null, read `not judged (cost ceiling): assertions 1, 2, expected-outcome` or
`not judged: assertion 2`; a run with no judge, such as a trigger example, is decided by its scored graders whatever
the ceiling skipped. A run whose recorded pass differs from what its graders show says so.

The expected outcome is judged on its own for every case, including a case whose expected outcome is that the method
is correctly not applied, which the one combined judge was told to decide by the assertions alone. Pass rates and
scores are therefore not like-for-like with results retained under a manifest `schema_version` before 1.4.0. Such a
result carries one grader named `assertions`; it is read the same way and reported as `assertions (one combined
grader, the assertion is not recorded)`.

The judge is the model that `JUDGE_MODEL` in `src/skill-evals/args.ts` names, unless `--judge-model` names another; the
manifest records which (`runner.judge_model`). It was measured against a reader's marks on kept answers, beside the lighter judge used before it, which
failed 23 of the 88 claims that an answer met, 19 of them in one skill: [the trial](docs/skill-eval-judge-trial.md). So a result whose
manifest says `the runner default`, or names another judge, does not compare with a new one, and its failed claims are
no evidence until somebody reads the answers. The measured judge errs too: a person still reads the answers that
decide something. Trigger results have no judge, so none of this applies to them.

Examples:

```bash
pnpm agent-tools:skill-evals run --skill .agent/skills/planning/user-value --host-skill oak-user-value --max-cost-usd 40
pnpm agent-tools:skill-evals run --skill .agent/skills/planning/user-value --host-skill oak-user-value --suite triggers
pnpm agent-tools:skill-evals run --skill .agent/skills/planning/plan --host-skill oak-plan --also .agent/skills/planning/user-value=oak-user-value --case case-04 --max-turns 40
pnpm agent-tools:skill-evals project --skill .agent/skills/planning/user-value --host-skill oak-user-value --out ../inspect
```

The runner is a per-user install resolved by name on the operator's PATH: the run already loads the repository's own
skills into an agent under `--trust-plugin`, so PATH resolution adds no trust boundary the run does not already cross;
only suites the repository authored are run, those that let the agent write files included.

## `codex-exec` quick reference

- `last-message [--format text|json] [--strict]` — read a `codex exec` JSONL stream from stdin and print the final assistant text
- `command-records [--format text|json] [--strict]` — read a seat's whole rollout from stdin and summarise what the harness recorded: the commands it ran per turn, every exec call accounted, refused or unaccounted, and every command carrying a forbidden shape of `.codex/rules/seat-landing.rules`, rendered by allowlist; `--strict` exits 1 on a shape that ran, an unaccounted call or unreadable evidence

Both read the harness's own records, never the model's text (ADR-180 §2).

## Repo gate status

`agent-tools` checks currently run via:

- `pnpm agent-tools:build`
- `pnpm agent-tools:lint`
- `pnpm agent-tools:test`
- `pnpm agent-tools:test:e2e` (the E2E suites, the contract validators and every smoke)

### The smoke suite

`test:e2e` runs the E2E suites, the two contract validators, a build, and then the smoke suite:
every `smoke-tests/*.smoke.ts`, discovered from the directory by
`dist/src/bin/run-smoke-tests.js` rather than listed, so a new smoke file is gated as soon as it
exists. Each smoke runs as `node --import tsx <file>` from the package root, as the runner's direct
child, in UTF-16 code-unit order (code-point order for ASCII names). Every smoke runs even after a failure, and the suite fails when any
smoke fails or is killed by a signal, or when none is found. The runner takes no arguments;
`--help` prints its usage.

Every smoke in the directory is on the PR-check path, since CI runs `test:e2e`, so no smoke may
reach the network
([ADR-161](../docs/architecture/architectural-decisions/161-network-free-pr-check-ci-boundary.md)).

One smoke runs alone after a build, from `agent-tools/`:

```bash
pnpm agent-tools:build
cd agent-tools && node --import tsx smoke-tests/<name>.smoke.ts
```

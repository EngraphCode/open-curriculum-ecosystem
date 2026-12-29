# Developer Experience

What a developer sees and feels while working in this estate: the
session surfaces that carry information to you, the feedback loops that
answer your changes, and where each one is documented in depth. This
is the index and the statusline deep-dive; the practical
how-do-I-direct-the-work guide is
[Working with this Repo for Devs](working-with-this-repo-for-devs.md).

## The surfaces you work through

- **Your chat session** — the primary channel. Opening moves, directing
  the work, and what the agents do around your ask:
  [Working with this Repo for Devs](working-with-this-repo-for-devs.md).
- **The statusline** — the always-on glance surface at the bottom of a
  session. Covered in depth below; the Claude Code statusline is by far
  the most capable and the most complex.
- **Owner-attention cards** — decisions and actions that need a human
  land as visible cards at their action moment, never as ambient queue
  items buried in prose.
- **Pull requests and tickets** — the work's outward projection: PRs
  carry the change and its review; Linear tickets carry schedule state
  and point at repository knowledge, never replace it.
- **Claude Code plugins** — the project settings switch on SonarQube's alone.
  The others come back when needed: `frontend-design` with work on the
  frontend, `elastic` when a search service is built, `mcp-server-dev` with work
  on MCP servers, and the rest when work needs what only they give.

## The feedback loops that answer your changes

- **Quality gates** — `pnpm check` and the per-workspace gates;
  reference: [Build System](build-system.md) and
  [Tooling](tooling.md).
- **Hooks** — pre-commit scans what is staged for secrets, checks the format and
  Markdown of staged files and lints changed workspaces; pre-push runs the whole
  of `pnpm check`; policy hooks block known-hazardous operations with an
  explanation and a citation rather than failing silently.
- **Validators** — repo validators (plan corpus, collaboration state,
  design-system consistency, and friends) run at pre-push and in CI;
  reference: [Build System](build-system.md).
- **When something looks wrong** —
  [Troubleshooting](../operations/troubleshooting.md), including the
  statusline payload-diagnosis walkthrough referenced below.

## Statuslines

Statusline support varies widely by platform, and not every platform
renders one of its own: Claude Code runs the full adapter below, and Codex receives its
identity as SessionStart context rather than a live statusline. The estate's identity
derivation (PDR-027 display names) is platform-shared — the same
session seed derives the same name everywhere — but what each platform
can _display_ ranges from a bare session title to the full Claude Code
glance surface below. The authoritative support matrix lives in
[agent-tools docs/agent-identity.md](../../agent-tools/docs/agent-identity.md).

### The Claude Code statusline

The most complex statusline in the estate: a multi-row glance surface
rendered by the built adapter
`agent-tools/dist/src/claude/statusline-identity.js`, invoked through
the project shim `.claude/scripts/statusline-identity.mjs` (wired in
`.claude/settings.json` `statusLine`, invoked both when the session's
UI state updates and on the fixed `refreshInterval` timer configured
beside it — the timer is what keeps countdowns moving in an idle
session).
Claude Code pipes a JSON payload to the command on every invocation; the
adapter renders what the payload and the repository's coordination
state support, and deliberately drops what is absent.

#### What the rows show

- **The `needs you:` line** — above everything else, in yellow, and only when
  it has something to say. It names the Claude Code sessions of this user on
  this computer, in any repository, that wait for a person: with a question, a
  permission prompt, a sandbox request or a worker's request. The longest wait
  comes first. A name ends at its first bracket, and a session with no name shows
  the first six characters of its id. A menu left open in a window is not named.
  Names that do not fit in the window are counted: `needs you: Kestrel +3`.
  `needs you: ?` means that it cannot be told whether anybody waits, and
  `needs you: ? · Kestrel` that others may wait too: see
  [Where the `needs you:` line comes from](#where-the-needs-you-line-comes-from).
- **Identity row** — the session's derived agent name and join-key
  prefix, e.g. `Panther rides Midnight (7efb00)`, and 🪶
  beside it while a live ArcAngel rapid-comms channel involves this
  session. One icon always shows, and says whether you are taken to be at this
  computer: 💻 for here, 🚶 for away, and ❔ for no answer this time. See
  [Where here or away comes from](#where-here-or-away-comes-from).

  Two marks may follow the name: `Lead` on the
  [Lead Coordinator's](../../.agent/sub-agents/roles.md) own session, and
  `finished: <job>` on a session whose job the Lead Coordinator has signed
  off. See
  [Where the two marks come from](#where-the-two-marks-come-from).

- **Model and usage row** — the model name, then the usage gauges:
  `ctx:` (context-window %), `s:` (session / five-hour usage %), `w:`
  (weekly / seven-day usage %); the two rate-limit gauges append a
  reset countdown where the payload provides one (`ctx:` never carries
  one).
- **Git location rows** — two layouts. In the primary or a solo
  checkout, two rows: the checkout name, then its working branch. In a
  linked-worktree session, three rows: the primary checkout's name,
  the primary's branch prefixed `primary:` (context, non-bold), then the
  worktree's own name and working branch together — so the FIRST row
  in a worktree session names the primary, not the current checkout.
  The branch the session is on is the bold one, and a trailing `*` on
  it marks a dirty tree; a dim `e:<level>` reasoning-effort token
  (when the payload carries one) is appended to the row naming the
  current checkout — its name row in the two-row layout, the combined
  worktree row in the three-row layout.
  Location facts fail LOUD: an unexpected git error renders a visible
  token, never a silent fallback.
- **The bell** — on the identity row, and only if you switch it on with
  `PRACTICE_STATUSLINE_ENABLE_BELL`. It says how many things wait for you:
  `🔔3` in bold yellow, or nothing at all when none does. `🔔3 (2h)`, dim, is the
  last number known and its age, when nothing has checked for more than an hour.
  `🔔?` means that it cannot be told how many wait. The bell links to the list.
  See [Where the bell comes from](#where-the-bell-comes-from).
- **The logo column** — absent unless you ask for it in your own settings: one
  organisation's logo, and a Christmas tree from 1 December to 6 January (see
  the controls below). A logo with several frames moves one frame at each
  redraw. The text comes first: where the window is too narrow for the logo and
  the whole of every row beside it, the logo and the rule under it are left out
  for that redraw. Where the width of the window is not known, the logo shows.

#### Where here or away comes from

Each redraw asks the same rules as `pnpm agent-tools:presence`, which sessions
use before they put a question to you. That command also prints the reason.

- 🚶 shows when you said that you are away, when the screen is locked, when a
  session's question has stood for over ten minutes with nothing answered, or
  when no key or mouse was used here for over 15 minutes. It also shows when the
  Mac answers a reading with a failure.
- 💻 shows when none of these holds.
- ❔ means no answer this time: a reading of the Mac took longer than 200
  milliseconds, the look-up of which sessions still run took longer than 1000, a
  program could not be started, something else went wrong in the asking, or this
  computer is not a Mac. The command waits longer for a slow reading of the Mac,
  so it may still answer.

It is a best guess, and can be wrong. 💻 stays for up to 15 minutes after you
walk away from an unlocked screen. 🚶 shows while you read without touching a key
or the mouse, and while you work from another device by remote control. If you
said that you are away, 🚶 stays until you say that you are back:
`pnpm agent-tools:presence back`.

#### Where the `needs you:` line comes from

Claude Code keeps a small file for each running session, `<pid>.json` in the
`sessions` folder of `~/.claude`, or of the folder that `CLAUDE_CONFIG_DIR`
names. Each statusline reads those files itself at each redraw. It starts a
program only when a session is about to be named, or when a file cannot be told:
`ps` then says whether the process that wrote the file still runs, since a
window that died can leave its file, and its process number can be used again.

The line shows `?` when:

- the folder cannot be read, as on a computer where Claude Code has never
  written such files;
- the file of the session whose statusline it is, is not there;
- the file of a running process does not parse, does not say which process and
  session wrote it, holds a status with no time to it, or holds a status or a
  reason to wait that the code does not know;
- a session still has no status in its file a minute after it started;
- it cannot be looked up when a process started.

**The files are Claude Code's own.** Its documentation says that they exist,
and not what is in them, so a new version may change them. If the `?` stays
after an update of Claude Code, that is the first thing to suspect: compare the
files with `agent-tools/src/claude/claude-session-file.ts`. The way back is
[`claude agents --json`](https://code.claude.com/docs/en/agent-view#list-sessions-as-json),
which is documented and gives the same facts. It is slower, since it starts a
program.

#### Where the two marks come from

The Lead Coordinator writes them by hand in
`.agent/state/collaboration/lead.txt`, in the primary checkout of the
repository that the sessions were started in. Git ignores the file, so it
belongs to one computer:

```text
lead: a1b2c3 2026-12-24T16:30:00Z
finished: d4e5f6 the new names of the roles
```

- `lead:` names the Lead's session, by the first six characters of its id, which
  the statusline shows after the name, and gives the time of writing in UTC,
  read from the clock. There is one such line; with two correct ones,
  neither session is marked.
- `finished:` names a session and its job. The line is added after the job is
  signed off, and removed when that session gets a new job.

The name of a long job is cut short to fit the window, and then ends in `…`. In a
window too narrow even for that, the name of the session is cut as well, and then
its id goes, so that the mark is still seen.

The marks stay until the file is changed, however old it is. The file shows who
the Lead is, and never decides it. Apart from spaces at either end, a line of any
other form shows nothing, and so does one with a control character in it, or one
that changes the direction of writing or breaks the line.

#### Where the bell comes from

A program that is not part of the statusline counts what waits for you, and
writes `.agent/state/collaboration/owner-jobs.md` in the primary checkout of the
repository that the session was started in. Git ignores the file, so it belongs
to one computer:

```text
<!-- Written by a program. Do not edit: the next run writes it again. -->

link: https://example.com/list
checked: 2026-03-04T11:59:00Z
tried: 2026-03-04T11:59:00Z
waiting: 3
```

`checked` is the time of the last check that worked, and `tried` the time of the
last one made. Where no check has ever worked, the file has `link` and `tried`
alone. The bell shows `?` when:

- the last check that worked is more than an hour old, or there was none, though
  something has tried within the hour;
- no check has ever worked, however old the last try is;
- a time in the file is still to come;
- the file is missing or in any other form, or the primary checkout cannot be
  found. Only then is the `?` no link.

#### Why a segment may be absent

The adapter drops absent fields rather than rendering stale
placeholders (a genuine `0` is a value and renders as `0%`):

- The **session and weekly usage gauges** render only when the payload
  carries `rate_limits` — Claude Code includes it only for Claude.ai
  subscriber auth, only after the first model response in the session.
  Console API-key billing never populates it.
- The **🪶** needs the rapid-comms folder to be readable from the primary
  checkout, and a channel there that names this session's agent and was
  written in the last 30 minutes.
- The **`Lead` and `finished:` marks** need `lead.txt`. Where the file is
  missing or cannot be read, no mark and no warning is shown.
- **Cosmetic details** (dirty mark, worktree name, 🪶) degrade to
  absent on read failures; only the location facts fail loud.

#### Environment controls

Set per-machine in `.claude/settings.local.json` under `env`. This one shows
the Oak National Academy logo, and holiday logos in their season:

```json
{
  "env": {
    "PRACTICE_STATUSLINE_ORG": "oak",
    "PRACTICE_STATUSLINE_ENABLE_HOLIDAYS": "true"
  }
}
```

- `PRACTICE_STATUSLINE_ENABLE_BELL` — `true`, in lower case, switches on
  [the bell](#where-the-bell-comes-from). With any other value, or none, its file
  is not read and nothing of it shows.
- `PRACTICE_STATUSLINE_ORG` — the organisation whose logo to show: `oak`
  (Oak National Academy), `jcdotnet`, `engraph` or `practice` (the Practice).
  Unset or blank, there is no logo. A name that matches none shows no logo
  and a loud statusline warning that lists the names.
- `PRACTICE_STATUSLINE_ENABLE_HOLIDAYS` — `true` (case-insensitive) shows a
  holiday's logo while the holiday lasts, in place of the organisation's if
  there is one. Christmas, from 1 December to 6 January by the computer's
  local date, is the only holiday. Unset, blank or `false`, there are none;
  any other value renders a loud statusline warning.
- `PRACTICE_STATUSLINE_MOTION` — set to `off`, `static`, `none`, or
  `reduce` (case-insensitive) to hold the logo on its first frame; other
  values leave motion on. The logo moves only when the statusline is
  redrawn: on session events, and on the `refreshInterval` timer in
  `.claude/settings.json`.
- `PRACTICE_STATUSLINE_LOG_FILE` — the diagnosis log: a path ending `.log`
  (absolute, or relative to the project directory in `CLAUDE_PROJECT_DIR`)
  makes the adapter append one timestamped line per invocation carrying
  the stdin payload as received (terminal line breaks stripped, interior
  line breaks collapsed to spaces, every other byte preserved); unset
  or blank means no logging, any other non-`.log` value renders a loud
  statusline warning even on payloads that otherwise render nothing, and
  write failures are swallowed (the statusline never breaks for its own
  diagnostics). The log grows unbounded and carries session ids and
  paths — delete it after the diagnosis. Walkthrough:
  [Troubleshooting §Statusline Segments Missing](../operations/troubleshooting.md#statusline-segments-missing-or-payload-diagnosis).

Quick reference (same controls, terser):
[agent-tools README §Claude statusline quick reference](../../agent-tools/README.md#claude-statusline-quick-reference).

### Other platforms

Codex sessions receive
the derived identity as injected context through their SessionStart
hook; the Codex session title and statusline are user-owned host
surfaces the repository tooling does not populate, unlike the Claude Code title (a user can apply
the name with Codex's own `/rename`). The current per-platform state,
including the Codex statusline item allowlist note, is tracked in
[agent-tools docs/agent-identity.md](../../agent-tools/docs/agent-identity.md).

## Further reading

- [Working with this Repo for Devs](working-with-this-repo-for-devs.md)
  — directing the work day to day.
- [Tooling](tooling.md) and [Build System](build-system.md) — the
  command and gate estate.
- [Troubleshooting](../operations/troubleshooting.md) — when a surface
  disagrees with you.

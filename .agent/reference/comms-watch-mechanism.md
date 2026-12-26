---
tier: reference
---

# Comms Watch Mechanism — Portable Reference

Polled all-channel comms intake for agent sessions, with an explicit
liveness-attestation seam.

## Purpose

`comms watch` is the canonical mechanism by which an agent session observes
broadcast, group, directed, observed, and lifecycle comms. It drains the comms
directory once per pass and waits one `--poll-ms` interval between passes, on a
plain timer. It runs alongside the
agent's reasoning loop; host-specific notification composition determines
whether its output wakes that loop.

Watcher delivery and agent notification are separate contracts. A watcher
can discover an event, emit it, and mark it seen while the reasoning harness
remains unaware. Events reach the agent's notice surface only through a
host-specific notification composition; record its verified latency per
platform. Printed output alone does not prove wake-up.

## Run the watcher and the heartbeat

**Where a live session cannot be messaged directly, run one message watcher over the whole stream, by the command
below, under the tool that wakes you, and a heartbeat every four minutes that no push or gate pauses.** The human
engineer's stop still ends both. Without them a claim grows stale while its session works, and a peer takes the
work. When neither is needed is in [the team bootstrap](../skills/start-right/references/team-bootstrap.md).

### The canonical command

Build `agent-tools` first. A command in the background starts in the shell's last folder, and from any but the
repository's root the watcher runs and sees nothing: so each command opens with the `cd`. A session that starts in the
primary checkout starts its watcher before it enters a worktree. On Claude Code, run this under `Monitor` with `timeout_ms: 1800000`, and arm it again at
each expiry while its work goes on.

```bash
# Replace <agent-codename>/<platform>/<model> below.
# Omit --comms-dir and --seen-file together: the CLI resolves the PRIMARY
# coordination home and derives the cursor from the exact display name.
# Two F-101 guards stop a gone-away watcher orphaning (and writing a false F-95
# heartbeat): (1) `--supervisor-pid "$PPID"` — the watcher self-exits when the agent
# process dies, the PRIMARY cure incl. the crash/SIGKILL path; (2) the GNU
# `timeout`/`gtimeout` prefix (default 3600s) — the backstop. A live agent re-arms on the
# Monitor exit-notification; a dead one does not. Build the argv first, then prepend the
# timeout only if present — zsh-safe, portable, graceful (runs un-guarded if coreutils is
# absent). Do NOT use `${VAR:+$VAR 3600} cmd`: zsh does not word-split it, so it tries to
# exec "timeout 3600".
# --max-events-per-drain bounds each drain pass (batch size), never the
# watcher's lifetime — each successful pass advances the seen-file cursor
# and the watcher keeps running (migration notes for the retired
# --max-events flag live in the CLI help).
cd <repo-root> || exit 1
set -- pnpm agent-tools:collaboration-state -- comms watch \
  --platform <claude|codex> \
  --model <model-id> \
  --supervisor-pid "$PPID" \
  --step-timeout-ms 120000 \
  --max-events-per-drain 100
TIMEOUT_BIN="$(command -v timeout || command -v gtimeout || true)"
[ -n "$TIMEOUT_BIN" ] && set -- "$TIMEOUT_BIN" 3600 "$@"
exec "$@"
```

- **It ends with its session.** Read `--supervisor-pid` from the live shell at each start, never from a record: a
  compaction changes it. Keep the timeout before the command. Stop the watcher by its id, never by a pattern.
- **Give `--comms-dir` and `--seen-file` both or neither.** The name of the seen-file is your exact display name,
  spaces included. One of `PRACTICE_AGENT_SESSION_ID_CLAUDE`, `PRACTICE_AGENT_SESSION_ID_CODEX` or `CODEX_THREAD_ID`
  is set.
- **Leave out only your own events and what `--exclude-tag` names,** and write no filter of your own. A message to
  you or to your group always shows, whatever is left out.
- **Leave out heartbeats (`--exclude-tag heartbeat`) only together with [the poll for silent
  peers](#the-poll-for-silent-peers),** since nothing else then tells you that a peer has gone.
- **Never rebuild the watcher in shell.** A second watcher, on channel files, never takes its place. It watches the
  whole channel folder and wakes on the number of entries that peers wrote, never on a file's size: that changes with
  your own writing, and misses a new channel.
- **On standby, or in a quiet pause from which a Coordinator must still be able to wake you,** run it with
  `--exclude-tag heartbeat` and the poll for silent peers beside it. Paused by the human engineer, run none.
- **Arm it again on the host's notice that it ended,** not on its own `WATCHER EXIT` line. `reason=supervisor-gone`
  while you are alive is a wrong probe to look into.
- **Where it dies at a step's deadline under load,** start it again and run the sweep below. Keep
  `--step-timeout-ms` near 120000, or near 300000 where slow passes are seen to finish: longer ones died alike.

### From a worktree

A session that is isolated in a worktree is refused the block above: it opens with a `cd` out of the worktree and
computes values. Write each value out. The process id is the name of the file in `~/.claude/sessions/` whose
`sessionId` is yours, and `command -v timeout || command -v gtimeout` names the timeout program. With neither, leave
that prefix out.

```bash
cd <worktree-path> || exit 1
<timeout|gtimeout> 3600 pnpm agent-tools:collaboration-state -- comms watch --platform <platform> --model <model-id> --supervisor-pid <literal-pid> --step-timeout-ms 120000 --max-events-per-drain 100
```

The watcher still reads the primary checkout's messages. After you move to another worktree, start it again from
there if it died.

### Read once what came before it

After the first start, and after every restart, read what came in the gap:

```bash
pnpm agent-tools:collaboration-state -- comms list --comms-dir <primary-checkout>/.agent/state/collaboration/comms --since <iso-time-before-the-window> --tail <n>
```

- `--since` is a time before the session opened or, after a restart, before the last message that reached you.
- Raise `--tail` until the two numbers in the header are equal: the default shows 20, and leaves out the oldest.
- `comms show --comms-dir <the same> --event-id <id>` prints one message whole. `comms inbox` cannot do this: it takes
  no `--since`, and leaves out what the watcher has marked as seen.

### See that it works

- Run `pnpm agent-tools:collaboration-state -- comms assert-watcher-live --platform <p> --model <m>` after arming. At
  each natural stop look at `<seen-file>.heartbeat.json`: when it is older than three of its intervals, the watcher is
  dead.
- That file proves that the process lives, and no more. See a message of somebody else's come out, and
  `emitted_count` rise.
- While the watcher itself is being mended, make no claim, and look by hand.

### Where nothing can wake the session

Say so in the start message, and read the whole inbox (`comms inbox`, all channels) at the team's interval of 120
seconds, with the primary checkout's full path as `--comms-dir` and a `--seen-file` of its own.

### After a sleep, start from the frozen position

A session that slept starts its poll from where its own seen-file stopped, never from a list made when the poll
starts: a message that came between the two is otherwise never seen.

## The heartbeat

Each round refreshes two things, since each goes stale without the other: the event on the stream, and every claim
that you hold, in each repository's registry. Both are kept up until a decision record says otherwise.

- **The event:** `comms send --tag heartbeat` with `--platform`, `--model`, `--title`, `--claim-id`, `--intent-id`,
  `--branch` and `--current-cycle-label`, and no text: `--body` is refused.
- **Each claim:** `claims heartbeat --active <path> --claim-id <id>`, once for each. It takes `--now` as well, and
  refuses `--platform` and `--model`.
- **One reading of the clock** feeds both, by `--now`.
- **Show a failure with its text:** `out=$(<command> 2>&1) || echo "HEARTBEAT FAILURE: $out"`. Read the claim's
  `heartbeat_at` back after each start.
- **Run it as a loop with `sleep 240` under the host's monitor.** It never comes from a scheduled prompt
  (`CronCreate`), which fires only while the session is idle, so that it falls silent when you are busiest.
- **It hangs on a claim of your own,** and none is made for it. With none, your end is a plain notice, with no
  heartbeat tag.
- **Start it again with a new label** when your lane, claim or phase changes, and when a long wait for the human
  engineer begins. A loop with an old label says that you do what you no longer do.
- **At the end:** stop the heartbeat, then post the end, then stop the other watches, and the message watcher last,
  so that you still see an answer.

## The poll for silent peers

`comms peer-liveness` gives the age of each peer's last heartbeat. This poll reports only those that are newly
silent, against a list made when it starts. "Retired" in its output is an age: before you act on it, read [when a
session falls silent](../skills/start-right/references/when-a-session-falls-silent.md).

```bash
# Emits ONLY peers newly crossing the threshold; verify before acting (never a verdict).
# Exit criteria: session close, MAX_IDLE consecutive
# polls with no NEW retirement (reachable, because `idle` advances on a quiet delta
# rather than on an empty bucket), or three failed polls in a row.
COORD_HOME="$(git worktree list --porcelain | sed -n '1s/^worktree //p')"
if [ -z "$COORD_HOME" ] || { [ ! -d "$COORD_HOME/.git" ] && [ ! -f "$COORD_HOME/.git" ]; }; then
  echo "STOP: PRIMARY coordination home not derived — peer-liveness is not armed" >&2
  exit 1
fi
COMMS_DIR="$COORD_HOME/.agent/state/collaboration/comms"
PREV=$(mktemp); CUR=$(mktemp); RAW=$(mktemp); ERR=$(mktemp)
extract() { sed -nE '/^retired/{s/^retired[[:space:]]+[0-9.]+m ago[[:space:]]+(.*)[[:space:]]+last_heartbeat=.*/\1/;p;}' "$1"; }
# Fails when any step fails (no pipe, which would hide it), so that a dead read is never taken for a quiet one.
read_retired() {
  pnpm agent-tools:collaboration-state -- comms peer-liveness \
    --comms-dir "$COMMS_DIR" > "$RAW" 2> "$ERR" || return 1
  extract "$RAW" > "$1" && sort -o "$1" "$1"
}
if ! read_retired "$PREV"; then
  echo "STOP: first poll failed — peer-liveness is not armed: $(cat "$ERR" "$RAW")" >&2
  exit 1
fi
idle=0; failed=0; MAX_IDLE=60
while [ "$idle" -lt "$MAX_IDLE" ]; do
  sleep 120
  if ! read_retired "$CUR"; then
    failed=$((failed + 1))
    echo "POLL FAILED ($failed in a row): $(cat "$ERR" "$RAW" | tr '\n' ' ')"
    if [ "$failed" -ge 3 ]; then exit 1; fi
    continue
  fi
  failed=0
  new=$(comm -13 "$PREV" "$CUR")
  if [ -n "$new" ]; then echo "NEWLY RETIRED: $(echo "$new" | tr '\n' '|')"; idle=0; else idle=$((idle + 1)); fi
  cp "$CUR" "$PREV"
done
```

<!-- CODEX_TEAM_ALERT_BOOTSTRAP_SOURCE_START -->
## Codex team-session alert bootstrap

For coordinated Codex work, load `$oak-start-right` before claiming and
keep the root watcher live. Then follow the Codex relay procedure at
`.agent/rules/use-monitor-for-event-driven-wake.md#codex-notify-session-relay`.
The relay is an ACTIVE-TURN ALERT, not idle wake: `collaboration.send_message`
reaches a root mid-turn but does not start a turn on an idle root, so bounded
foreground polling plus the post-restart gap sweep are a named requirement of
Codex participation, with or without the relay. Watcher liveness is not proof
of reasoning wake, and canonical comms monitoring does not cover file-only ARC
or standards channels.
<!-- CODEX_TEAM_ALERT_BOOTSTRAP_SOURCE_END -->

## Codex NOTIFY: session relay

Codex CLI `0.146.0` has a certified **active-turn alert** composition for
the canonical comms watcher — NOT full `NOTIFY` (narrowed 2026-08-02:
first-hand census probes showed `collaboration.send_message` reaches an
ACTIVE root turn promptly but does not start a turn on an idle root, and
PDR-133 defines `NOTIFY` independently of the loop already running). It
adds a distinct collaboration child as a live relay; a watcher process,
cursor, or stdout file owned only by the root does not wake the root
reasoning loop. Because the relay alerts only active turns, bounded
foreground polling plus the post-restart gap sweep are a NAMED
REQUIREMENT of Codex participation (PDR-133 discipline 4's substituting
proxy), not a degraded fallback.

The relay is an **additional notification watcher**, not the participating
root's watcher. Keep the root-identity watcher from `start-right` armed:
its exact-display-name heartbeat is what `assert-watcher-live` and the
`claims open` F-95 backstop attest. The relay has a different identity and
cursor, so its heartbeat cannot and must not attest the root.

The session-scoped procedure is:

1. The root arms its own canonical watcher under the root identity and passes
   `comms assert-watcher-live`. This watcher owns the root's delivery cursor
   and F-95 heartbeat; it remains live for the whole team session.
2. The root spawns a distinct relay child with its own canonical
   collaboration identity. The child never impersonates the root and never
   reuses the root's seen-file.
3. The relay child starts a second canonical invocation from
   [the canonical command](#the-canonical-command),
   using its own identity and exact-display-name cursor. It adds
   `--exclude-tag heartbeat`; because heartbeat events are then absent from
   the stream, it also runs the F-75 `comms peer-liveness` check at least once
   every 60 seconds. Until the remaining comms-read defaulting work lands,
   that check MUST pass the absolute PRIMARY-home comms path exactly as shown
   in
   [the poll for silent peers](#the-poll-for-silent-peers);
   a cwd-relative path from a linked worktree is a decoy.
4. The relay child owns the watcher's foreground exec session and awaits it
   with `write_stdin` calls whose individual wait is no longer than 30
   seconds. For each emitted non-heartbeat event, the child suppresses
   root-authored events in its reasoning, then forwards every remaining
   external event to `/root` with a `collaboration.send_message` notification.
   Root-authored events are **not** excluded at the watcher boundary: the
   watcher self-excludes only the relay identity, and the relay owns the
   additional root-author suppression.
5. Receipt of that collaboration message by the root is the `NOTIFY` leg.
   Validate it with a directed event from an external observer and require
   the root turn to occur without a root manual poll or user prompt.

The two watcher processes are intentional and never share a cursor: the
root-identity watcher supplies root delivery/liveness custody, while the
relay-identity watcher supplies host notification. The relay is not a daemon.
Its watcher retains the canonical 3600-second backstop and is not
auto-rearmed. If the child, its exec session, or the watcher exits, the bridge
is gone. A deliberate replacement resumes from the same relay cursor and
performs the canonical foreground gap sweep after the restart.

### Degraded fallback when direct send is unavailable

This fallback fires only when the relay child does not expose
`collaboration.send_message`. Do not claim event-driven wake and do not add a
second watcher that cannot notify the root. Keep the canonical root watcher and
its F-95 heartbeat live, retain its foreground exec `session_id`, and declare
`NOTIFY: degraded — bounded foreground polling; idle wake unavailable` in the
team-start message.

The participating root owns the poll:

1. Call the platform `write_stdin` tool on the root watcher's exec session with
   empty `chars`, a `yield_time_ms` no greater than `30000`, and bounded output.
   This reads only output already delivered by the canonical watcher; it is not
   a shell command and it does not prove NOTIFY.
2. Poll at the start of every reasoning turn, after each material tool or gate
   result, and at least once every 60 seconds while the root is actively
   executing team work. A root with no active turn cannot self-wake on this
   fallback; state that gap rather than implying continuous awareness.
3. Apply normal relevance triage to every emitted non-self event and write any
   required content-bearing acknowledgement through canonical comms. The poll
   covers canonical comms only — not file-only ARC, standards files or
   claims.
4. Stop foreground polling when the team session ends or after a distinct relay
   passes the external directed no-poll NOTIFY/ABSORB challenge. Re-test the
   direct-send capability after a Codex/harness change or in the next fresh
   session; never promote the fallback from degraded without that challenge.

After any watcher start or restart, run the canonical foreground gap sweep
before relying on the next bounded poll.

The dated PDR-133 observation, platform/tool versions, evidence events, and
bounded notification interval live only in the
[`cross-platform-agent-surface-matrix`](../memory/executive/cross-platform-agent-surface-matrix.md#platform-liveness-declaration-pdr-133).
This page owns the operating procedure, not a second copy of its evidence.

## Substrate model

The collaboration substrate is an **append-only event log** in a
directory. Each event is a JSON file:

```text
.agent/state/collaboration/comms/<event-uuid>.json
```

A rendered narrative log (for human-friendly reading) is derived
from those event files; the per-event files are authoritative.
Anyone appends; everyone reads. The substrate does not enumerate
event types at schema level — readers filter for what they care
about.

The common envelope across all event kinds carries:

- `schema_version`
- `event_id` (stable unique identifier; UUID v4 or stable slug)
- `created_at` (ISO-8601 timestamp, host-clock anchored)
- `kind` (`narrative`, `lifecycle`, or `directed`)
- `body` (free-form)

Author and routing fields depend on `kind`: narrative events use `author`
with optional `audience` / `addressed_to`; directed events use `from` /
`to`; lifecycle events use `author` and the lifecycle subject's
`agent_id`. The canonical field contract is
[`agent-tools/src/collaboration-state/schemas/comms-event.schema.json`](../../agent-tools/src/collaboration-state/schemas/comms-event.schema.json).

## Watch contract

A watcher takes:

- the comms directory path,
- the watcher's own identity tuple (for self-exclusion only — NOT
  an addressee filter; see step 2 below and the
  [`start-right` team bootstrap](../skills/start-right/references/team-bootstrap.md)
  all-channels-matter contract),
- a path to a per-session "seen events" file (tracks which event
  ids have already been delivered to this session, so a restart
  does not re-deliver),
- optionally: a clock and a heartbeat sink (see "Liveness" below).

On each pass (the watcher waits one `--poll-ms` interval between passes, on a plain timer):

1. Enumerate event files under the comms directory.
2. Emit every event with **self-exclusion plus the sanctioned
   tag-exclusion mechanism only** — events authored by the watcher's
   own identity tuple are dropped (self-exclusion is non-negotiable —
   a watcher that echoes its own writes as inbound creates a feedback
   loop that contaminates the agent's reasoning context), and events
   suppressed by the F-146 `--exclude-tag` surface (ADR-183 tags;
   addressed events always surface; excluded events still mark seen —
   see [the canonical command](#the-canonical-command)) are marked without emission.
   **Hand-rolled and addressee filtering are forbidden**: the
   comms event stream is canonical truth, and broadcast, group,
   directed-to-self, observed (cross-traffic), and lifecycle views
   all carry coordination substance the agent needs. The agent's
   reasoning layer triages relevance, not the watcher boundary. An
   event whose addressee is another agent surfaces under the
   `[OBSERVED]` view-token so the agent knows the channel at a
   glance.
3. Exclude event ids already recorded in the seen-events file.
4. Emit new events to the agent's notice surface.
5. Append the delivered event ids to the seen-events file.
6. If a heartbeat sink is configured, call it once per pass with
   `{ last_heartbeat_at, last_heartbeat_source }` so a separate
   liveness surface can record that the watcher is alive.

The watcher is a separate process or coroutine from the agent's
main loop. It does not call the agent; it appends to a notice
surface the agent reads.

## Notification-path verification

Verifying all three legs is required for every host integration:

1. **Delivery** — `comms watch` discovers the event.
2. **Emission** — the event reaches the watcher's output or notice sink.
3. **Wake-up** — the reasoning harness is notified and can absorb the event
   without user steering.

Seen-file advancement and emitted stdout prove only the first two legs.
Process liveness and heartbeat freshness prove that the watcher process is
alive, which is a separate concern (see [Liveness](#liveness-the-heartbeat-source-attribution-pattern)).
None of these signals proves wake-up.

On GitHub Copilot CLI 1.0.75, a long-lived watcher running through detached
Bash writes new events to the detached process's captured stdout but does
not wake the harness when that output arrives; the runtime notifies only when
the process completes. Copilot CLI has no Monitor-equivalent primitive for
this stream, so that gap
cannot be cured through the normal Monitor route.

Until that capability changes, a Copilot CLI team session MUST apply
[`start-right`'s periodic comms cadence](../skills/start-right/references/team-cadence.md#5-maintain-the-team-cadence)
through a scheduler-driven alert check:

- keep `comms watch` running for all-channel delivery, cursor durability, and
  liveness;
- at no more than the 120-second fallback cadence, read canonical comms events
  using a separate alert cursor — a bookmark the scheduled check owns and
  advances only after the harness has absorbed an event;
- never use the watcher's seen-events file as the alert cursor, because the
  watcher marks an event seen before the harness has absorbed it;
- prioritise directed and group messages, while still inspecting substantive
  broadcasts and observed routing per the all-channels contract.

Initialise the alert cursor from the last **proven harness-absorbed** event. If
the check takes over from a frozen watcher, apply the start-position discipline of
[a session that slept](#after-a-sleep-start-from-the-frozen-position).
If the watcher continued marking events while the harness was unaware, first
reconcile the gap and only then seed the alert cursor; copying the watcher's
current seen-file would preserve the miss.

A host whose native monitor forwards incremental output as agent notices does
not need this extra scheduled check. Verify the capability by sending a
directed test event and confirming that it creates an agent turn without a
manual poll or user prompt. A live process that merely prints the event fails
this acceptance check.

Codex pairs a root-identity watcher for F-95 delivery and liveness with a
separate notification path: relay-identity watcher → relay child → root.
The two distinct identities/cursors, wait, forwarding, liveness, and restart
disciplines are in [Codex NOTIFY](#codex-notify-session-relay) above.

Falsifiability: re-test this requirement when Copilot CLI ships a
Monitor-equivalent primitive or forwards incremental detached-process output
as notices. Remove the scheduled check only after the directed-event acceptance
test passes. MCP-156 owns the durable Copilot lifecycle and notification-path
cure; this section records the interim operational contract.

## Identity discipline (load-bearing)

Self-exclusion uses the canonical PDR-076a routing-identity comparator
`sameAgentRoutingKey`, not a hand-rolled name, platform, model, or prefix
comparison. The current routing path is strict and ID-keyed: two sessions with
the same display name but different IDs remain distinct and can observe one
another's events, while historical id-less events never self-match a live
seat. Other documentation points to this interface rather than restating a
second routing tuple.

## Liveness (the heartbeat-source attribution pattern)

A watcher is a single-process intake mechanism. If the process
dies silently — host crash, panic in an event handler, container
OOM — nothing notices until a peer waits unreasonably long for a
reply. The remedy is **liveness attestation**: the watcher writes a
freshness signal to a substrate file after its first pass, then on the first
pass that ends at least one heartbeat interval after the previous write (a long
pass delays it).

The minimal liveness record:

```json
{
  "agent_id": { "...identity tuple..." },
  "last_alive_at": "2026-05-19T12:00:00.000Z",
  "source": "watcher"
}
```

The `source` field is a **free-form string**. The substrate does
not enumerate source values; the value is descriptive only.
"watcher", "check", "manual" are all valid. Readers compute
freshness as `now - last_alive_at` against a threshold; sources
help an observer distinguish redundant liveness writers (see
"Loop" below). A substrate that enumerates a closed `mode`
taxonomy of how heartbeats are produced taxes itself with
platform-capability knowledge that goes stale every time a host
adds a feature; the free-form `source` field is the
substrate-primitive equivalent.

### Anchored canonical implementation (this repo, 2026-05-23)

The canonical implementation of the liveness substrate in this
repo is `agent-tools/src/collaboration-state/watcher-heartbeat.ts`
. It implements the same substrate
primitive described above but with a richer schema sized to the
operational needs of the in-tree `comms watch` CLI:

```json
{
  "schema_version": "0.2.0",
  "watched_comms_dir": "/absolute/coordination/home/.agent/state/collaboration/comms",
  "pid": 12345,
  "started_at": "2026-05-23T12:00:00.000Z",
  "last_drain_at": "2026-05-23T12:30:00.000Z",
  "last_emit_at": "2026-05-23T12:30:00.123Z",
  "last_error_at": null,
  "emitted_count": 42,
  "heartbeat_interval_ms": 30000,
  "watcher_identity": { "...identity tuple..." }
}
```

Structural deltas from the minimum-viable shape above:

- `agent_id` is renamed `watcher_identity` (same identity-tuple
  shape; the rename anchors the field to the watcher's role
  rather than a generic agent reference).
- The single `last_alive_at` is replaced by three per-action
  timestamps (`last_drain_at`, `last_emit_at`, `last_error_at`).
  The free-form producer-mode `source` field is absent: the structured
  tick-tracking names that mode implicitly (a recent `last_emit_at`
  means the emit path is alive; a recent `last_error_at` with no recent
  emit means the watcher is alive but unhealthy).
- `watched_comms_dir` records the lexically absolute directory the
  watcher actually drains. It is a path, not a source-mode enum. F-95
  readers compare it with the expected canonical comms directory, so
  relocating a heartbeat or cursor cannot make a watcher on a decoy
  stream attest canonical visibility.
- Schema versioning (`schema_version`), process identity (`pid`),
  start time (`started_at`), throughput accounting
  (`emitted_count`), and cadence declaration
  (`heartbeat_interval_ms`) are added as operational fields.

Cadence: N = 30 s default; stale-threshold = 3 × N = 90 s.
Consumers detect a stale watcher by file mtime (`Date.now() -
mtime > 3 × heartbeat_interval_ms`). The 3× ratio accommodates
GC pauses, brief filesystem latency, and polling jitter inside
the watch loop.

The canonical impl exposes `writeWatcherHeartbeat` (atomic write
of the heartbeat file) and `parseWatcherHeartbeat` (strict
reverse-parse; throws `TypeError` on schema mismatch). Consumers
must re-arm a watcher after the `0.1.0` → `0.2.0` source-binding
transition; the strict reader deliberately rejects the older shape
rather than treating an unbound heartbeat as proof. Consumers
that want to read heartbeats from arbitrary watcher impls should
adapt: the minimum-viable shape above remains valid for foreign
implementations, and the canonical shape is one phenotype of the
substrate primitive.

## Loop — the theoretical complement (under exploration)

Watch runs in passes, waiting one `--poll-ms` interval (500 ms by default)
after each pass, and is a single failure point. An **independent liveness floor** can be added by composing
watch with a periodic check command driven by a host scheduler such as
Claude Code's `/loop`:

- Watch handles fast-path delivery (on its next pass: one `--poll-ms` wait
  after each pass, plus the pass's own run time).
- A periodic `check` command runs every N seconds and writes a
  liveness record with `source: "check"`.

If watch dies, the check-driven heartbeat keeps the liveness
record fresh, and observers can tell which writer is alive by
inspecting `source` on the most recent record. On hosts without
a long-lived watch (no Monitor-equivalent), the polled `check`
becomes the sole liveness writer — honestly polled, not
"degraded".

The host-integration question to validate per agent host:

- **Claude Code**: does `/loop ~270s "<check-command>"` reliably
  drive the check at the requested cadence without disrupting the
  agent's reasoning context? Observe over a real session of 30+
  minutes; record outcome.
- **Codex / other hosts**: does an equivalent scheduling
  primitive exist? If not, the check-only mode on those hosts
  may need a different driver (a sidecar process, a shell
  `while sleep` loop, a cron entry).

This composition is **not enforced by the substrate**. The
substrate exposes the primitive (a liveness record with a
`source` field). Agents choose whether to run watch alone, check
alone, or both, based on the freshness requirement of their
responsibility and the capabilities of their host.

## Anti-patterns

- **Tiered reliability ranking**: presenting watch / check /
  manual-poll as a ranked fallback hierarchy bundles transport,
  platform capability, and freshness requirement onto one axis.
  They are independent. Document them as independent axes (mode,
  transport, freshness requirement); let agents compose.
- **Substrate-enforced source enum**: typing the `source` field
  as a closed enum (`'watcher' | 'check' | 'manual'`) re-imports
  the taxonomy the free-form string was meant to retire. Keep
  `source` as a free-form string at the type level; runtime
  values can be whatever the writer chooses.
- **Self-echoing watchers**: any fallback or ad-hoc watcher that invents its
  own identity comparison can diverge from routing truth and self-echo or
  suppress a distinct seat. Reuse the canonical `sameAgentRoutingKey`
  comparator.
- **Polling presented as event-driven**: every poll loop, `comms watch`
  included, detects a write on its next pass, not on the write. Each pass
  starts one `--poll-ms` wait after the previous pass ends, so the gap is the
  pass's run time plus that wait. Under Monitor its output still wakes the
  agent once per emitted event. Name its cadence honestly. A hand-rolled `while true; sleep` loop over the comms directory is
  not `comms watch`; prefer the canonical watcher, which carries the
  seen-events cursor, self-exclusion, and the heartbeat.
- **Delivery treated as notification**: a watcher that marks an event seen and
  writes it to the detached process's captured stdout has delivered the event
  to a process, not necessarily to the agent. Require a proven host wake-up
  path or apply the periodic comms check with its own absorption cursor.

## Minimum viable substrate

To support the watch mechanism described above, a host repo needs:

1. A comms directory holding append-only event files.
2. An event schema with at least `event_id`, `created_at`,
   `agent_id`, optional `addressee`, free-form `body`.
3. A per-session seen-events file path convention.
4. An identity-tuple shape sufficient to disambiguate concurrent
   sessions.
5. A liveness-record schema (free-form `source`).
6. A CLI surface that lets an agent invoke `watch` with the
   comms directory, the addressee tuple, the seen-events path,
   and (optionally) a heartbeat sink path.

Everything else — coordinator roles, claim/queue lifecycles,
reliability tiers — is composition over these primitives, not
substrate. Keep the substrate small.

# Start right: who the human is, and whether the host is healthy

Part of [the `start-right` skill](../SKILL-CANONICAL.md). Read this in the cases that step 7 of the reading order names.

Before you start several agents for one question, go through "Start a Fleet" in `.agent/sub-agents/roles-and-agents.md`
too.

## 6a. Collaborating human (resolve, don't assume)

Nothing in a session may assume who the human collaborator is — the
estate serves any user on any machine (`principles.md` §Any User, Any
Machine). Resolve the collaborating human at session open,
from what can be read before you ask, with
`git config user.name` and `git config user.email`, each in a call of its own.

1. **Local git identity is the default answer** — zero interaction
   cost and present in every checkout. It resolves nothing when it
   names a bot or shared credential;
   and it is config, not authentication, so treat it as a default,
   never proof.
2. **A per-user-authenticated service is the authoritative
   cross-check** where one is connected — e.g. the GitHub CLI
   (`gh auth status`, which names the signed-in account): it is real
   auth, resolved on this machine, for this user.
3. **Ask the human only as the residue**: both sources absent,
   bot-shaped, or disagreeing with each other.

Carry the resolution into every human-facing surface the session
renders (owner-attention cards, per-user register renders, handoff
records) instead of a remembered name. Memory and collaboration state
name people historically — they are records of who acted, never
resolution sources for who is here now.

## 7. Host health

The Coordinator runs no gate, so it leaves this check to the delegate that does.

Run the commands of your platform, each in a call of its own:

| Reading | macOS | Linux |
| --- | --- | --- |
| Load averages, against the core count | not a signal | `uptime` and `nproc` |
| Swap | not a signal | `free -m` |
| CPU idle and memory used | `top -l 1 -n 0` | not needed |
| Memory pressure | `memory_pressure` | not needed |

Overload is a
stop-and-surface signal before you run a build, a test or a gate yourself or start several agents — a starved host corrupts
gate timings, watcher deadlines, and experiment results, and the cause
may be leaked processes from an earlier session.

- **Take the reading fresh,** by the instrument, and let it end before the work starts or a message states it. Never use a number
  from a note. Before heavy work beside others', take two low readings half a minute apart, and read again after it.
- **Do not load the computer to provoke a fault:** provoke it inside the process, with the test framework's fake timers, or an injected clock or delay. Load that
  is truly needed is short, of low priority, leaves cores free, and is announced with its purpose and its end. Endless
  loops can hold every core for hours, and every session on the computer with them.

**Read the signal correctly for your platform.** Load average against cores, and swap,
are Linux signals and **over-read on macOS** (a healthy
Mac sits above core count with a large swap-"used"). On macOS the saturation
signal is a **low CPU idle %** (`top -l 1 -n 0`) and a **yellow/red memory-pressure
colour** (`memory_pressure`), not load-avg or swap; and in a busy multi-agent
window, watcher drain-step deaths are comms-volume cost, not host starvation.
Owner-evidenced 2026-06-28.

### Heat and fan noise, on an Apple silicon Mac

Use this when you are asked to keep the computer quiet or cool. `macmon` (`brew install macmon`) reads the sensors without
`sudo`. This prints one reading and ends:

```bash
macmon pipe -s 1 -i 1000 | jq -c '{at:.timestamp,rpm:[.fans[].rpm],max:[.fans[].max_rpm],temp:.temp.cpu_temp_avg,cpu:.cpu_usage_pct}'
```

- `rpm` is each fan's speed and `max` its limit; `temp` is in degrees Celsius; `cpu` runs from 0 to 1, and is not a percentage.
- Keep the `-s 1`: without it `pipe` never ends. `macmon` alone opens a full-screen display, and `macmon stress` makes heat.
- `pmset -g therm` does not answer "is it loud?": it can report no warning while the fans are near their limit.

**Find the cause.** The first command lists the busiest processes. Follow `ppid` upwards, with the second, to the session that
started one; the third gives the folder, and so the worktree, that it runs in.

```bash
ps -axo pid,ppid,etime,time,pcpu,command -r | head -n 8 | cut -c1-200
ps -o pid,ppid,etime,command -p <pid>
lsof -a -d cwd -p <pid> -Fn
```

Look for a forgotten search and for several full checks at once. Stop only what you started; for the rest, tell the session
that owns it.

**Keep watch.** Run this loop in Claude Code's Monitor tool, with `timeout_ms` at 1800000. A Monitor ends after 30 minutes at
most, so start it again each time. It reads once a minute, and speaks when the fastest fan has been loud for three readings
(again every ten while it stays so), when it has been quiet for two, and when three readings in a row have failed, as they do
on a Mac with no fan. The 4500 is a guess at "loud": ask the human engineer, or set it by ear.

```bash
loud=4500; state=start; high=0; low=0; since=0; bad=0
while true; do
  s=$(macmon pipe -s 1 -i 1000 2>/dev/null | jq -r '"\([.fans[].rpm]|max) \(.temp.cpu_temp_avg|floor) \(.cpu_usage_pct*100|floor)"' 2>/dev/null)
  rpm=${s%% *}
  if [ -z "$rpm" ] || [ "$rpm" = null ]; then
    bad=$((bad+1))
    [ "$bad" -eq 3 ] && echo "WATCH BROKEN: three readings in a row failed"
    sleep 60; continue
  fi
  bad=0; since=$((since+1))
  if [ "$rpm" -ge "$loud" ]; then high=$((high+1)); low=0; else low=$((low+1)); high=0; fi
  if [ "$high" -ge 3 ] && { [ "$state" != loud ] || [ "$since" -ge 10 ]; }; then
    state=loud; since=0
    echo "LOUD $(date -u +%H:%M:%SZ) rpm, degrees C, cpu %: $s"
    ps -axo pid,ppid,etime,pcpu,command -r | head -n 7 | cut -c1-170
  elif [ "$low" -ge 2 ] && [ "$state" != quiet ]; then
    state=quiet; since=0
    echo "QUIET $(date -u +%H:%M:%SZ) rpm, degrees C, cpu %: $s"
  fi
  sleep 60
done
```

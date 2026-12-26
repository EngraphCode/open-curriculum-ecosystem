# Start right: who the human is, and whether the host is healthy

Part of [the `start-right` skill](../SKILL.md). Read this in the cases that step 7 of the reading order names.

## 6a. Collaborating human (resolve, don't assume)

Nothing in a session may assume who the human collaborator is — the
estate serves any user on any machine (`principles.md` §Any User, Any
Machine). Resolve the collaborating human at session open,
derive-first per
[`read-before-asking`](../../../../.agent/rules/read-before-asking.md), with
`git config user.name` and `git config user.email`, each in a call of its own.

1. **Local git identity is the default answer** — zero interaction
   cost and present in every checkout. It resolves nothing when it
   names a bot or shared credential (see
   [`identify-as-agent-under-shared-credentials`](../../../../.agent/rules/identify-as-agent-under-shared-credentials.md));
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
- **Do not load the computer to provoke a fault:** provoke it inside the process, with an injected clock, scheduler or delay. Load that
  is truly needed is short, of low priority, leaves cores free, and is announced with its purpose and its end. Fourteen endless loops
  once held every core for seven hours, and every session with them.

**Read the signal correctly for your platform.** Load average against cores, and swap,
are Linux signals and **over-read on macOS** (a healthy
Mac sits above core count with a large swap-"used"). On macOS the saturation
signal is a **low CPU idle %** (`top -l 1 -n 0`) and a **yellow/red memory-pressure
colour** (`memory_pressure`), not load-avg or swap; and in a busy multi-agent
window, watcher drain-step deaths are comms-volume cost, not host starvation.
Owner-evidenced 2026-06-28.

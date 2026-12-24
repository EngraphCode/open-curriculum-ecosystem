---
classification: situational
description: "Continuity-surface edits — field-notes.md, repo-continuity.md, thread records, pending-graduations, comms and claims state — land as their own chore(continuity) commit, pushed on the branch of the work they belong to or on the coordination branch, never bundled with the cycle commit and never left uncommitted at a session's end, unless the owner says to do no git act. Apply at every commit boundary, not only session-handoff: the failure shape is a mid-session product commit sweeping field notes or claims drift in alongside tested code. Not a constraint on the product commit itself — that is stage-by-explicit-pathspec's ground. Right shape: chore(continuity): land <date> <agent> session reflection."
trigger: ceremony:commit
---

# Continuity-Surface Commits Are Session-End Orphans

Operationalises
[PDR-011 (Continuity Surfaces and the Surprise Pipeline)](../practice-core/decision-records/PDR-011-continuity-surfaces-and-surprise-pipeline.md).

## Rule

**Continuity-surface edits land as their own session-end commit, never bundled with the cycle commit that produced them.**

Continuity-surface edits include: `field-notes.md`, `repo-continuity.md`, thread next-session records under `threads/`, `pending-graduations.md`, experience files under `.agent/experience/`, comms-event drift, `comms-seen/*.json` watcher state, `active-claims.json` after closures, `closed-claims.archive.json`, and the regenerated `shared-comms-log.md`.

At session-end, the closing agent commits its own continuity-surface drift, new files included and ignored files left out, with a `chore(continuity)` subject, on the branch of the work it belongs to or on the coordination branch, in that branch's own worktree, and pushes it. It makes no handover pull request for it. A lane's worktree needs no commit window, so another agent's window is no reason to leave the drift. In the coordination worktree one seat at a time runs git ([`coordination-branch-rotation`](coordination-branch-rotation.md), Action 5): any other seat names its files to that seat, which commits and pushes them before the writer's session ends. Beyond files so named, this rule gives no leave to commit another agent's files. Only the owner's word to do no git act leaves the drift uncommitted: the agent then names the files to the next agent and to the owner.

## Why orphan, not bundled

Continuity edits are structurally produced AFTER the cycle's product code. They cannot ride with the cycle commit because they do not exist when the cycle commits.

Bundling continuity drift into a cycle commit also conflates two different ratifications:

- Cycle commit ratifies a **tested change**: gates pass, reviewer cadence absorbed, atomic-landing invariant met.
- Continuity commit ratifies an **observation about the session**: field notes are surprises, thread records are state snapshots, experience files are subjective texture.

Different acceptance criteria. Bundling them obscures both.

## Commit-subject convention

```text
chore(continuity): land <YYYY-MM-DD> <agent-codename> session reflection
```

Body should name:

- The thread(s) touched.
- The continuity surfaces edited (one-line list).
- Whose edits they are, where the committer is not their writer.

## Topology-independence

Applies across all team topologies:

- **Solo**: the agent who closes the session commits.
- **Hub-and-spoke (coordinator + helpers)**: each helper commits and pushes its own before it closes; the coordinator does so for its own at session-end.
- **Peer-primary**: each agent at their own session-close commits.
- **Rotating-cast / mid-cycle retirement**: the retiring agent commits and pushes its continuity drift before it retires; its unfinished work is handed off per PDR-063's mid-cycle retirement protocol.

## When the drift stays uncommitted

In one case only: the owner has told the closing agent's session to do no git act.

The message to the next agent and to the owner must name the uncommitted files explicitly (per `handoff-messages-self-contained.md`).

## Source attribution

Graduated 2026-05-22 from `.agent/memory/operational/pending-graduations.md` candidate `continuity-surface-orphan-commit-pattern`. Worked instance: Mistbound Slipping Night session 2026-05-22, where t12-citation-shape cycle's continuity drift (field notes + thread record + repo-continuity edit + pending-graduations entries + experience file) was structurally separate from the t12 product-code commit (handed to Stormbound) and required its own commit-or-handoff disposition.

## Cross-references

- Composes with [the session handoff that `checkpoint` runs](../skills/checkpoint/references/session-handoff.md) step 8 (close collaboration lifecycle surfaces) — this rule extends the closeout contract with the orphan-commit disposition.
- Composes with [`handoff-messages-self-contained.md`](handoff-messages-self-contained.md) — when the owner's word leaves the drift uncommitted.
- Adjacent to [PDR-063](../practice-core/decision-records/PDR-063-mid-cycle-retirement-protocol.md) — mid-cycle retirement hands off unfinished work; the continuity drift is committed and pushed first.

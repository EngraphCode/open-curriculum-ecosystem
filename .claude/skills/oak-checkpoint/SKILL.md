---
name: oak-checkpoint
description: "Close a session safely: verify the work, record what it leaves, and scan for lost context to a fixed point. Use at every session or seat end; or, seat live, as a safety sweep at compaction risk, before a risky operation or at the owner's word."
---

<!-- Generated from `.agent/skills/checkpoint/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Checkpoint

> **Operating procedure.** A session reaches this skill by instruction, not by choosing it
> from the listing. See `.agent/skills/references/operating-procedure-skills.md`.

## Applicability

- **Use when**: any session or seat ends ([`closeout.md`](../../../.agent/skills/start-right/references/closeout.md#closeout-contract) says who runs it); or, seat live, for a lighter act.

## What Was Asked For

| The owner's words, or the moment | Run |
| --- | --- |
| Wrap up, close out, `/oak-checkpoint`, this skill by name | The whole workflow |
| This skill by name, and the session is not ending | Steps 1, 2, 4 (read the handoff's 9 and 10), 5, 7, 8 and a boundary record; no terminal act |
| The bare word, seat live ("checkpoint here"); a pause, a long reviewer batch or a context threshold ahead | Only the light update |
| A safety sweep, "what would be lost?"; compaction risk, a risky operation ahead, a knowledge-heavy arc done | Only the [safety sweep](../../../.agent/skills/checkpoint/references/knowledge-safety-sweep.md), whichever command carried the request |
| Stop, pause, freeze, prepare for compaction; a compaction is near or just past | [`compaction.md`](../../../.agent/skills/checkpoint/references/compaction.md), before any other act |
| You cannot tell | The light update. Say so, and ask |

**Terminal acts** are closeout broadcasts, and ending the heartbeat, claims and monitors. Never run one on a guess. A finished task is not the session's end: the owner ends it, or a Coordinator closes its lane as `closeout.md` says. A mid-cycle handoff follows PDR-063 too.

### Mid-Session Light Update

Only add. Append the waypoint and commit ids to the thread record. Tell any live seat, in a short comms entry. Refresh a claim only if its scope changed. Consolidate nothing.

## Workflow

1. **Enter** [`metacognition`](../../../.agent/skills/cognition/metacognition/SKILL-CANONICAL.md) and [`reason`](../../../.agent/skills/cognition/reason/SKILL-CANONICAL.md). Give each claim its warrant.
2. **Prove where the work stands:** committed AND pushed AND on a pull request. When it counts as safe is in `.agent/rules/planning-and-delivery.md`.
   - **Private wording,** before each commit: search every tracked line you and your peers wrote, notes too, for words the owner keeps off the repository; write "the owner's local-only wording".
   - Take the branches, and each worktree's status, from `git worktree list`, never from memory. Commit your own changes, by path.
   - For each touched branch, show `git ls-remote origin refs/heads/<branch>` beside `git rev-parse <branch>`, and its pull request; never only "all pushed". If the ids differ, one is empty, there is no pull request, a command fails, a head is detached or any worktree holds uncommitted files that you did not make, follow [`unpushed-work.md`](../../../.agent/skills/checkpoint/references/unpushed-work.md) now.
   - Put records, by path, on the branch of their work, or else on the coordination branch, in its worktree. Make no branch or pull request only for records.
   - **"Make this safe" means that very file,** where it stands, tracked, pushed and carried on until it is safe by `.agent/rules/planning-and-delivery.md`: if this exact path were deleted now, nothing would be lost. While copies are reported safe, the original can lie untracked and unprotected. A copy, a branch or a snapshot is an addition, and never the answer. To track their file is not to edit it: where "do not touch" seems to stand against "make it safe", say so in one sentence at that moment, and never choose the weaker protection in silence.
   - **Of any lasting record show all three,** never from memory: `git ls-files --error-unmatch <path>` succeeds, `git status --short -- <path>` prints nothing, and the commit that holds the file is on the pushed branch. Before another copy is deleted, show that this one holds the same content.
   - **What matters and lies in a temporary file,** or is sensitive and has no home yet: go by [the safety sweep](../../../.agent/skills/checkpoint/references/knowledge-safety-sweep.md#what-lies-in-a-temporary-file) before you end.
   - A record says "done", or "recorded, not done" with the next act and who holds it, and nothing between. It tells what has landed in the past tense, after it landed, and never what its own pull request will do. The next safe step and the landing target stay, as they stood at that commit. A reviewer who asks for a fresher account of the pull request that carries the record gets a reply, and no change.
   - A finding accepted for a cure in code is settled when its test lands. Work closed at the owner's word with no checks run is recorded as just that, and no result is made up.
   - Report git's state; never record it: it is soon false. Record only why the work sits there, and by whose word.
3. **Run the [session handoff](../../../.agent/skills/checkpoint/references/session-handoff.md),** read in full.
4. **Consolidate** with [`graduate`](../../../.agent/skills/knowledge/graduate/SKILL-CANONICAL.md) if the handoff's step 9 or 10 says so.
5. **If the arc's cost, length or shape surprised anyone,** offer the owner a [`retrospective`](../../../.agent/skills/cognition/retrospective/SKILL-CANONICAL.md). Give each graduation its PDR-130 prediction line.
6. **Where a review went on after it had stopped being useful, or the gate held a push wrongly or let a useless one through,** say so in the field notes: where it should have ended, and what showed it.

   6a. **Record skill use:** `pnpm --silent agent-tools skill-use harvest`, then `pnpm --silent agent-tools skill-use report --session "$CLAUDE_CODE_SESSION_ID"` (no id: say so). Report a missing `checkpoint` row: the harvest is broken. By [`skill-use-evidence.md`](../../../.agent/skills/references/skill-use-evidence.md#reading-a-line), report each `text not read` only after checking whether the session opened what the skill points to; then judge the uses, and name any skill you lacked (§Judging effect).
7. **Scan the scan,** and write what you find in the field notes.
   - **Promises,** in chat or comms: each is kept, superseded or passed to a named owner.
   - **Compressed reasoning:** is it still enough to decide on? Record that.
   - **Inferences:** mark each "X decided Y" you did not see.
   - **The index** of where things live is on a page a successor loads.
   - **Bounds:** say what the scan cannot see (recall, watcher filters, ended subagents). Neither you nor a subagent you brief can certify it. Say where outside eyes should look: negatives, counts, verdicts in your favour, relayed numbers, waits, credentials, validators, races.
   - **Stop** when a pass would only find the same again, and say so.
   - **What waits for the human engineer is gathered in no list,** your own record included. Test again each question that stands beside the work it holds back, since it may be answered already, or no longer true. It stays there, in one sentence, only if it is theirs by its kind, no word of theirs and no policy answers it, and the answer that you propose is right. It goes to them on a card, as `start-right` says. A peer's question is something to test. "Dismiss", "close" and "defer" are warnings: a finding ends by a cure, a home or a proof that it is wrong. Each names who decides, what you propose, by when, and what would show that it went wrong; a bare "pending" is a thing left lying. Strike each "at their word" where the word was given.
8. **Report:** outcome against target, step 2's ids, where each pass looked, what is kept where, what is not and why, and claims, monitors and comms. Read the background agents' list yourself: relaunch those a usage limit ended in silence, and stop the returned. Where a peer is live, first send the broadcasts of `closeout.md`.
9. **At a session's end, write the [formation letter](../../../.agent/skills/checkpoint/references/formation-letter.md).**

## Invariants

- **Read promises and unchecked claims in the transcript;** a compaction summary reports problems as solved.
- **Do what you told the owner was due** at its moment, or withdraw it aloud then.

## Done When

A successor with only the durable surfaces could continue every thread, honour every promise and distrust every marked inference.

Before you change this skill, read [`origin.md`](../../../.agent/skills/checkpoint/references/origin.md).

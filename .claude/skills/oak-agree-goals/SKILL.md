---
name: oak-agree-goals
description: Write the few goals that all work is checked against, try them, have them signed, and place or change them. Use when the Lead Coordinator and the human engineer set, sign or change the goals. Not for the plans that carry them (plan).
---

<!-- Generated from `.agent/skills/planning/agree-goals/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Agree Goals

## Applicability

- **Use when**: there are no agreed goals yet; the human engineer wants a new set, or one goal changed; they have edited the goals file themself; a set lacks a signature.
- **Not for**: writing or agreeing a plan (`plan`), or checking work against the goals, which is the Goal Alignment Reporter's alone.
- **Right looks like**: a few plain sentences, each carried by an agreed plan, tried once on real work, with two signatures.
- **Wrong looks like**: a goal that the Lead thought of; steps or measures in a goal; a set put in force by silence or by somebody's report of a yes.

## Goal

The human engineer and the Lead Coordinator have signed one short set of goals, and it stands word for word in the goals file on the default branch. It says the spirit of what the human engineer wants, more abstractly than the plans do, because it is the only document that the work is then compared with.

## Workflow

The Lead does these steps, with the human engineer. Where your role lets you edit no such file, a delegate writes and merges it.

1. **Take the goals from the plans that the human engineer has agreed to,** and from nothing else. Open each plan and see their yes in it.
   - Say each goal in one plain sentence that a piece of work can be held against, and name the plan or plans that carry it.
   - Give a few goals, each with a number.
   - Add nothing of your own: no goal, no step, no measure. Where no agreed plan carries a goal that they ask for, write that beside it.
2. **Try the draft before anybody signs.** Put it where it can be read, and start the Goal Alignment Reporter once, as a background subagent. Its prompt says that this is a draft, where it stands, from what time to look, where the project's records and repositories are, and nothing about how the work goes.
   - Read each "cannot be told". If it comes from the wording, and not from the work, word that goal again and try again.
   - A piece that serves no goal is no fault of the wording. Never widen a goal to take it in.
3. **Sign as the Lead.** Open the plans first. Your signature is your name, a time read from the clock, and this: agreed plans with criteria carry each goal, its progress can be judged by them, and you answer for it.
   - If you cannot sign, say so once, with the wording that you would sign, the old and the new side by side. The human engineer decides, also against you. Your signature then stands for the wording that you offered. If they keep the other, your objection stands in its place.
4. **Ask the human engineer to sign, last.** Show them the whole set, with your signature or objection. Theirs is their name, the time of their own message, and that this is what they want. **It alone puts the set in force:** no silence, no report of a yes and no signature of yours does, since all work is then steered by it.
5. **Place the signed set in the goals file,** which the project's own records name, on the default branch: word for word, with both signatures. Until the new one is there, the old one holds. Read the file back on the default branch.

## A Change

Only the human engineer changes a goal, in one of two ways. Nobody else does, a delegate and you included, since a goal bent to fit the work can no longer show that the work has drifted.

- **They edit the file themself.** That edit is their signature: ask for no other, and do not undo or reword it. The commit's author does not prove it, since agents commit under their name. Unless they told you of the edit themself, ask once: "Is this edit yours?" Until they say yes, the earlier wording holds.
- **They ask you.** If their message gives the new words, it is their signature: place them exactly. If you worded it, show the old and the new side by side, and they sign as in step 4.

Either way, then sign the changed set as in step 3, or say once what you cannot sign. Your objection does not delay it. Write their signature under the set, for an edit its commit and time, and place it as in step 5. A changed sentence needs no new trial, unless they ask for one.

## Done When

- The goals file on the default branch holds the set word for word, with the human engineer's signature, and yours or your one objection.
- Each goal names the agreed plan that carries it, or says that none does.

## Failure Handling

- **No agreed plan carries what they want.** The goal can still be signed by them, with that said beside it. You cannot sign for that goal: have a plan drafted for their agreement.
- **The trial gives no report.** Say so, and mend its start. Do not make the check yourself in its place: you stand inside the work.

## Only in this repository

- **The Reporter** is the agent `goal-alignment-reporter` (`.agent/sub-agents/templates/goal-alignment-reporter.md`). For the trial, start it with the Agent tool, in the background. Every other check is started by a hook in the Lead's session, and not by you.
- **The Lead's own duties on its reports and on progress** are in `.agent/sub-agents/templates/coordinator.md`, "As the Lead".
- **This repository is public.** Where a project keeps its goals in a private one, no goal, signature or draft is written here.

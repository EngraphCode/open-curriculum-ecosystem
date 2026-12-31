---
name: oak-agree-goals
description: Write the one, two or three goals that all work is checked against, have them signed, and change them. Use when the human engineer sets, signs or edits goals, or corrects what one says. Not for checking work against them, nor for plans (plan).
---

<!-- Generated from `.agent/skills/planning/agree-goals/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Agree Goals

## Applicability

- **Use when**: there are no agreed goals yet; the human engineer wants a new set, or says anything that touches a goal; they have edited the goals file themself; a set lacks a signature.
- **Not for**: writing or agreeing a plan (`plan`), or checking work against the goals, which is the Goal Alignment Reporter's alone.
- **Right looks like**: one to three goals in plain words, from which an agent that did none of the work can tell whether work serves them and whether they are met; two signatures.
- **Wrong looks like**: a goal that the Lead thought of; steps in a goal; a set put in force by silence or by somebody's report of a yes.

## Goal

The human engineer and the Lead Coordinator have signed one short set of goals, and it stands word for word in the goals file on the default branch. It says the spirit of what the human engineer wants, more abstractly than the plans do, because it is the only document that the work is then compared with.

## Workflow

The Lead does these steps, with the human engineer. Where your role lets you edit no such file, a delegate writes and merges it.

1. **Take the goals from the human engineer's own messages and from the plans that they agreed to,** and from nothing else. Open each one that you use, and see their yes in the plan.
   - **Ask first what several of their requests have in common.** A request names one thing, and the goal is what they are all for.
   - **Read the notes of work that fell between goals.** They give you no goal, but much of it between the same two shows that those were divided badly.
   - **A set has one, two or three goals, and never more, each about one thing:** several subjects packed into one goal do not meet the limit. If one part could be met while another is not, and each is wanted for itself, they are two goals: choose which waits. Start from one. Add another only when you can say what would be lost if it waited until the first is met.
   - **At most two are in progress at once,** since fewer started means more delivered, and they do not depend on each other: where one needs the other's result, they are one goal, or one waits.
   - What does not fit, or only comes after the others, goes into an upcoming plan, or, only with their yes, into the ideas. Tell them where each went.
   - Give each goal a number, one to three plain sentences, the plan or plans that carry it, and a **"Met when"**: what an agent that did not do the work can open and see, or the one thing that only the human engineer can say.
   - Add nothing of your own. Steps, numbers of times and ways of working stay out. Where no agreed plan carries a goal that they ask for, write that beside it.
2. **Put four questions to each goal,** a changed one too, and mend it by the answers:
   - **Would it still be true next week if nobody worked on it?** If not, as with "tidy" or "up to date", the goal is what keeps it so: the right state is defined, the definition has worked once, and somebody is responsible for the next time. The tidying is upkeep.
   - **Could right work break a sentence of it?** Look for one real case. A sentence with "no" or "never" needs this most, and so does one that rests on your reading of a word of theirs: put their own words beside it.
   - **Could every part of "Met when" be true, and the human engineer still ask for the same thing?** Then it counts steps.
   - **Would a correction to a detail of the work change it?** Then it stands too close to how the work is done.

   Then look across the set: two goals that ask for the same kind of thing are one.
3. **Try the draft before anybody signs.** Put it where it can be read, and start the Goal Alignment Reporter once, as a background subagent. Its prompt says that this is a draft, where it stands, from what time to look, where the project's records and repositories are, and nothing about how the work goes.
   - Read each "cannot be told". If it comes from the wording, and not from the work, word that goal again and try again.
   - A piece that serves no goal is no fault of the wording. Never widen a goal to take it in.
   - The trial shows which work serves which goal, and never whether a sentence is right: that is for step 2.
4. **Sign as the Lead.** Open the plans first. Your signature is your name, a time read from the clock, and this: agreed plans with criteria carry each goal, its progress can be judged by them, and you answer for it.
   - If you cannot sign, say so once, with the wording that you would sign, the old and the new side by side. The human engineer decides, also against you. Your signature then stands for the wording that you offered. If they keep the other, your objection stands in its place.
5. **Ask the human engineer to sign, last.** Show them the whole set, with your signature or objection. Their plain yes to the wording that they were shown is their signature: write their name and the time of that message under it. **It alone puts the set in force:** no silence, no report of a yes and no signature of yours does, since all work is then steered by it.
6. **Place the signed set in the goals file,** which the project's own records name, on the default branch: word for word, with both signatures. Until the new one is there, the old one holds, and nothing starts under the new. Read the file back on the default branch.

## A Change

**When the human engineer says anything that touches a goal,** hold the goals against it in that same turn. Where one no longer fits, offer the new sentence beside the old, without waiting to be asked.

Only the human engineer changes a goal, in one of two ways. Nobody else does, a delegate and you included, since a goal bent to fit the work can no longer show that the work has drifted.

- **They edit the file themself.** That edit is their signature: ask for no other, and do not undo or reword it. The commit's author does not prove it, since agents commit under their name. Unless they told you of the edit themself, ask once: "Is this edit yours?" Until they say yes, the earlier wording holds.
- **They ask you.** If their message gives the new words, it is their signature: place them exactly. If you worded it, put the four questions of step 2 to it, show the old and the new side by side, and they sign as in step 5.

Where there are three goals, a new one comes in only as another goes out, and the human engineer says which.

Either way, then sign the changed set as in step 4, or say once what you cannot sign. Your objection does not delay it. Write their signature under the set, for an edit its commit and time, and place it as in step 6. A changed sentence needs no new trial, unless they ask for one.

## Done When

- The goals file on the default branch holds the set word for word, with the human engineer's signature, and yours or your one objection.
- Each goal has its "Met when", and names the agreed plan that carries it or says that none does.

## Failure Handling

- **No agreed plan carries what they want.** They can still sign the goal, but you cannot: your objection stands in place of your signature. Once the set is in force, a plan for that goal is the first thing drafted.
- **The trial gives no report.** Say so, and mend its start. Do not make the check yourself in its place: you stand inside the work.

## Only in this repository

- **The Reporter** is the agent `goal-alignment-reporter` (`.agent/sub-agents/templates/goal-alignment-reporter.md`). For the trial, start it with the Agent tool, in the background. Every other check is started by a hook in the Lead Coordinator's session, or its watch, and not by you.
- **The Lead's own duties on its reports and on progress** are in `.agent/sub-agents/templates/coordinator.md`, "As the Lead".
- **This repository is public.** Where a project keeps its goals in a private one, no goal, signature or draft is written here.

---
name: oak-author-skills
description: Write, change and test a skill, or let a skill, pack or plugin in from outside. Use when adding, installing, updating, rewriting, cutting, splitting or merging one, or when asked for a new rule. Not for judging skill use (graduate).
---

<!-- Generated from `.agent/skills/lever-authoring/author-skills/SKILL-CANONICAL.md`; edit that file, then run pnpm skills:generate -->

# Author Skills

## Applicability

- **Use when**: a skill is added, rewritten, shortened, split or merged; a sentence is put into one or taken out; somebody asks for a new rule; a skill, pack or plugin is to come in from outside.
- **Not for**: a typing slip or a broken link, where nothing that an agent is told to do changes; reading the record of how skills were used (`graduate`).
- **Right looks like**: each line tells an agent something that it could not have worked out, or guards against a harm that the line names.
- **Wrong looks like**: advice that any agent follows anyway; a guard cut because a test came out level; a changed text that nobody tried.

## Goal

An agent that opens the skill does the named activity better than it would have done without it, and no line could go without something being lost.

**A guard** is a requirement whose breach can lose work, expose a secret, publish, cross a limit that the human engineer set, or weaken a protection. In doubt it is one. That an agent would mostly do it, that a check holds part of it, or that it stands elsewhere too, never takes it out.

## Workflow

1. **Write down what the change rests on:** what went wrong or would go wrong, a ruling of the human engineer's, or a protection that it upholds. If you find none, change nothing and say so. From a correction, write only as wide as the class of case that the human engineer named: the circumstance, what was wrong, and the cure. One clear instance is enough, and no "never" for all cases comes from one: a ban made wider than its case forbids good work too. Write an exception in their name only where a ruling of theirs makes it, just as wide as they gave it.
2. **Write no new rule.** What would have been one becomes a line in a skill, on a page or in a check. Until an old rule has left, it may still be corrected. Open [`references/where-a-requirement-goes.md`](../../../.agent/skills/lever-authoring/author-skills/references/where-a-requirement-goes.md) when you are asked for a rule, turn one into a skill, or must decide where one requirement goes. Where another text orders a new rule, this step holds until that text is mended.
3. **Name whom it serves, and search before you add.** The skills here are for making this repository and its workings, and not for the product's content. Search for the subject, not only your own words, in the places that may hold it and in the open pull requests that touch it. Where a skill and another text say the same, the skill keeps it, with its cases, and the other points there. **Then find the skill whose moment it is:** the one that an agent has open when the act begins, not the one that shares the subject. Read its `evals/README.md`, which may say why a line was left out before. If no skill owns the moment, write it into none: say which skill could take it, or propose one to the human engineer, and leave any old text where it is.
4. **Adding, merging or retiring a skill needs the human engineer's yes,** and only they remove a way of thinking. The permission to use a skill without being asked is theirs to give too: an agent that writes it widens its own access. **Let no skill, pack or plugin in from outside before a recorded security review of what in it can run,** also when they ask for it in the middle of a session: before you install, copy or update one, open [`references/a-skill-from-outside.md`](../../../.agent/skills/lever-authoring/author-skills/references/a-skill-from-outside.md).
5. **Keep a line, new or old, if it says what a reader cannot know or would get wrong:** a fact of the house, a ruling, a named failure. If it is none of these, and no guard, it goes once the reader of step 12 agrees, and step 11 still holds. A level result is no ground for cutting. **A way of thinking, such as `metacognition` or `reason`, is not put to this test line by line.** It earns its place by what it makes an agent ask itself before it decides, and is judged by its decisions: what it weighed that an agent without it missed, and never steps done or uses counted.
6. **What does grave harm at a moment easily missed needs a program that refuses it, or a line that every session loads, as well.** A skill that is not opened holds nothing, and a sharper reminder is no cure for a fault that came back although the text was there. Keep the skill's line until that stands. After that, step 7 still decides.
7. **Before a line goes, ask whether it is a guard.** One often reads like general advice, so look up why it was written. It stays, with its harm named in the same line. Only the human engineer's yes drops or weakens a guard, or a line that rests on their words.
8. **Measure the room, then put each line at the step where its act begins,** the act first and the reason in one clause. What holds on every run stands in the body, and what must hold late in a session stands early in it: after a compaction a platform may bring back only the head of the body, and no reference.
   - For an agent that another started and that works long, a skill is no sure home at all: put it in what every session loads, or in that agent's definition.
   - A reference holds what one step cannot be done without, or what serves one case. A guard, a word of the human engineer's, or a detail that could do harm if missed never stands only there.
   - A guard stays with whoever acts. Moved to whoever reviews, it speaks after the act, and has been weakened.
   - What is true only in this repository goes in the part with that name, and the step opens it. If a guard needs such a command, path or number, that part is a section of the body.
   - **A skill says why, what, and how to do and not do,** as the human engineer asks: distilled lessons and insights convey the learning, and a history of events does not. Ask what a person learned from the event, and write that where it helps.
   - Then let the event go, with its dates and people: git keeps it. An example that teaches by itself stays, and so do exact words of the human engineer's that say best what holds. Before other words of theirs go, name the live record that holds them whole; if there is none, leave them. A permission, a limit or a measurement keeps its date, since a later one may replace it. Say in a few words how sure the lesson is.
   - **Say what must stay, beside what may go:** an instruction to leave something out takes more than you meant.
   - Facts about one person or computer stay out, and so does what another text already says: name that text, but let a guard stand in full at each.
9. **Make it first of all a valid skill by the [Agent Skills specification](https://agentskills.io/specification).** On the form of the file it wins over this text, unless a word of the human engineer's says otherwise. Open [`references/what-a-skill-may-hold.md`](../../../.agent/skills/lever-authoring/author-skills/references/what-a-skill-may-hold.md) when you write, divide or merge a skill, add a link, or join several lines into one.
10. **Read the whole skill again beside every other text on the same matter,** mend each contradiction, and render it. When a case does not fit a text, or two of our texts clash, make the smallest change to what the text says or to what it covers, and write in no special case: each is read as leave for the next. Judge two texts by what each is for and what happens under each reading, not by age, number or who ratified what. That a fault stands in many places makes it many faults, and not a custom. Where two real cases need opposite acts, make two statements of it. A case that you cannot settle goes up for a decision. Somebody whom the text does not cover, such as the release automation, gets one line that says so, and never how it does its work.
11. **Test the finished text** when the change alters what an agent does, or the moments at which the skill is used, by [`references/how-a-skill-is-tested.md`](../../../.agent/skills/lever-authoring/author-skills/references/how-a-skill-is-tested.md). Aim a case at what arrived. Every skill has a suite. If no case fits, write one by [`references/how-a-case-is-written.md`](../../../.agent/skills/lever-authoring/author-skills/references/how-a-case-is-written.md). Where the human engineer has simply ruled, one case that shows the line is met is enough. Somebody reads whatever a tested agent wrote before it is committed: it can hold what must not be published. If a fault in the change would mislead whoever acts on the text, or alter what gets built, a person reads the answers afresh before the merge: a green suite alone is not enough.
12. **Hand the skill, and the list of lines that went with each reason, to a reader who wrote none of it.** The reader tests the list and answers the questions below. The coordinator decides, by the repository's decision lenses. Where there is none, the reader's no stands until the human engineer answers.

## Done When

The reader answers yes to each question. A no names the question and the lines, and is mended before the merge or answered with a reason that the coordinator accepts. A way of thinking is not asked questions 3, 4, 8 and 11, nor the second half of question 1, and question 2 is asked of it as a whole. In a skill older than this text, a change adds no fault and mends any contradiction in the passage that it touches, the stricter text holding. History in that passage becomes its lesson, by step 8.

1. Can you say in one sentence what activity this is for, and what is true when it is done?
2. Can you name what would go wrong without each requirement, and is the Goal missed without each ordinary step? Does nothing there only say what a present agent does unprompted?
3. Where one sentence stands for several lines, can you name a case that it settles and no step covers?
4. Do two requirements stand under it, does it stand at the step where it is needed, and is it absent from the repository's principles?
5. Is no fact stated twice with different answers: in the description, the body, the references, and the other texts on the same matter? Open those texts.
6. From the description alone, would a session open the skill at each right moment, and at no wrong one?
7. Is it valid by the specification? Can every agent that it binds open it, and does its route exist? Does each link to a file stay in the skill's folder, but for those in the part that is only this repository's?
8. Can each step be done as written, from any checkout, and does each command find what it looks for?
9. Is each requirement at the step where it is acted on? Would a session that opened no reference still meet everything that binds every use, every guard and every word of the human engineer's?
10. Is it free of history, one-time orders, and pointers that a reader cannot open, and does what is only this repository's stand in its own part?
11. Can each condition for being done be observed, and does an honest "nothing found" pass?
12. Could its suite have failed, and does it say truthfully what it showed? If one sentence replaced several lines, does a case test it where no step helps?

## Failure Handling

- **The skill is full.** These give way, in this order: what it says twice; lines that step 5 sends out and that rest on no word of the human engineer's; requirements with no ground, once they agree; lines that one sentence now settles; detail that serves one case, which moves to a reference. A guard never gives way, and nothing is squeezed to fit. Whoever brings a guard in names what goes out for it. If it is still over, take the measured size to the coordinator, or where there is none to the human engineer.
- **An agent had the exact words in front of it and still went wrong.** Look first at what your words told it, and mend them if they misled. If they were right, more words will not help: ask for a check, or change what makes the act possible.
- **No case can be staged that the skill could fail.** Say so in the suite's README, and do not call the skill tested.

## Only in this repository

- **A skill is** `.agent/skills/<concern>/<name>/SKILL-CANONICAL.md`. Edit it there, and run `pnpm skills:generate` after every edit: an edit made in a platform's copy is lost at the next render. Commit the copies with it.
- **Measure** with `wc -m <file>`. The body has at most 14,000 characters, and a reference that every use reads counts with it.
- **A skill's permission** is two entries in `.claude/settings.json`, `Skill(oak-<name>)` and `Skill(oak-<name>:*)`. They wait for the human engineer.
- **What is committed is published:** this repository is public.
- **Building the review system and running a review are two skills,** as agreed.
- **The reader** is `docs-adr-expert`, beside those that `.agent/memory/executive/invoke-code-experts.md` names.
- Open [`references/only-in-this-repository.md`](../../../.agent/skills/lever-authoring/author-skills/references/only-in-this-repository.md) for a new skill, for what every session loads, for the checks, and before a run is paid for.
- **Run the suite** after the render:

  ```bash
  pnpm agent-tools:skill-evals run --skill <the skill's folder> --host-skill oak-<name> \
    --suite cases --runs 1 --model <model> --judge-model <model> --max-cost-usd <limit>
  ```

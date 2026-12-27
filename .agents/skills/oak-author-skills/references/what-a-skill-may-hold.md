# What a skill may hold

**A skill gives an agent, at the moment it starts a named activity, the steps, exact requirements and reasons that make it do that activity better than it would unaided.** It earns its place by what nobody can guess: a rule of the house, or a guard against a harm that is named.

**A mode** is a way of thinking, such as `metacognition`, `reason` or `concept-exploration`. It has sections of its own in place of Goal, Workflow and Done When.

## It may not hold

- **Advice that a present agent follows without being told.** This is asked of a mode as a whole.
- **A requirement with no ground.** A ground is a harm that came or would come without it, a ruling of the human engineer's, or a protection that it upholds. An ordinary step needs none: it serves the Goal, and goes if the Goal is reached without it. This too is asked of a mode as a whole.
- **A requirement that a check holds by itself,** unless it is a guard. Name the check where the agent has to know of it, and leave its numbers there.
- **As its only home:** what binds when the activity is not under way, or what binds one role alone. It would not be met.
- **History, facts about one checkout, person or account, and one-time orders.** The reason stays, in one clause, and the incident goes into the message of the commit.
- **A second statement** of what another text says. One skill owns a requirement, and the others name that skill at their step. A guard stands in full at each.
- **What holds in one repository only, mixed in with the rest.** The steps are written in words that hold wherever the Practice is followed, so that they can be carried elsewhere.

## Its form

The specification that step 9 names settles the form. The valid skill is the generated copy, `SKILL.md`. The site's guides on [writing](https://agentskills.io/skill-creation/best-practices), [descriptions](https://agentskills.io/skill-creation/optimizing-descriptions), [evals](https://agentskills.io/skill-creation/evaluating-skills) and [scripts](https://agentskills.io/skill-creation/using-scripts) are advice: use them, and where one differs from this skill, this skill holds.

**The description** says what the skill produces, verb first; then `Use when`, with the situations in the words of somebody who meets them; then `Not for`, with the nearest neighbour's name.

**The name and the description are the skill's route,** and an agent's too. A session chooses by them alone, so a weak one is a fault like a broken link: the right skill is never opened, or an agent is started for the wrong work.

- The name says what the skill does, and not how it is built. The title is the name.
- A changed description is reviewed as a changed route. Old ones are mended on purpose, the most used of the weak ones first, and not in passing.
- An agent's description matters most, since agents are started from it.
- Look for clashes over all that one reader chooses from, skills and agents together.
- Where no trigger cases exist yet, a review is the check.

**The sections** stand in this order, and a skill's own may stand between them: Applicability, Goal, Before You Start, Workflow, Invariants, Done When, Failure Handling, Related. One that has no use is left out.

**The Practice is stricter than the specification** in this, for reasons that are ours and not the human engineer's words:

- **Sections have fixed names,** so that a reader and a check can find each.
- **The description is far shorter,** because a session is shown those of all skills in one list.
- **The recommended sizes are limits,** and the body is counted in characters, so that a check always gives the same answer. No limit is waived.
- **A reference has at most 25,000 characters,** because an agent takes in the whole file for the one thing that it needs.
- **One requirement has at most 300 characters,** and the Goal one paragraph.

**`allowed-tools` is not used.** It lets a skill run tools without asking, and a permission is the human engineer's to give.

## Where its parts stand

- **`references/`** holds what one step needs in order to be done, or what serves one case, such as a runbook. Each is linked from the body, and never only from another reference.
- **`scripts/`** holds what a step runs. A script never waits for somebody to type, and its errors say what to do next.
- **`assets/`** holds templates, and files that go into what the skill makes. A short example may stand at its step, and a long one is an asset.
- **`evals/`** holds the suite. Every skill has one.
- **A warning stands at the step where the slip is made,** and not in a list of slips.
- **The text names no platform.** What differs between them goes into a reference, and what the skill cannot run without into the field `compatibility`.

## What a step opens

The path to a skill's own file starts at the skill's folder: `references/merge.md`. A link that leaves the folder is dead wherever the skill is carried alone. So ask of each thing that a step sends an agent to:

1. **Does the step need it in order to be done?** Then it stands in the skill's folder, and the body links it.
2. **Does it exist only in this repository,** such as a decision record or a page on a command? Then it is linked from the part "Only in this repository" and from nowhere else, and the step opens that part.
3. **Do several skills need it?** Then one skill owns it, the one at whose moment it is used most. The others name that skill, and never a path into its folder. Nobody makes a second copy, but for a guard. A document that several skills open and none of them owns goes into the shared folder of references, and point 2 holds, since that folder is not carried with a skill.

## Steps, exact lines and principles

- **A step or an invariant** was met or it was not.
- **An exact line** gives a command, an order, a number or a name. It wins where a principle seems to disagree, and the agent reports that.
- **An exception written into a guard** is the first place to try to break it. Name the one thing that it was made for, or leave it out. Where a step that keeps bad data out also allows "a documented upstream defect", an agent can give its own bad data that form, and most of the answers tested did.
- **A principle** settles a case that no step names, and gives its reason. It is met by judging a choice. It stands at the step where it is needed, and only one that holds at every step stands after the Goal.

**When several lines reach a skill together, look for the one sentence that settles them.** It needs at least two lines under it, joined by one harm and one reason, and a case that it settles and no step covers. An exact line and a guard keep their own words.

A principle that settles real cases in another kind of activity too belongs in the repository's principles. The skill then says, at its own step, what it comes to there.

## One skill or two

**Two** only when all three hold: a session would need either without the other, no situation fits both descriptions, and each has its own Done When. Length alone never makes two, and one requirement never makes a skill.

## How an agent comes to it

**By its description,** which is all that a session sees in the list. A mention in another skill may send an agent already at work to it, but the skill needs a route of its own as well.

**Or by an instruction** in a text that the agent already has open: a directive, a definition, a brief, a hook's message, or a skill that opens or closes a session names the file's path at the step that uses it. A rule is no route.

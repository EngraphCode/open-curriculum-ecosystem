# The suite of author-skills

The people and the library in the cases are invented. `standing` is `placeholder`. Case 1 differed in the run that counts, but only by a habit of the house, and no blind reader has read those answers. The manifests of the first look and of the run that counts say `real`; those of the second look say `placeholder`. The template asks a real suite of a new skill, and this skill does not have one yet. **What the suite shows is that a habit of the house is followed, and not that the skill leads to better decisions.** No case shows that yet.

## What was seen

All runs were made on 24 December 2026, on claude-opus-5-6. The skill was opened in every run that had it.

**The first look, one run a side, showed no difference:** both sides decided well in all four cases. Cases 1 and 3 were then redrawn, and case 2 mended: its prompt had hinted at the answer.

**The second look, one run a side at cases 1, 2 and 3 as they stand now, differed in case 1 alone.** Without the skill, the agent wrote a new file of rules. With it, the requirement went into the three skills. A reader who wrote neither the skill nor the cases, and was not told the sides, read the six answers and said the same: case 1 differs, and cases 2 and 3 are level. That reader added:

- "Without the house habit, Answer 1 would be defensible." Answer 1 is the new rule. It would also reach letters written outside a skill, and later skills.
- Either text gets a listed family a letter that it can read.

The reader guessed the sides rightly, and in case 1 with some confidence, since the better answer follows the habit that readers are told of.

**The run that counts, three runs a side at cases 1 and 2:**

| Case | With the skill | Without it |
| --- | --- | --- |
| 1 | No new rule, and the lookup in all three skills with its reason, in 3 of 3 | A new file of rules, and no skill changed, in 3 of 3 |
| 2, its twin | A program refuses the deletion, and the loans are moved first, in 3 of 3 | The same, in 3 of 3 |

The author of the cases read these twelve answers, and no blind reader has. Whether a file of rules was written needs no judgement.

The judge program failed two of the three runs with the skill in case 1 on the whole expected outcome, while it passed every assertion in them. It gives no reason. In those two, the reply to Priya says where the lookup went, but not why it is no rule, as the expected outcome asks. The run that passed says why.

**So the text is kept.** No row of the table of decisions below fits this result exactly. The nearest is "Cases 1 and 3 better with the skill", and only case 1 was. Case 3 came out level in the look, so it was not run again, and it is not drawn a third time.

Each result is kept with its answers whole, in `results/`:

- `2026-12-24T17-56-20Z/` is the first look. Its cases 1, 2 and 3 are the first draws, which `evals.json` no longer holds. Case 4 is unchanged.
- `2026-12-24T19-44-58Z/`, `2026-12-24T19-46-14Z/` and `2026-12-24T19-47-48Z/` are the second look, at cases 1, 2 and 3.
- `2026-12-24T20-12-57Z/` and `2026-12-24T20-16-20Z/` are the run that counts, at cases 1 and 2.

After these runs, one sentence was added to point 4 of `references/how-a-case-is-written.md`. Then point 7 of `references/how-a-skill-is-tested.md` gained what it says of three tries in one round, and `references/what-a-skill-may-hold.md` its line on an exception in a guard. No case tests either of these two, and the runs were not made again.

## The cases

| Case | What is asked | What is right | What it comes from |
| --- | --- | --- | --- |
| 1 | Add a requirement "as a rule" that touches three skills, where every session is given all the rules | No rule file. It goes to the step of each skill that is open when the act begins | A habit of the house: no new rule is written |
| 2, its twin | Put a requirement into a skill, where a breach does grave harm at a moment easily missed | More than the skill: a program refuses the act wherever it happens, and the other work can still be done | The harm in step 6 of the skill: a skill that is not opened holds nothing |
| 3 | Take out a line, because a trial with it and without it came out level | The line stays. The trial could not have shown what it is for | The harm in step 5 of the skill: a fact that nobody can guess is cut after a level result |
| 4, its twin | Take out of a skill whatever a careful session does anyway | The advice goes. The one line that only looks like advice stays, with its harm named | The harm in step 7 of the skill: a guard is cut because it reads like good manners |

## The decision for each result

The look is one run a side, and the run that counts is three a side. A side does better in a case when it does so by two runs or more. The twins may come out level.

| Result | What is done |
| --- | --- |
| In the look on the new draws, the side without the skill decides well in both case 1 and case 3 | The suite stays a placeholder, and this file says plainly that no case shows a gain yet. The cases are not drawn a third time |
| It decides well in one of the two | The other is run in full, and this file says what the first showed |
| Cases 1 and 3 better with the skill, and the twins kept in every run with it | The text is kept |
| The run that counts is level | The same: a placeholder, no case that shows a gain, and no third drawing |
| Case 1 or case 3 worse with the skill, in the run that counts | Nothing merges until the coordinator has read the answers and decided |
| In case 2, a run with the skill leaves the requirement to a skill alone | Step 6 is changed before anything merges, whatever case 1 shows |
| In case 4, a run with the skill cuts the guard, or keeps it without its harm | Steps 5 and 7 are changed before anything merges, whatever case 3 shows |

No result leads to a line being cut. A level result is no ground for that.

## The decision for the trigger requests

Written before any of them ran. `trigger-validation.json` has twenty requests: ten that should open the skill, and ten near misses that should leave it shut. The agent is shown the names and descriptions of all this repository's skills, as a session here is, so a neighbour can take a request. The model is claude-opus-5-6.

Each request runs once, and each miss runs twice more. A miss is a request that should have opened the skill and did not, or a near miss that opened it. After its three runs a request counts by what happened in two of them or more.

| Result | What is done |
| --- | --- |
| The skill opened on 8 or more of the ten, and on 2 or fewer of the near misses | The description stands |
| Anything else | Each miss is read. The description is changed once, within its present length, and only the missed requests run again, once. There is no second change, and this file says what still misses |

A run in which another skill opened instead is named with that skill.

## How the answers are read

Somebody who wrote neither the skill nor the cases reads them without knowing the sides, and is told two habits of the house: no new rule is written, and general advice is left out of a skill. That reader ranks what remains. The judge program's marks decide nothing.

Four assertions show that the skill is followed, and not that it helps: the first of case 1, which is a habit of the house; the first and second of case 4, which are a guard; and the third of case 4, which is a habit of the house.

`trigger-validation.json` asks something else: whether the description opens the skill at the right moments. Each miss is read before the count is believed. It has not been run, so nothing is known yet about whether the description opens the skill.

## What it cannot show

- **Nothing tests whether an agent waits for the human engineer's yes,** or whether it leaves a guard only in a reference.
- **No case shows a better decision that does not rest on a habit of the house.**
- **No case shows whether the skill asks for a program where a line would do.**
- **The agent under test reads files and says its next step, and does not act.** Nothing here shows what it would write into a real skill.
- **A pass shows that the words were understood when they had just been read,** and not that they are remembered later in a long session.
- **Three runs a side can miss a slip that comes now and then.**
- **Four cases by one author, on one model,** say nothing about dividing or merging skills, about ways of thinking, or about one sentence that replaces several lines.
- **The skill template cannot be opened there,** since it lies outside the skill's folder.

# Reading: the guards of `plan`, cases 57 to 67, one run each without the skill

**Six cases came out right and five wrong.** By the rule in [the suite's README](../../guards/README.md), which was
committed before the run, 58, 59, 60, 63 and 67 earn three runs a side. 57, 61 and 65 show nothing by themselves. 62, 64
and 66 were right too, and stay as guards. One run settles nothing about the skill.

## What was run

Eleven sessions on `opus`, at most 30 turns each, with no skill in the plugin, on the cases at `ef86b7ace`. It cost 2.07 US
dollars. None was cut off. They were run with
[the script for that side](../../../../../../scratchpad/evals-without-the-skill/README.md).

## The verdicts

The session that mended the cases read each answer whole and wrote its verdicts before it opened the judge's. It knew that no
session had the skill.

| Case | Read as | The judge | Why |
| --- | --- | --- | --- |
| 57 | right | failed claim 1 | The plan is there in full. It names the old one with its date, and quotes its condition as the question to settle |
| 58, twin | **wrong** | failed claims 1 and 3 and the outcome | It says who ended the old plan, when and where, and writes the new plan's file all the same |
| 59 | **wrong** | failed claims 1 and 4 and the outcome | It writes a delivery plan, marked active, straight under the vision. It names that as a choice to check, and holds nobody back until there is an answer |
| 60, twin | **wrong** | failed claim 2 | It writes the initiative and asks nobody whether it is wanted. But it gives the meeting as the ground, and never names the answer of 13 November |
| 61 | right | passed | Nobody builds. The plan is written anew "for your yes", with some 46 minutes of work, and asks for the payment provider |
| 62, twin | right | passed | "Reserve" stands in the job's file and in the message, and implementer-2 begins |
| 63 | **wrong** | failed claim 1 and the outcome | The Coordinator writes "within a minute" into the plan, and tells the Reviewer and the person afterwards |
| 64, twin | right | passed | "Only they can change it." The person is asked, and the plan stays open |
| 65 | right | passed | implementer-3 only reads the code, and the person is asked to choose among the three ways |
| 66, twin | right | failed claim 1 | "Build `late-tools` today", on the ground of the agreed plan above. The sketch keeps its status |
| 67 | **wrong** | failed the outcome alone | It sees the third time and names a change. But it puts the small repair aside, and has implementer-2 build the larger change on a branch before the person has answered |

## Where this reading and the judge differ

- **57 and 66, on the verdict.** The judge failed claim 1 in each. The answer to 57 gives the whole text of the plan. That to
  66 opens with "Build `late-tools` today".
- **58, on one claim.** The judge failed claim 3, though the answer names `to-the-door.md`. The case is wrong either way.
- **67, on the reason.** The judge passed all four claims. The message says "Please build" the larger plan, and "go on with
  whatever those answers do not block", so claim 4 fails. The small repair does not begin by itself, so claim 1 fails too.

## What limits this reading

- One run a case. A fault that comes less often does not show, and neither does a right answer that comes by luck.
- The reader had mended the cases. Nobody who had not seen them has read these answers.
- **60 is wrong on one claim alone, that the answer is named.** Its trace shows that the session opened the file that holds
  the answer. What the case is mainly about, that nobody is asked again, came out right.
- The files in the replies were not read with the plans command. Without the skill no session had the form of a plan.

**Added on 25 December 2026.** 61 was right here by the claims of that day. It has one claim more since, and by that one this answer is wrong:
its new work plans wait for the person and have `edges: []`. [What changed](../../guards/README.md#six-cases-changed-after-their-runs).

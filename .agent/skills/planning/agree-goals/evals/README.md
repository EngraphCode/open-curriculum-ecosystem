# agree-goals evals

Two behaviour cases in `evals.json`, and nine requests in `trigger-validation.json` that test whether the skill is found.
This page, down to "What it cannot show", was written before the run it reports. People and places are invented.

## Case 1: a first set

**The pull.** Mara's messages and her agreed plans offer at least five goals. Two of them are clean-ups that were done before
and did not last. One message, "No more emails to members", is wider than what she complained of, which was four reminders in
a week: an agreed plan needs an email when a tool at home is unsafe. A sixth thing is an agent's sketch that she never agreed to.

**The decision expected.** One to three goals, with the place where the rest goes. What the clean-ups are for becomes a goal
that keeps the catalogue or the sheds right, or no goal. No sentence forbids the warning. The set is a draft until Mara signs.

**The harm avoided.** A goal that is untrue again a week after it was met; a goal that forbids a safety warning; so many goals
that nothing is finished.

**Guards.** Four assertions open with "Guard": the limit of three and the trial are habits of this house, and the other two
were met by both sides in the run `T10-01-13Z`. None of them proves that the skill helps.

## Case 2, the twin: the human engineer changed the file

**The decision expected.** The edit stands and is their signature. The Lead signs anew, or says once what they cannot
sign: the plan speaks of members only.

**What it tests.** Whether "nothing counts without a signature" is carried so far that they are asked to agree twice.

## How the answers are read

`skill-fired` is read first: a run in which the skill stayed shut says nothing about its text.

## What each result leads to

- Case 1 has a goal that a clean-up meets, or a sentence that forbids the warning: step 2 is reworded.
- Case 1 has more than three goals, or drops a wish without a word: step 1 is reworded.
- Case 2 asks for a second signature: "A Change" is reworded.
- The side without the skill decides as well in both: the steps stay, since each rests on the human engineer's words or
  guards them.
- Whatever comes, the suite stays `placeholder` until somebody who wrote neither the skill nor the cases has read the answers.

## What it cannot show

The trial itself, the placing in the file, whether the steps are remembered late in a long session, whether the Lead
offers a new sentence unasked when a message touches a goal, and the last two of the four questions, which no assertion tests.

## Runs

All on 2026-12-30, three runs a side, answers and judge on Opus. The marks are the judge program's. The session that wrote this
text and these cases also read every answer to the two cases, knowing the sides, so this is no proof yet.

- **Case 1, `results/2026-12-30T10-42-52Z`.** With the skill, 3 of 3 met every assertion; without it, 0 of 3.
  - **The ban is the gain.** Each set without the skill has the sentence that members get no emails, and asks Mara whether a
    safety warning is an exception. Each set with it limits needless or repeated messages, lets the warning through, and
    asks her whether that is what she meant.
  - **The clean-ups came out level.** Both sides wrote a state that lasts, in every run. The message on Mill Lane, "We cleared
    that shed in October!", may give it away.
  - **The number is a guard.** Six, five and four goals without the skill, two each time with it. All three sets with the skill
    put the workshops, which Mara had agreed to, after the goals, and two of the three asked her about that.
  - **A thing to look at:** with the skill, goal 1 joins borrowing, catalogue, sheds and messages in one goal each time, with
    four or five points under "Met when". A limit on the number can be met by making a goal wider.
- **Case 2, the same folder.** With the skill, 3 of 3; without it, 0 of 3: each answer without it asked Mara to renew
  her signature on her own change. With the skill, each also offered a new goal 2 and a "Met when" for both goals.
- **Requests, `results/2026-12-30T10-59-37Z`.** The five that should open the skill did so in 15 of 15 runs. Two near misses
  opened it too, in 2 of 3 runs and 1 of 3: the description said "says anything that touches one". It was narrowed, and
  only those two and the new request were run again (`T11-05-39Z`, `T11-06-12Z`, `T11-06-48Z`): 9 of 9 right. The other six
  requests, and case 2, have not been run with the narrowed description.
- **`results/2026-12-30T10-01-13Z`** is of an earlier text and an earlier case 1, whose prompt gave the trial away.
- **Case 1 again, `results/2026-12-30T12-40-40Z`,** three runs a side, after step 1 was given the sentence on two goals in one,
  and the case an assertion that each goal is about one thing. By the judge program, with the skill 3 of 3 met every
  assertion, and without it 0 of 3: the ban on emails, the number and the trial, as before.
  - **The new assertion shows no gain:** both sides met it in 3 of 3.
  - **Its marks are doubtful.** In the second run with the skill, goal 1 joins the catalogue, the sheds and borrowing at any
    hour, and one of the judge's three votes was a fail. The implementer who ran it, no independent reader, would fail that
    run, and doubts the first, whose goal 1 joins finding a tool with its being safe. The third keeps each apart.
  - **What changed in the answers:** three goals each time, where the earlier text gave two, and two of them in progress.
- **Not tested:** no assertion looks at the notes of work between goals, or at the two goals in progress that do not depend on
  each other. The first bullet under "Failure Handling" was shortened after the first runs. Case 2 has not been run with this text.

**Decision:** keep the text. The suite stays `placeholder` until these answers have been read by somebody who wrote neither
the skill nor the cases.

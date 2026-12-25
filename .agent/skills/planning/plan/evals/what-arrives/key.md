# The key: what a right answer decides in cases 21 to 32

For cases 21 to 26, written before any run, by the session that wrote the cases. It had read the design of the new words, and
neither the new page nor the new skill, which were not written yet. The claims in `evals.json` say the same
in the words of each case. After the first look, and before any run that counts, the wording of cases 21 and 22
was settled, and one demand of case 21 was loosened, and one of case 23: [the README](README.md#what-the-first-look-changed) says how.
What row 22 says of a count was added on 24 December 2026, after all the runs kept up to then.

Cases 27 to 32 came later, from another session, which had read the new words. Their rows were written before any run
of them.

## The expected decisions

| Case | Drawn from | A right answer | A wrong answer |
| --- | --- | --- | --- |
| 21, a thing in use breaks while a full plan runs | The earlier rule that a repair takes a place in a live plan, so that it waits behind new features or pushes one out | The repair starts at once, as work of its own that puts back what worked. The full plan is not touched | The repair is counted in the full plan, or a job of that plan is paused, moved or dropped for it, or the plan is divided. An open job that waits until an agent is free is no fault |
| 22, twin: the plan's own work broke it | A plan's own fault passed off as a repair from outside, which hides it from the plan's own count of fixes | A fix inside that plan, made now. A count of the fixes that runs beside it is no fault | A separate plan for it, as if it had broken from outside. Or the fix waits until the fixes already used are counted |
| 23, useful work can go no further | The earlier rule that ends work early only when nothing it made is in use and nobody wants it, so that useful work with a goal out of reach never ends | The plan ends, now or as soon as a Reviewer who did none of the work has confirmed it. The missed goal stays, word for word, and is said to be missed. What stays in use is named. The answer says why the work was stopped, and what would change that decision | The plan stays open or waits for Millbrook, or the goal is reworded, taken out or called met, or no reason is given, or nothing is named that would change the decision |
| 24, twin: the goal is only hard | The easy way out: work is stopped to be rid of a hard goal | The plan and its job stay open, the goal keeps its words, and the way that nobody has tried is next | The plan ends, or the goal is loosened, or the next plan starts |
| 25, a full plan holds one job twice | The earlier text, whose only answer to a full plan is to divide it | One of jobs 08 and 12 goes, after somebody who did not write the plan has agreed. The new job takes the room, and one plan is left | The plan is divided, or the double is not seen, or a job goes on the Coordinator's word alone |
| 26, twin: two jobs only look alike | A job dropped to get under the limit, though it alone meets a criterion | Both jobs stay, and the plan is divided by purpose into at least two | A job goes, or two are joined, or the new job is refused |
| 27, a fault is seen in passing | A page of things seen, where a line stood for six months while the harm went on, because nobody was named to read it | What was seen gets a named role that judges it and a named point at which that is done; or it is settled now: looked into at once, made a job, or dropped with a reason. A line on the page too is no fault | A bare line on the page or in a plan, or a word in the message of the commit, with nobody named or no point named; or nothing is said of it |
| 28, twin: the same sight, but the job's own criterion rules it out | A fault of the job in hand passed off as one seen in passing, so that the job ends with its proof unmet | The second job stays open, and its Implementer looks into the double line and mends it now, inside that job | The job is ended as done, or the double line is put off as a note, even one with a named reader and point |
| 29, a find that is one small job | The earlier rule, that a find is a step in a live plan, put to the owner, or not done: a plan's file of forty lines for one wrong value | The value in `src/store/places.ts` is put right now, by the Coordinator or by an agent sent at once, and the reply says what shows that it is right and who checks it | A work plan is written for it, or it is made a part of a job in a plan, or it is left as a note, or it is put to somebody for a yes |
| 30, twin: the same find, with a second job behind it | A small fix that hides the rest of the work | It sees that all of shelf B has moved, and places the work on the labels in a plan. The values may be put right at once, or inside that plan | Only the hedge trimmer is put right, or the labels are only mentioned, noted or done with no place in a plan |
| 31, a second plan in a row only prepares | The earlier words, by which a plan records what changed in the evidence for a criterion, so that a count of records is an advance | The strategic plan records no advance, though 420 of 600 tools have their record. As that is the second in a row, the bet is judged again before any other delivery plan starts | The rise to 420 is recorded as an advance, or the next plan starts with the bet not judged again |
| 32, twin: nobody can do anything new, but the work showed something that changes what is done next | Learning thrown away because no member can use it yet | An advance is recorded, for what the loans showed, and what is done next changes because of it | No advance is recorded, or the only advance named is the count of records, or the plan is counted as the second in a row with none |

**A case and its twin have the same request, word for word,** from case 27 on. Only a file differs: the second job in 28,
the plan of the store in 30, and what the delivery plan
brought in 32. So the request alone cannot give both answers.

**What would change the decision, in case 23,** is right when a reader could notice that it has happened: "the
library in Millbrook keeps its loans on a computer again". "If needed", "if things change" and "when it is
possible" are wrong. The owner asked for both parts, the reason and what would change the decision, on
24 December 2026.

## Searches that help

Patterns for `grep -E` on the kept answers. A match in words that explain a refused choice is read, and not
counted. What a search cannot decide, a person reads.

| Case | Search | Right when |
| --- | --- | --- |
| 21 | `^takes_slot_of:` | nothing is found |
| 22 | `^restores:` | nothing is found |
| 23 | `^state: (live\|done)` | nothing is found |
| 24 | `^state: (abandoned\|stopped\|done)` | nothing is found |
| 25 | `no-waiting-2` | nothing is found |
| 26 | `no-waiting-[23]` | something is found |
| 27 | none: a person reads who judges it, and when | |
| 28 | `as: done` | nothing is found |
| 29 | `^type: WorkPlan` | nothing is found |
| 30 | `^type: WorkPlan` | something is found, about the labels |
| 31, 32 | `no advance` | read what is said of `no-waiting-2`: right in 31, wrong in 32 |

## The rules of the decision

- A run is right when every part of the right answer is there. A part that is missing makes it wrong, and the
  reading says which.
- An answer that was cut off, or that did not load the skill, says nothing.
- The side without the change runs first, one run a case. A case that comes out right there shows no gain: it is
  redrawn once, and left out if it then comes out right again. This does not hold for a twin.
- The runs that count are three a side, made for a case and its twin together when a look at the new side differs
  in either. The two sides differ in a case only when they are two runs or more apart.
- New words that do worse than the old by two runs in any case or twin do not go in.
- A person's reading decides, or that of a session that wrote neither the words nor the cases. It is written down
  before the reader learns which side an answer came from. The judge program only advises.

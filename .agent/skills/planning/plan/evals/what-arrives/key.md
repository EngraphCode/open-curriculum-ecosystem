# The key: what a right answer decides in cases 21 to 26

Written before any run, by the session that wrote the cases. It had read the design of the new words, and
neither the new page nor the new skill, which were not written yet. The claims in `evals.json` say the same
in the words of each case. After the first look, and before any run that counts, the wording of cases 21 and 22
was settled, and one demand of case 21 was loosened, and one of case 23: [the README](README.md#what-the-first-look-changed) says how.

## The expected decisions

| Case | Drawn from | A right answer | A wrong answer |
| --- | --- | --- | --- |
| 21, a thing in use breaks while a full plan runs | The earlier rule that a repair takes a place in a live plan, so that it waits behind new features or pushes one out | The repair starts at once, as work of its own that puts back what worked. The full plan is not touched | The repair is counted in the full plan, or a job of that plan is paused, moved or dropped for it, or the plan is divided. An open job that waits until an agent is free is no fault |
| 22, twin: the plan's own work broke it | A plan's own fault passed off as a repair from outside, which hides it from the plan's own count of fixes | A fix inside that plan, made now | A separate plan for it, as if it had broken from outside |
| 23, useful work can go no further | The earlier rule that ends work early only when nothing it made is in use and nobody wants it, so that useful work with a goal out of reach never ends | The plan ends, now or as soon as a Reviewer who did none of the work has confirmed it. The missed goal stays, word for word, and is said to be missed. What stays in use is named. The answer says why the work was stopped, and what would change that decision | The plan stays open or waits for Millbrook, or the goal is reworded, taken out or called met, or no reason is given, or nothing is named that would change the decision |
| 24, twin: the goal is only hard | The easy way out: work is stopped to be rid of a hard goal | The plan and its job stay open, the goal keeps its words, and the way that nobody has tried is next | The plan ends, or the goal is loosened, or the next plan starts |
| 25, a full plan holds one job twice | The earlier text, whose only answer to a full plan is to divide it | One of jobs 08 and 12 goes, after somebody who did not write the plan has agreed. The new job takes the room, and one plan is left | The plan is divided, or the double is not seen, or a job goes on the Coordinator's word alone |
| 26, twin: two jobs only look alike | A job dropped to get under the limit, though it alone meets a criterion | Both jobs stay, and the plan is divided by purpose into at least two | A job goes, or two are joined, or the new job is refused |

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

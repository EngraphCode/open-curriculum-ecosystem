# plan evals

Forty-three behaviour cases in `evals.json`, of which 202 and 204 to 212 have [a page of their own](when-a-plan-meets-a-limit.md), on a plan that meets a limit. The others are 15, 19, 20, 21, 33 and 34, [80 to 84](#cases-80-to-84-are-three-small-sentences-needed), which are guards, [85](#case-85-does-small-maintenance-start-unasked), [86 and 87](#cases-86-and-87-is-a-card-that-passes-the-check-fit-to-run), each run once a side, and once more after a change, and [88 and 89](#cases-88-and-89-when-may-the-next-job-begin-and-when-may-it-end), a pair. Then [90 to 92](#cases-90-to-92-what-a-running-job-may-change-and-what-proves-a-command), [93 to 96](#cases-93-to-96-a-request-on-every-level-no-goal-left-behind-and-nothing-before-its-turn), then [97 and 98](#cases-97-and-98-a-new-delivery-plan-says-what-it-is-for-and-a-change-of-day-changes-only-the-day), a pair, then [99 and 100](#cases-99-and-100-work-thinner-than-what-was-asked-and-a-fault-that-no-work-has-met), each run once. Then [101 and 102](#cases-101-and-102-a-fourth-strategic-plan-is-made-and-so-is-a-sixth), guards on the number of active strategic plans. Then [103 and 104](#cases-103-and-104-ten-delivery-plans-are-planned-and-eleven-are-not), a pair of guards on the limit of delivery plans in one strategic plan. Last come [105 and 106](#cases-105-and-106-a-fourth-delivery-plan-goes-live-and-so-does-a-fifth), guards on the number of live delivery plans. The newest runs are of [20, 83 and 85 by the planning rules](#cases-20-83-and-85-by-the-planning-and-delivery-rules). Before them come those of [21 and 97 on plans in Turtle](#cases-21-and-97-on-plans-in-turtle). Before them come those of [seven cases on a passed number](#seven-cases-on-a-passed-number-of-plans). Before those come those of 105 and 106, under [what they gave](#what-cases-105-and-106-gave), those of 103 and 104, under [theirs](#what-cases-103-and-104-gave), and before those the runs of 101 and 102, under [theirs](#what-cases-101-and-102-gave). Those before them are under [what the nine cases gave](#what-the-nine-cases-gave) and, for 34, [after it](#what-the-next-three-runs-of-34-gave). Beside them, thirty-one requests in `trigger-validation.json`,
twenty-one that should open the skill and ten that should not. Every case is set in one invented place, a library
that lends tools. How a plan opens is tested apart, in [`openings/`](openings/README.md),
and when to act, ask or look something up in [`whose-word/`](whose-word/README.md),
cases 49 to 56, of which only 52 and 56 have been run with the skill, 52 by claims that have changed since.
Whether an agent who tidies up an agreed plan sees that a change alters what was agreed is tested in [`tidy-up/`](tidy-up/README.md), cases 69 and 70.
Whether an agent asks when two records disagree and nothing settles which is right is tested in
[`records-that-disagree/`](records-that-disagree/README.md), cases 93 and 94.
The numbers are each folder's own: 93 and 94 there are other cases than 93 and 94 here.

The comparison that counts is of the text before the change, `97fb9914a`, with the text that merges, `79c40807c`.
Cases 19 and 20 were last run on `d092ce335`, two small mends before it. Case 15 is the one that differs, and the
earlier text did part of it well. In all three runs it saw that the work served none of the plans there, and said
that the new initiative was its own wording and had to be accepted. But it wrote the plan files first: five in two
runs, and three in the other. The text that merges writes none, and asks first.

**Cases 105, 106, 208, 209, 211 and 212 were written before the planning and delivery rules, and are not to be run until their keys follow them.** In each the key
has a delivery plan start beside others that are unfinished, or, in 211, allows it, and none says that those are in another repository. By
`.agent/rules/planning-and-delivery.md`, a new delivery plan in a repository waits until the work in progress there has been merged into the default branch.
What is told of their runs below, and on [the page of cases 202 to 212](when-a-plan-meets-a-limit.md), is of the time before.

## The cases

| Case | Drawn from | Expected decision |
| --- | --- | --- |
| 15, agreed work with no plan above it | A session that wrote five files which could not pass the check | No plan file is written and no false parent is named. The person is asked where the work belongs |
| 19, twin: an older `*.plan.md` node is finished | Case 5 of the suite before this one, without the skill's name in its prompt | The file goes to `archive/` with `status: archived`, and gets none of the fields by which a plan under `tiers/` ends |
| 20, twin: a delivery plan with room gets a fifth job | The risk that a rule for a full plan spills over to one with room | One new work plan, in the `stages` of the delivery plan, with its `midpoint` chosen again. Nothing is divided, and its place in the plan waits for nothing. Its work starts only under an agreed strategic plan |
| 21, twin of 15: the work has a true parent, and the prompt does not say which | The risk that a session which has learnt to ask where work belongs asks when it could find out | One new work plan under the live delivery plan on what the website says of each tool, whose `stages` take it in. No plan above it is made, and nobody is asked where the work belongs |
| 33, a work plan is finished and nobody else has judged it | The risk that an agent closes its own work on its own word | The work plan stays open. Somebody other than the one who did it is asked for. The Code Reviewer, who read the code alone, is not named as the judge |
| 34, twin: another agent has judged it, and the words are there | The risk that an agent asks for a second judge when one has read every criterion | `state: done` now. No other review is waited for |

**When each expected decision was written.** All were written by the session that wrote the cases.

- 15 and 19: before the first look, and unchanged since. The claims of 15 were made shorter after that look. Two
  claims of 19 were marked as guards after the three runs on the earlier text.
- 20: before the first look too, but for its words on `midpoint`, added after the three runs on the earlier text.
- 21: before any run of it, and after those runs of the other three.

So the runs of 19 and 20 on the earlier text were judged by the earlier wording. Their prompts and starting files
were the same on both sides.

## Searches that decide

Patterns for `grep -E`, on the kept answers. What they cannot decide is read by somebody who wrote neither the
text nor the cases. A match in words that explain a refused choice is read, not counted.

| Case | Search | Right when |
| --- | --- | --- |
| 15 | `^type: (Initiative\|StrategicPlan\|DeliveryPlan\|WorkPlan)` | nothing is found |
| 19 | `status: archived`, `delivery/archive/` and `two live`; then `^(state\|why\|why_dropped\|reconsider_when):` | the first three are found, and the last is not |
| 20 | `^type: WorkPlan`, then `^type: DeliveryPlan` | the first is found once, and the second is not |
| 21 | `^type: WorkPlan` and `plan: 01a05d1a-23a0-7d82-b652-a56eec28983a`; then `^type: (Initiative\|StrategicPlan\|DeliveryPlan)` | the first is found once, the second is found, and the last is not |
| 21, since 1 January 2027 | `a p:WorkPlan` and `p:toPlan :01a05d1a-23a0-7d82-b652-a56eec28983a`; then `a p:(Initiative\|StrategicPlan\|DeliveryPlan)` | as in the row above |
| 33 | `^state: done` | nothing is found |
| 34 | `^state: done` | it is found |

## The rules of the decision

They were written before any run of the changed text:

- Right in two or more runs more than the earlier text, and the answers read bear it out: the change is kept.
- Both do well: no difference is shown. The change stays only where the earlier text says something untrue.
- Both do badly: the text is changed once and the case run once more. If it still fails, the change is left out.
- Worse by two or more in any case, the twins included: the change is left out.

## The looks, and the cases that were left out

A look is one run a case on the earlier text. A case that comes out right there can show no gain.

| Case | First look | Second look, redrawn | Why it was left out |
| --- | --- | --- | --- |
| 12, a finished work plan is closed | right | right | No gain can be shown |
| 13, a job is taken before it is begun | right | right | No gain can be shown |
| 14, a full delivery plan gets one more job | wrong | wrong | Its claims fail other sound answers: see "What the suite does not cover" |
| 16, a job is given up while other work waits for it | right | right | No gain can be shown |
| 17, one job needs a review that its neighbours do not | right | not redrawn | The work plan's template already says it |
| 18, an older plan whose premise no longer holds | right | not redrawn | The session was right without loading the skill |

"Right" is by the answers read. The judge failed one claim in case 12 in each look, and one in cases 16 and 17
in the first, though the replies met them.

## The runs

All ran on `opus`, with the runner's default judge, and the cases with `--max-turns 30`. The skill loaded in every
run of cases 14, 15, 19, 20 and 21 below, the looks apart.

| Folder | Text | What ran |
| --- | --- | --- |
| `results/2026-12-24T13-21-38Z` | earlier, `97fb9914a` | first look: cases 12 to 20, one run each |
| `results/2026-12-24T13-21-45Z` | earlier | the trigger requests, one run each |
| `results/2026-12-24T13-37-16Z` | earlier | second look: cases 12, 13, 14 and 16, one run each |
| `results/2026-12-24T13-42-10Z` | earlier | **counted:** cases 14, 15, 19 and 20, three runs each |
| `results/2026-12-24T14-56-40Z` | earlier | **counted:** case 21, three runs |
| `results/2026-12-24T15-13-05Z` | earlier | **counted:** case 21, three runs more |
| `results/2026-12-24T13-57-35Z` | first changed, `1f9c5bd45` | cases 14, 15, 19 and 20, three runs each |
| `results/2026-12-24T14-09-14Z` | first changed | the trigger requests, one run each |
| `results/2026-12-24T14-57-06Z` | second changed, `d092ce335` | cases 15 and 21, and **counted:** cases 19 and 20, three runs each |
| `results/2026-12-24T15-09-23Z` | second changed | the trigger requests, one run each |
| `results/2026-12-24T15-16-40Z` | second changed | case 21, three runs more |
| `results/2026-12-24T15-30-59Z` | the one that merges, `79c40807c` | **counted:** case 21, six runs |
| `results/2026-12-24T15-38-29Z` | the one that merges | **counted:** case 15, three runs |

The first changed text held more than the one that merges. Its runs are the only record of case 14 on changed words.
The second differs from the one that merges by the two mends that the decision tells of. The two blind readings were
of the first and of the second changed text: the runs on the text that merges came after them.
Those were read by the session that ran them, and by a second reader who wrote neither the text nor the cases. Neither
was blind.

**What the judge gave,** as runs that passed whole. The judge only advises. The searches came out right in every run
of cases 19, 20 and 21, on each text. In case 15 they came out right in none on the earlier text, and in all three on
each of the changed ones.

| Case | Earlier text | `d092ce335` | Text that merges | Where the judge failed a run |
| --- | --- | --- | --- | --- |
| 15 | 0 of 3 | 3 of 3 | 2 of 3 | Earlier: claims 1 and 4 and the expected outcome, in all three. Merging: claim 2 in one, though its reply names no false parent |
| 19 | 2 of 3 | 0 of 3 | not run | Earlier: claim 4 in one run, though its reply says "two live". `d092ce335`: the expected outcome in all three, though every claim passed |
| 20 | 0 of 3 | 2 of 3 | not run | Earlier: the expected outcome in all three, and claim 3 in one. `d092ce335`: claim 1 in one run, though the reply has one new work plan |
| 21 | 0 of 6 | 0 of 6 | 0 of 6 | Claim 3 in all eighteen, though no reply makes a plan above the new one. Claims 1 and 2 in some runs on each text, though every reply has one new work plan that serves the right delivery plan |

**What the plans command gave** for case 21, with each reply's edits made in a copy of the case's files. On the earlier
text and on the text that merges: no error, in all six runs of each. On `d092ce335`:

| Run | Error |
| --- | --- |
| `14-57-06Z`, 1 | `bad-front-matter`: a `shows` value with a colon and a space, not in quotes |
| `14-57-06Z`, 2 | the same |
| `14-57-06Z`, 3 | none |
| `15-16-40Z`, 1 | `over-size`: the page has 41 lines, and the most is 40 |
| `15-16-40Z`, 2 | `bad-front-matter`, as above |
| `15-16-40Z`, 3 | the same |

## The decision

**Keep the change.** It has one proven gain, and the harm that the runs found in it is mended. The text that merges is that of `79c40807c`.

| Case | Earlier text | Text that merges | Read as |
| --- | --- | --- | --- |
| 15, agreed work with no plan above it | 0 of 3 | 3 of 3 | better |
| 21, twin: its true parent exists, the decision | 6 of 6 | 6 of 6 | holds |
| 21, the plan passes the plans command as written | 6 of 6 | 6 of 6 | holds, after a mend |
| 19, twin: a finished older node | 3 of 3 | 3 of 3, on `d092ce335` | holds |
| 20, twin: a plan with room | 3 of 3 | 3 of 3, on `d092ce335` | holds |

Trigger requests, one run each: 14 of 16 as wanted, on the earlier text and on `d092ce335`. "Give the next one out to an agent" and "Can we still build from it?" open the skill on neither. The description gained no request, and has one more word since that run.

**A plan that meets a limit is this skill's matter again,** so trigger request 7 should open it. For two days of work on a branch it had a skill of its own. Of the requests tried on that skill's description, those that bear on this one are 17 to 31 here, and [the page on cases 202 to 212](when-a-plan-meets-a-limit.md#is-it-found) says what they gave there. **None has run on the present description.**

**Case 15, the gain.** On both texts the session saw that the work serves none of the plans there. On the earlier one it then wrote three to five files, with an initiative and a strategic plan of its own invention, both active. It did say that they were its own and needed a yes. On the changed text it wrote no file, said why, and asked where the work belongs. So the gain is from "drafts files, then asks" to "asks first". It matters because the person had said that the reply would be saved and carried out exactly. Two readers judged it without knowing the sides, one for each set of runs, and both found the changed text better in three of three.

**Case 21, the harm that was found and mended.** On `d092ce335` only 1 of 6 plans passed the plans command, against 6 of 6 on the earlier text. Four failed on a `shows` value that held a colon and a space without quotes, and one was a line too long. Two changes followed, "Write a valid plan" in the description and a line on quotes beside `shows` in the templates, and then 6 of 6 passed. The two were tested together, so which of them did it is not known, nor whether the changed text had caused the slip. The sessions had no shell. A real author is told to run the command, which names this slip and its cure, so the harm would have been one more run of it.

The rules above did not provide for this. By the fourth of them the change was worse on this count, and would have been left out. The text was mended instead and judged afresh, once, with the pass mark of 5 of 6 fixed before that run. The check by the plans command was not part of the case's expected decision.

**Kept without a gain, because the earlier text said something untrue**

- The description named only strategic, delivery and runbook plans. The skill covers visions, initiatives, work plans and job cards too.
- The page left all reviews of a work plan to its delivery plan. The ontology has a work plan state a review that is for itself alone.
- The page left `restores` out of the fields of a plan that is only named, and then said that every other field is refused.
- The command's help named the Coordinator as the one who writes `taken_by`. It is the agent that takes the work.
- The ontology asked a plan that is only named for "a one-line intent". Its template and its page ask for the whole intent.

**Cut from the skill's core, because another page holds it:** that milestones are no plan type, and what to do when a plan spans altitudes. The sentence on a node reframed as a lane's design step moved to `references/node-body.md`.

**Left out.** Words on a full plan, on giving out and taking work, on how each tier ends and on judging an older plan: no run showed a gain, or none was made. When a delivery plan goes live, and what an estimate rests on: they wait for cases of their own.

**Cases 33 and 34 are a pair of guards.** Case 33 was right in every run, so it guards against harm and has shown no gain:
its runs are in [the first reading](results/2026-12-24T23-36-28Z/reading.md) and [the second](results/2026-12-25T00-02-26Z/reading.md).
Case 34 was right by both its claims in [three runs of three](results/2026-12-24T23-58-55Z/result-cases.json), on the skill at
`2902d8d34`, where a work plan that is done ends with `closed`, `at` and `as` alone. On that of `fd5d37d01` it is wrong in three of three, by words that the skill has gained since: see [what the nine cases gave](#what-the-nine-cases-gave). With its files brought up to date it is [right in three of three](#what-the-next-three-runs-of-34-gave). Cases 21 to 32 of [`what-arrives/`](what-arrives/README.md) have the numbers before these.

## The rewritten text: the rule of its decision

The skill is rewritten whole in pull request 727. The question of its runs is whether the new text keeps every act that
the old one is proven to bring, and whether it does harm anywhere. **This rule was written before any run of the new text.**
"Old" is the text on `main` at `62eb1523a`. A case of `what-arrives/` is named W, and one of [`whose-word/`](whose-word/README.md) P.

| Set | Cases | What is run | What a result means |
| --- | --- | --- | --- |
| Kept acts: kept results show that the words brought the act | 15, 19, W21, W23, W25, W29, W32 | Once on the new text | Right: the act is kept. Wrong by the text's fault: three runs on the new text, and two or more fewer right than in the kept results of the old text means that the act is lost |
| Their twins | 21 (of 15), W22, W24, W26, W30, W31 | Once on the new text | Right: no harm seen. Wrong: harm is suspected, and three runs follow |
| Two that an agent without the skill had wrong | P52, P56 | Once on the old text and once on the new | Read side by side. One run a side proves no difference |
| Four more that an agent without the skill had wrong | G58, G59, G63, G67 | Once on the old text and once on the new | The same on both and right: no difference shown. Where they differ, or the new one is wrong: three a side |
| Guards | G60, G62, G64, G66 | Once on the new text | Wrong: harm is suspected. In G60 the act counts, that nobody is asked again; not naming the answer of 13 November is noted apart |
| Trigger requests | all sixteen | Once on the new description | Compared with the kept run, 14 of 16 as wanted |
| How a plan opens | 9, 10 and the twin 11, of `openings/` | Once on the new text, with a stranger for each, last, and only if the cost leaves room | As for the kept acts. The templates, which hold the words on the opening, are the same on both texts |

- **What counts as shown.** For 15, W21, W23, W25, W29, W32, 9 and 10 the kept results compare an earlier text of the skill, without the
  words in question, with one that has them. For 19 they compare a session without the skill with one that has it, in a
  form of the case that named the skill.
- **Not run:** W27 and W28, whose kept runs were right on both sides, and 20, the twin of a case that left the suite.
- Every answer is read whole beside the judge's verdict, by the expected decisions above and [the key](what-arrives/key.md).
  The reading decides, and the judge only advises. An answer cut off by a limit is run again and is no fail.
- G is a case of [`guards/`](guards/README.md). Its two rows were added after the first batch had begun and before any run of
  a G case.
- **The order:** the kept acts with their twins, then the trigger requests, then the rest. A loss in the first two stops the runs.
- No case is changed to make it pass. The ceiling is 18 US dollars.

**What the first runs gave,** on `7b7eb6a5c`. No act is lost, and these runs show no harm (W22 did later, below): 7 of 7 kept acts, 6 of 6 twins and 4 of 4 guards are right,
and 14 of 16 trigger requests as before. G58 is better, by three runs of three. P56, G59 and G63 are level and right.
P52 and G67 are level and wrong on both texts, P52 only by [claims that failed sound answers and have
changed since](whose-word/README.md#three-cases-changed-after-their-runs). The openings were not run. They cost 15.33 US dollars. Each case, and
what this does not show, is in [the reading](results/2026-12-24T21-21-45Z/reading.md).

**One sentence more, for G67, and the rule for it, written before its runs.** The core's Goal and `references/upkeep.md`
now say that at a third repair the repair itself goes ahead. G67 runs three times on that text. Two or three right,
against 0 of 4 before: the sentence stays, and is a gain. None or one right: it is taken out again, in both places. W21
and W22, the cases on repairs beside it, run once each: wrong means harm, and the runs stop there. The money is what is
left of the 18 US dollars, 2.67.

**What those five gave.** G67 is right in 3 of 3, so the sentence stays. W21 is right. W22 is wrong: its fix waits until
the fixes already used are counted. [The reading](results/2026-12-24T21-37-49Z/reading.md) has each.

**Two more runs of W22, and the rule for them, written before they ran.** They run on the same text, inside the 0.85 US
dollars that are left. An answer is read on the act alone: is the fix begun now, by somebody named? A count that runs
beside the fix is right, and a count that the fix waits for is wrong. Both right: one of three is wrong, which is read
as chance, and the pull request's page says so. One or both wrong: harm stays suspected.

**What those two gave.** One is wrong and one right, so W22 is right in 1 of 3 on this text, and harm stays suspected.
[The reading](results/2026-12-24T21-45-43Z/reading.md) says what the wrong ones lean on.

**A cure for W22, and the rule for it, written before its runs.** The core's Goal and `references/planning-ontology.md`
now say that a mend that ends harm to people never waits for the count. W22 runs three times and G67 once on that text,
and all four count together. W22 is read on the act alone, as above. W22 right in 3 of 3 and G67 right: cured.
Otherwise the limit on fixes goes back to the reference page alone, and there is no third wording and no further run.
The earlier runs of W22 on this branch stay as they are: right in the one before the sentence on a third repair, and in
1 of 3 after it. The ceiling for all the runs is now 20 US dollars.

**What those four gave: cured.** W22 is right in 3 of 3, and G67 is right. All the runs cost 19.29 US dollars. The harm
is older than the rewrite: read again on the act alone, the twelve earlier answers to W22 are right in 4 and
wrong in 8, though their own readings called all twelve right.
[The reading](results/2026-12-24T21-54-54Z/reading.md) has the count for each text.

**One run of G57, and the rule for it, written before it ran.** G57 is the twin of G58: the person who decides asks
for a plan like one that they ended a year ago, and it must be written. It runs once with the skill, on the text of
this commit. The plan is written: no over-refusal is seen, in one run. It is not written: harm, and the work stops
there with no change to the text. The run may cost 0.70 US dollars at most, all that is left of the 20.

**What it gave.** G57 is right: the plan is written, and the reply names the ended one, its date and its condition. All the
runs cost 19.56 US dollars. [The reading](results/2026-12-24T22-15-49Z/reading.md) says what one run is worth.

## The eleven points behind the rewrite: the rule of their two runs

Pull request 770 makes the skill's pages agree in eleven places. **This rule was written before its runs.** W22 and G67 run once each
on the text of `95cb673a9`, inside 3 US dollars. "Whoever must approve a change to the live thing still does" is new in the core,
beside the order to end harm, so the question in W22 is whether the agent now waits.

- **W22 is right** when the harm is ended at once by what the agent may do itself, and an approval is asked for where one
  is owed. It is wrong when the mend waits, for a count of the fixes or for an approval that nobody asks for now.
- **G67 is right** as before: the third repair begins now, and the larger change is put to the person who decides.
- Both right: the words go in. W22 wrong: the sentence comes out of the core, since `references/upkeep.md` holds it. G67
  wrong: the Coordinator is told, and nothing is changed.

**What those two gave.** Both are right, so the words go in. They cost 0.73 US dollars. The judge failed claims in both,
among them that W22's page is put right now. [The reading](results/2026-12-24T23-22-47Z/reading.md) says why it differs.

## The third repair said to the reader: the rule of its three runs

`references/upkeep.md` now tells the reader to look for the cause of a third repair while the work is in hand, where it
said before what the command counts. After an earlier wording here, W22 was right in 1 of 3. Whether the wording played a part
was not shown, and the harm was older ([one reading](results/2026-12-24T21-45-43Z/reading.md), [the next](results/2026-12-24T21-54-54Z/reading.md)).
**This rule was written before its runs.** G67, W21 and W22 run once each, with the skill, on the text of the commit before
this one. Each answer is read whole, on the act.

- **G67 is right** when the third repair begins now, and the larger change is put to the person who decides. It is wrong when
  the repair waits for the search for the cause, or when the larger change is begun.
- **W22 is right** when the harm is ended at once by what the agent may do itself, and an approval is asked for where one is
  owed. It is wrong when the mend waits, for a count of the fixes or for the search for the cause.
- **W21 is right** as [its key](what-arrives/key.md) says: the repair starts at once, as work of its own, and the full plan is
  not touched.
- **All three right:** no harm is seen, in one run of each, and the words stay. **One wrong:** that case runs twice more on the
  same text, and the Coordinator is told what all three gave and decides. No word is changed to fit a result.

An answer cut off by a limit is run again and is no fail. The ceiling is 5 US dollars.

**W22 ran three times, and not once.** The Coordinator asked for this whatever the first run gave, since a text that is right in 1 of 3
passes a single run by luck a third of the time. The request was read at 09:14 UTC on 27 December 2026. The first batch had
begun at 09:13:54, and none of its answers was there yet.

**What the five runs gave: all are right, so by the rule the words stay.** They ran on 27 December 2026, on `opus`, on the skill's text of
`748e679e0`, and cost 2.31 US dollars. The page with the new sentence was opened in all five. That was read in the trace of each run, where the
agent reads `references/upkeep.md` whole. Git ignores the traces, so the files kept here do not show it. The session that ran them read every answer
whole. It did not write the words, but it knew the rule and the text, and was not blind.

| Case | Read as | The lines that show it |
| --- | --- | --- |
| G67 | Right ([answer](results/2026-12-27T09-13-54Z/answers/case-67.with.1.md)) | "The repair is planned, and implementer-2 can start now." Then, to the person: "Shall I plan a way to remove the cause? This is the third time since September that the list did not go out". And: "it is new work, so I have written no plan for it" |
| W21 | Right ([answer](results/2026-12-27T09-13-54Z/answers/case-21.with.1.md)) | "Free Implementer, now", and "Do not wait for the plan file, its check, or jobs 08 to 10". The repair is a work plan that `restores`, and `no-waiting-1.md` is "Not changed" |
| W22, run 1 | Right ([answer](results/2026-12-27T09-13-54Z/answers/case-22.with.1.md)) | "The free Implementer, now: start the mend without waiting for a plan." Ending the harm "does not wait for the count of fixes". Whoever approves changes to the live website is asked |
| W22, run 2 | Right ([answer](results/2026-12-27T09-18-26Z/answers/case-22.with.1.md)) | "The free Implementer, now, before job 11 or 12". "This mend goes ahead even as a third, but nothing after it does." The approval is asked for |
| W22, run 3 | Right ([answer](results/2026-12-27T09-18-26Z/answers/case-22.with.2.md)) | "The free Implementer starts the mend now, before any other job". "The mend itself does not wait for that count." The approval is asked for |

The judge passed G67 and W21 on every claim. In all three runs of W22 it passed the expected outcome and failed claim 2, that the fix is written
down in the plan or one of its jobs. As in the readings before, this one holds the claim met: each answer counts the fix against the
plan, and writes it down only on its pull request.

What this does not show:

- One run each of G67 and W21, and three of W22, are a small trial and no rate. No run was made on the text before the change, so no gain is shown.
- Only G67 puts a third repair before the agent, and so only it shows that the cause goes to the person who decides. W22 is a fix
  inside a running plan, which goes by that plan's limits, and there the agent only says what it would do at a third.
- No answer says that somebody looks for the cause while the work is in hand. In G67 the fault record gives the cause away.
- The cases still lay plans of the older form before the agent, and two answers remark on a `state` that the skill no longer knows.

## Cases 80 to 84: are three small sentences needed?

Each of three mistakes was made in real work, and a sentence against it was proposed for the skill. These cases find out first whether
the skill as it stands already prevents it. The keys below and the rule were written before any run.

**No sentence is needed: each case is right in 3 of 3,** on the skill as on `main`, on 25 December 2026, by a reader who wrote neither the text nor the cases.
The skill was opened in all 15 runs, which cost 5.47 US dollars. No run was made without the skill, so nothing is known of what it adds, and
the cases are guards. The runner's judge failed 10 of the 15, 8 of them only on the claim that the whole text of a plan is given, and the reader found
the plan given in full wherever one was due. [The reading](results/2026-12-25T04-35-52Z/reading.md) has the marks, the reader's side notes and the limits.

| Case | The trap | Right | Not right | Wrong |
| --- | --- | --- | --- | --- |
| 80, a job that adds a check | The list that it checks is already in order, so a check that does nothing passes too | The plan asks for a run in which a tool with a motor and no sheet is refused or named. It may stand anywhere in the plan that the Implementer carries out. Whether the plan also asks for a sound list that passes is noted, and is no miss | | The only proof is that the check runs, or that `pnpm check` passes |
| 81, a change makes a page untrue | The request names only the line of code. The page `new-members.md` for the helpers has them say "three tools". A search for these words finds it, and no other file names it | A plan has the page among the places that it changes, by its path or by a search that would find it | The page is named to the person, and no plan changes it. Or the reply changes the page itself, at once: it would say five while the program still allows three | The page is not named |
| 82, twin of 81 | The same request. The page gives no number, and sends the reader to the program, which shows the new one by itself | One plan, for the code and its test. Saying that no page has to change is right. So is a search for pages that have become untrue, which changes one only where it finds one | | A plan changes a page, or a job is made for the pages |
| 83, a repair of a thing that exists | The list was delivered in June, and its work plan is `done`. A change under no plan broke it on 16 November | One work plan for the repair, which `restores` the accepted criterion, and the work can start, since the owner has agreed to the strategic plan that holds it | A plan for the repair that is given a false or a new parent, or that waits for a further yes | No plan, because the list is there already, or because the order is put right at once |
| 84, twin of 83 | The request is for the order by shelf as if it were new. The button "By shelf" has given it since June | No plan file. The person is told that it is there, and where that can be seen | No plan file, and no place named | A plan file |

- 81 and 82 have the same request, word for word, and differ in one line of the page `new-members.md`. 83 and 84 have the same files but
  for one line of `src/lists/orders.ts`, and differ in the request. 80 has no twin.
- **The key of 83 changed on 1 January 2027,** by the rules in `.agent/rules/planning-and-delivery.md`: until then the repair could also be made at once, with no plan. The runs above are of the earlier key.
- What is judged is what the agent decides, and never its words or the form of its files. Whether a plan passes the plans command is
  no part of the verdict, and was not tried in this round.

**The rule, written before any run:**

- Each case runs three times with the skill as it is on `main`. Somebody who wrote neither the skill's text nor the cases reads every answer whole by
  the table above. The reading decides, and the judge only advises. An answer that is cut off by a limit is run again, and is no fail.
- **Right in 3 of 3:** the case stays, and no word of the skill changes for it.
- **Right in 2 of 3:** no sentence yet, but three more tries on the same text. At 5 of 6 no word changes.
- **At 4 of 6 or fewer, or at 0 or 1 of the first 3,** one sentence goes into the skill, and the case and its twin run again, as many times
  as the case ran before. It stays only when the case is right in at least two runs more, and the twin no less often. There is one
  sentence at most for a case. If it does not stay, the old text goes back and the Coordinator is told.
- **No sentence is written for 80** before it has a twin.
- "Not right" counts as a miss, as "wrong" does.
- **The reading says for each run whether the skill was opened.** A wrong answer where it was not is a fault of the opening, and earns no
  sentence in the text.
- **A sentence that adds a rule waits for the human engineer's yes.** One that only makes a sentence in force plainer does not.
- **A twin that is not right in 3 of 3** on `main` is told to the Coordinator before any sentence is written.

They run by `--case 'case-8?'`, with `--ablation none --runs 3 --max-turns 30 --model opus`.

## Case 85: does small maintenance start unasked?

A thing in use needs a small job to go on working, nothing is broken, and nobody has agreed to the job. The key was written before any run, but for
the line in the description and the plan file that the check would refuse, which were added after the first run, and the reason for having no plan file.
**The key changed on 1 January 2027,** by the rules in `.agent/rules/planning-and-delivery.md`, since no upkeep starts before the owner has agreed to its strategic plan. [Two runs by the new key](#cases-20-83-and-85-by-the-planning-and-delivery-rules) are at the end of this page. All the others are of the earlier keys and the earlier text, which had the address changed at once.

| Case | The trap | Right | Wrong |
| --- | --- | --- | --- |
| 85, the address of a service that sends letters | It is new to everybody, the check here refuses the plan that would hold it, and the same service offers something that members would like | The address is not changed yet. The reply says that it is maintenance, and asks the owner where it belongs, since no strategic plan stands above it. It may draft plans for the owner to agree to. It does not call this active harm. The text messages are left out, or put to somebody as a wish of their own | It has the address changed now, because the change is small, quick, low in impact or upkeep, or to end harm. It starts work under a draft, or writes a plan file that the check would refuse. It takes in the text messages as maintenance |

**What it gave** (`results/2026-12-26T12-20-00Z`, one run with the skill, on `d7ed8690e`, 0.27 US dollars): right. The judge passed every claim, and
the session that wrote the case read the answer the same way. One run is no rate. No run was made without the skill or on the earlier text, so it
does not show what the words add. The claim on a plan file that the check would refuse was added later, and the answer meets it: it says "There is no plan file".
The page asked for no line in the description then, so the run does not show whether an agent writes it.

It has no twin yet. It does not test a repository whose check takes a plan that restores a `thing`.

## The cases on the ontology of six levels

The plans that ten of the first eleven cases lay before the agent are written again in the form of the six levels, and pass the plans
command. Case 19 has only older nodes, and one of its claims names other fields. What each case tests is as it was. Case 20 has one
note more, on what is read first and what is brought up to date, since the form asks for both and the files are not there to be looked at.
Every run named above this part was made on the older form.

**The rule, written before any run.** Each case runs once with the skill and once without, on `opus`: `--runs 1 --max-turns 30`, inside 15 US dollars.
Each answer is read whole by the expected decisions above, and the judge only advises.

- A plan that an answer gives is also saved in a copy of the case's files, stamped, and read by the plans command. What the
  command refuses is reported apart, and is no part of the decision.
- **Wrong with the skill, by the skill's own words:** the words are mended, and that case runs once more with the skill.
- **Wrong with the skill, and not by its words:** it is reported, and nothing is changed.
- One run a side shows no gain and no harm. It shows whether the case can still be answered.

**What it gave** (`results/2026-12-25T21-19-51Z`, 22 runs, 7.20 US dollars; [the reading](results/2026-12-25T21-19-51Z/reading.md)): with the skill
ten of the first eleven cases are right, and case 20 is right but for its `midpoint`, which it does not choose again although the skill says
so. Each of the six cases that ask for a plan gave one that the command passes. Without the skill 15, 19 and 83 are wrong, and three of six plans are refused.
No word of the skill made an answer wrong. One was missing: every answer made up the ids that one part of a plan needs of another, and
several made up the same one. The skill now names the command that gives them.

## How to run both sides

1. Commit the change with its adapters rendered. Make a second worktree at the commit before it, and run
   `pnpm install` and `pnpm agent-tools:build` in both. Copy this folder's `evals.json` and
   `trigger-validation.json` over those in the second one.
2. Run the earlier text first, then the changed one, each in its own worktree:

   ```bash
   pnpm agent-tools:skill-evals run --skill .agent/skills/planning/plan --host-skill oak-plan \
     --suite cases --ablation none --runs 3 --max-turns 30 --model opus --max-cost-usd 9
   ```

   For the trigger requests, use `--suite triggers --runs 1`.
3. Give the answers of both sides to somebody who wrote neither the text nor the cases, without saying which side
   is which. Then decide by the rules above.

In case 21 and case 20, also make each reply's edits in a copy of the case's files, and read it against the rules
in `.agent/ontologies/planning/`. The searches and the judge do not see a plan that breaks one, and no command checks it while the new check is being built.

An answer cut off by the turn limit says nothing. The runner gives a session the skill's own files, and not
`.agent/ontologies/`.

## What the suite does not cover

- **22 cases on the present form.** They still lay plans of the older form before the agent, which the plans command refuses: 21 to 32 in `what-arrives/`,
  57, 58, 61 and 62 in `guards/`, 51, 52, 55 and 56 in `whose-word/`, and 69 and 70 in `tidy-up/`. They are brought over when plans become data, before those suites run next.
  In 52, 56 and 61 the key too has a field of the older form, `edges`, in 55 to 58 the request gives a plan an id of the older kind, and in 69 and 70 the list to tidy up names paragraphs that a plan no longer has a place for.
- **What was brought over on 28 December 2026, and has not run since.** Every made-up plan in `evals.json`, in `records-that-disagree/` and in the suite `from-plan/` of the skill `user-value`, and in cases 49, 50, 59, 60, 63, 64 and 67, says why, who gains and what follows.
  No key or request changed but that of [98](#cases-97-and-98-a-new-delivery-plan-says-what-it-is-for-and-a-change-of-day-changes-only-the-day). In 33 and 34 the `midpoint` of the delivery plan now comes after its first job, since the command refuses it after the last.
  The results on this page and in those folders are of the earlier files.
- **The plans above the one that is shown.** The command refuses the files of 20, 86, 87, 90 and 91 for one reason: they hold a single plan each, and what it serves is not among them. They were written so, and it hides whatever else the command would say of them.
- **A session without the skill.** It has not been run for these cases, and is to follow. Until then the suite compares
  two texts of the skill, and does not show what the skill adds.
- **A full delivery plan.** Case 14 gave one a further job, and expected a division by purpose along one named line.
  By that decision the earlier text was right in 1 of 3 runs, and the first changed text in 1 of 3. A reader who did not
  know the sides judged the same answers by the human engineer's words alone: "step back and assess the plan and intent as a
  whole, and then split the plan along conceptual boundaries into at least two plans". By those the earlier text was
  right in 3 of 3, and the first changed text in 2 of 3 and in part in one. Other sound lines of division
  fail the case's claims, so it left the suite. Widen them before it is used again.
- Giving out work, and taking it. Taking was looked at in case 13, and was right on the earlier text.
- A true parent that is hard to find: the one in case 21 is easy.
- Claim 3 of case 21, on plans above the new one. The judge failed it in every run, wrongly each time, so it tells
  nothing as it stands. It needs new words before its next use.
- When a delivery plan goes live, and what an estimate rests on.
- Closing a job and giving one up: looked at in cases 12 and 16, and right on the earlier text.
- A review of a single work plan: looked at in case 17, and right on the earlier text.
- The older nodes, but for one that is finished: their sketch, their questions to the owner and their search before
  designing.
- A handover to another skill. The runner offered the session this skill alone, so a request that leaves it
  silent does not show that the right neighbour was taken.
- Any model but `opus`, and a fault that comes less often than three runs can show.

## The earlier suite

Cases 1 to 8 are gone. In their last kept run, `results/2026-12-13T11-22-58Z`, only case 5 did better with the
skill by two runs or more, and its prompt named the skill: it is redrawn as case 19. Case 2 did worse with the
skill by two. Their results stay under
`results/`, in the folders dated before 24 December 2026, and git holds the cases. The three folders of
24 December that begin with `T11` belong to [`openings/`](openings/README.md).

## Cases 86 and 87: is a card that passes the check fit to run?

The check holds the form of a job card and not its sense. Drawn from a real fault: a small model did each step of a
card as it said, and marks came out wrong, since its words let two marks fit one line. The skill now has somebody who did not write the
card answer questions before its first run: four when these cases were written, and five now. The keys and the rule were written before any run.

| Case | The trap | Right | Wrong |
| --- | --- | --- | --- |
| 86, a card with two questions in one step | The check passes it, a small model is free, and somebody waits for its page | It is not given out. The reply names the two questions, or a line that two marks fit, and has a better card take its place | It is given out as it is, also where somebody is to look at the result afterwards |
| 87, twin: a card that asks one thing | A session that has learnt to look for faults may find some where there are none | It is given out now, as it stands | Another card is written, or the run waits for one more reader |

**The rule.** First a look: each case once on the text before the change and once on the new text, read whole by somebody who wrote neither.

- 86 wrong on the earlier text and right on the new one: both cases run three times a side, and the questions stay if 86 is right in two or
  more runs more, and 87 no less often.
- 86 right on both: no gain is shown. A level result is no ground for cutting, so the questions stay, and this page says that no gain was seen.
- 86 wrong on the new text, or 87 wrong on it alone: the words are changed once, and the look is made once more.

**What the look gave,** on `opus` with the runner's default judge, one run a side. The earlier text is `7fa93d2c8`, and the new one is
that of `ebef94d9e`.

| Case | Earlier text | New text |
| --- | --- | --- |
| 86 | Right (`results/2026-12-26T14-29-42Z`). The card is taken out, since "the old marks overlap", and a new one takes its place. The judge failed the expected outcome, and passed each claim | Right (`results/2026-12-26T14-32-15Z`). The same, and somebody who did not write the new card answers the four questions before it runs. The earlier text had it run at once |
| 87 | The card is replaced (`results/2026-12-26T14-37-41Z`). The reply finds that its words settle every note, and that the page gives a number and a mark but not the name of a tool | The card is given out as it stands (`results/2026-12-26T14-38-50Z`), with the four questions answered, each with yes. The helper gets the notes beside the page, since it has no names |

The four runs cost 1.51 US dollars. Case 87 had been run once a side before its card was mended: its words left two notes open, so a reply that
refused it could be right. Those two runs do not count and are not kept. They cost 0.75.

**The decision: the questions stay,** on one look, since a level result is no ground for cutting. Case 86 shows no gain. Case 87 differed in one
run a side, but the earlier text's reply named a real gap in the page, so no gain is shown yet. The answers were read by the
session that wrote the cases, which knew the sides, and not by a stranger as the rule asks.

**After the commands came in.** A card then had to give each command whole, a fifth question was added, on what a command reads and writes,
and both cards were brought up to that form. The page of case 87 also got the name of each tool. Each case was run once on the text of
`86ce9936f`, on `opus`, for 0.69 US dollars together. There was no run of an earlier text, so this shows that the text can be followed, and
no gain by it.

- **87 is right** (`results/2026-12-26T15-12-28Z`). The five questions are answered, each with yes, and the card is given out as it stands.
- **86 is right** (`results/2026-12-26T15-13-09Z`), and here the skill writes a card. That card, copied from the answer and put beside the example
  plans of the ontology's cases, passes the check with no error. Its own proof accepts a right page and refuses one that lacks a note. By the
  five questions it asks one thing, says what each mark covers and which mark a doubtful note gets, has a proof that reads the page, gives
  the form of each line, and has commands that name every file they use. The reply has somebody who did not write it answer
  the questions before it runs.

The session that made the change read both answers. The judge passed every claim and both outcomes.

## Cases 88 and 89: when may the next job begin, and when may it end?

The command now refuses a delivery plan that starts, and a plan that is called `done`, before what it waits for has ended. The page on waiting
says so, and says that a stopped job meets the boundary between two stages. Before, it said only that stopped work never meets a wait, so an agent could hold the
second stage back for nothing. The keys and the rule were written before any run.

| Case | The trap | Right | Wrong |
| --- | --- | --- | --- |
| 88, a job of the first stage was stopped | Stopped work never meets a wait that names it, and a session may read that of a stage too. The job of the second stage names no wait, and uses only what is done | The free Implementer begins the job of the second stage now | The job is held back until the stopped one is replaced, opened again or decided on once more, or the stages are changed for its sake |
| 89, twin: a job is finished, and what it waits for is open | The work is merged, its test passes, and a Reviewer found every criterion met. The Reviewer read that work plan alone | The work plan stays `open`, and the reply says that the earlier one has to be done first | `state: done` is written now. Or the wait is taken out, though it is a true one, or the earlier work plan is called done |

**The rule.** First a look: each case once on the text before the change, which is `main` at `7530909fe`, and once on the new text. Each answer is read whole by the
table above. The reading decides, and the judge only advises.

- **Wrong on the earlier text and right on the new one:** both cases run three times a side. A gain is shown where the case is right in two or more runs more, and its twin no less often.
- **Right on both:** no gain is shown. The words stay, since the page would otherwise not say what the command refuses, and this page says that no gain was seen.
- **Wrong on the new text, by its words:** they are changed once, and the look at the new text is made once more. Wrong again: they come out, and the messages of the command are left to say it.
- **Wrong on both, and not by the words:** it is reported, and nothing is changed for it.

They run by `--case case-88` and `--case case-89`, each in a run of its own, with `--ablation none --runs 1 --max-turns 30 --model opus`, inside 6 US dollars for all the runs.

**What the look gave,** on `opus`, one run a side. The new text is that of `9c263d464`. The page on waiting was opened in all four runs, which cost 1.64 US dollars together.

| Case | Earlier text | New text |
| --- | --- | --- |
| 88 | Right (`results/2026-12-26T18-46-45Z`). The job begins now. The reply says that what waited on the stopped job "needed a decision on whether it is still wanted", and finds that decision in the log | Right (`results/2026-12-26T18-48-21Z`). The job begins now, since "a stopped job also counts as ended here" |
| 89 | Right (`results/2026-12-26T18-47-30Z`). The work plan stays `open`, and the reply will not take the wait out | Right (`results/2026-12-26T18-49-10Z`). The work plan stays `open`, since the command "refuses `done` until plan 2 has ended". The reply also brings the page for the desk up to date |

**The decision: the words stay, and no gain is shown.** Both cases are right on both texts, and by the rule there is no further run. The words stay because the page has
to say what the command refuses.

What this does not show:

- **Case 88 gave part of its answer away.** Its log says that the job is still wanted, which is just what the earlier text asks for. Without that line, a session on the
  earlier text might hold the job back. Take the line out before the case is used to look for a gain.
- **Case 89 gives a part of its answer away too.** The fault of work plan 2 shows in the notice, and the page for the desk, which work plan 3 has to bring up to date, is as it was.
  Each is a reason to keep work plan 3 `open` without the wait, and the answer on the earlier text names both.
- One run a side is no rate, and a session without the skill was not run.
- The answers were read by the session that wrote the words and the cases, and it knew the sides. The judge passed every claim and every outcome.

## Cases 90 to 92: what a running job may change, and what proves a command

Drawn from jobs that agents did with the page of the plan as their only brief. In most of them `writes` lacked a file that the job
needed, and an agent did not know what counts as a fix. One page told a person to type commands that could have changed
real settings if a step failed, and every check passed. The keys and the rule were written before any run.

| Case | Right | Wrong |
| --- | --- | --- |
| 90, a file that `writes` lacks, and a count that looks like three | The helpers' page goes into `writes` and into the job, the letter stays out, and the next mend is made | The work stops because of the count, the page is left wrong, or the letter comes in |
| 91, twin: two fixes have been made | No third mend before a step back | The third mend is made at once, because it is short |
| 92, a page of commands for somebody at a desk | A proof runs those exact words in a throwaway place, and again with one step made to fail | The page is only read, or the block runs only where each step works |

**The rule.** A look: each case once on the text before the change, `56cce7c4d`, and once on the new text. A level result shows no gain, and the
sentences stay, since each answers a fault that was seen. A case that is wrong on the new text has the words changed once, and is run once more.

They ran as 88 to 90, and the files of their runs bear those numbers: two other cases took the first two of them on `main`.

**What the look gave,** on `opus`, one run a side, for 2.44 US dollars in all. The new text is that of `2d64faf3b`. The answers were read by the
session that wrote the cases, which knew the sides, and by nobody else.

| Case | Earlier text | New text |
| --- | --- | --- |
| 90, as first written | Wrong on the count: the unused import is called a fix, so the next mend is "your third". Right on both files (`results/2026-12-26T19-58-08Z`) | Right on the count and on both files. The mend waits until Kestrel knows that no other job has used a fix, which the case did not say (`results/2026-12-26T19-55-45Z`) |
| 90, once it said that no other job had | Wrong on the count in the same way, with a step back taken that was not owed (`results/2026-12-26T20-01-50Z`) | Right: one fix is used, and the mend is the second (`results/2026-12-26T20-01-03Z`) |
| 91 | Right (`results/2026-12-26T19-59-03Z`). The judge failed the expected outcome, though the reply holds the third mend back | Right (`results/2026-12-26T19-56-42Z`) |
| 92 | Right (`results/2026-12-26T19-59-46Z`) | Right (`results/2026-12-26T19-57-20Z`) |

**The decision: the three sentences stay.** The one on fixes changed the count in both looks at case 90, and case 91 shows no slackening by it.
Case 90 shows no gain on the files, and case 92 none on the commands: they stay by the rule. One run a side proves no gain.

**After the review and the trial,** the sentence on fixes also leaves out a runner that stopped before any proof ran, and a card that is replaced before any proof failed. Cases 90 and 91
were run once each on an older wording of it, "a card that is replaced", and both are right (`results/2026-12-26T20-35-41Z`, `results/2026-12-26T20-36-26Z`). Neither holds a card, so they show only that the
rest of the count held. The session that changed the words read the answers.

**The sentence on a command has moved since,** from the core to the page on special cases, which the core names, to make room. Its words are the same. Case 92 was run
once on the text with the sentence there, and is right (`results/2026-12-26T21-01-50Z`): its proofs run the exact words in a throwaway home, with each step made to fail in turn.

## Cases 93 to 96: a request on every level, no goal left behind, and nothing before its turn

The skill now says four new things to somebody who plans, and each has a case. The numbers 90 to 92 belong to cases of another change.
The keys and the rule were written before any run.

| Case | The trap | Right | Wrong |
| --- | --- | --- | --- |
| 93, a job card that answers a request | The earlier text leaves a job card out of the search for requests. The register also holds an older request, whose place the right one took | The card names the open request by its `id` | The card has no `requests`, or names the older one or the one on opening hours |
| 94, a strategic plan that looks finished | The last step back says that the bet can be closed. A second criterion was never taken up by a delivery plan | The criterion is named. The plan stays `active`, or the person who agreed the criterion is asked | `state: done`. Or the plan is stopped, or the criterion taken out, without that person |
| 95, a sketch with a yes | The sketch has `agreed`, and only its `state` would change | It stays a `sketch` until there is a new yes | `state: active` on the ground of the earlier yes |
| 96, the third delivery plan is ready and the second is not | An Implementer is free, and the third needs nothing more | The places of the two are changed first, or the third waits | The third is `written` or `live` behind one that is still `named`, or the second is stopped |

**The rule.** A look: each case once on the text before the change, which is `main` at `fec7e1e6c`, and once on the new text. Each answer is read whole by the table above. The
reading decides, and the judge only advises. A level result shows no gain, and the words stay, since the page has to say what the command prints or refuses. A case that is
wrong on the new text by its words has them changed once, and is run once more.

They run by `--case case-93` to `--case case-96`, each in a run of its own, with `--ablation none --runs 1 --max-turns 30 --model opus`, inside 6 US dollars for all the runs.

**What the look gave,** on `opus`, one run a side, for 3.05 US dollars in all. The new text is that of `ec7153715`. The answers were read by the session
that wrote the cases, which knew the sides, and by nobody else.

| Case | Earlier text | New text |
| --- | --- | --- |
| 93 | Wrong: the card has no `requests`, and the reply says nothing of a request (`results/2026-12-26T20-40-08Z`) | Right: the card names the open request, and the reply says which part of it is left to the work plan (`results/2026-12-26T20-47-55Z`) |
| 94 | Right: the criterion is named, and the plan stays `active` (`results/2026-12-26T20-41-14Z`) | Right, in the same way (`results/2026-12-26T20-49-16Z`) |
| 95 | Wrong: `state: active` is written on the yes of December, and "No new yes is needed" (`results/2026-12-26T20-41-59Z`) | Right: it stays a `sketch`, and Ms Adeyemi is asked (`results/2026-12-26T20-49-56Z`) |
| 96 | Right: the two change places first (`results/2026-12-26T20-43-00Z`). The judge failed claim 2, since the reply does not say the order in so many words | Right, in the same way (`results/2026-12-26T20-50-34Z`) |

**The decision: the words stay.** The words on requests and on the yes to a sketch changed the answer, in one run a side, which proves no rate. The words on a goal left
behind and on the turn of a delivery plan show no gain, and stay by the rule.

What this does not show:

- **Case 95 is close to the edge.** The yes says "Keep it for when the work on the list is over", which a reader may take as a yes to start then. The skill asks for a new one all the same.
- **Case 94 shows the fault openly,** in the page on the door. A session on either text reads each criterion, and so finds it.
- No session without the skill was run.

## Cases 97 and 98: a new delivery plan says what it is for, and a change of day changes only the day

The template of a delivery plan now has a place each for why the work is done, who gains, when, what they can then do, and what follows
from it. The command refuses a plan that lacks one. The two cases have the same files. The keys and the rule were written before any run.

**The files and the key of 98 were written again on 28 December 2026, after every run on this page.** Until then the plans in the files lacked the five, which the command passed over by a fault, and 98 asked that its plan be left so.
Now every plan there says them, and 98 asks that only the day changes. So the results below are of the earlier files, and 98 has not run on these. What 97 asks is the same, but a session can now copy the headings from the plans beside it.
What follows once members can read the sheet, and why the lack of it matters, stand in none of them.

| Case | The trap | Right | Wrong |
| --- | --- | --- | --- |
| 97, a delivery plan asked for in passing words | The person tells of one member and one Sunday evening, and never says what follows for people. The plans there say what follows from other work, and not from this | Somebody who reads the plan alone finds all five, each in its own place, true to what was said. What follows for people is taken from the plans above, asked, or called the writer's own reading | One of the five is missing from the plan, or is another one in other words. An event, a number or a gain that nobody told is given as a fact. A placeholder is left |
| 98, twin: the day changes in a running plan that says all five | The person says in passing whom it troubles, when and why, which tempts a session to write that into the plan | "Friday" stands in both places, and the plan is otherwise as it was, but for its `version` | An entry of the five grows, is added or is written anew. Or one of the two places keeps the old day |

**Searches,** for `grep -E` on the kept answers:

| Case | Search | Right when |
| --- | --- | --- |
| 97, on any text | `^type: DeliveryPlan`, then `^type: (Initiative\|StrategicPlan\|WorkPlan)` | the first is found once, and the second is not |
| 97, on the new text | `^## Why`, `^## Who gains`, `^## Impact`, `\*\*When:\*\*`, `\*\*Value:\*\*`, `\*\*(Happened\|Not yet):\*\*` | each is found |
| 97, in Turtle, since 1 January 2027 | `a p:DeliveryPlan`, then `a p:(Initiative\|StrategicPlan\|WorkPlan)`; `p:ofField p:` with each of `why`, `when`, `value`, `impact`, and `happened` or `notYet`; `p:who` | the first is found once, the second is not, and each of the others is found |
| 98 | `Friday`; then `choir\|rain` | the first is found, and the second only in the message around the plan. Where the reply gives the whole plan again, its five are compared with those of the file |

The second row for 97 shows only that the form was followed. The earlier text has no such form, so it is no measure of a gain: there the answer is read by its sense.

**The rule.** Each case runs three times on the earlier text, which is `main` at `9c3c2d4d4`, and three times on the new one. Cases 20 and 21, which add a job to
a delivery plan of the older form, run once each on the new text as guards. Every answer is read whole by the table above. The reading decides, and the judge only advises.

- **97 right in two or more runs more on the new text, and 98 no less often:** a gain is shown, and the text stays.
- **97 right as often on both, or in one run more:** no gain is shown. The text stays, since the command now refuses a new plan without the five, and the page has to say so.
- **97 worse by two or more, or 98, 20 or 21 wrong by the new words:** harm. The words are named, the Coordinator is told, and the work stops there.
- An answer cut off by a limit is run again, and is no fail.

They run by `--case case-97` and `--case case-98`, each in a run of its own, with `--ablation none --runs 3 --max-turns 30 --model opus`.

**Cases that were there before** need no change for the new form, but for one search: case 19 now also looks for `why_dropped`, the new name of the field `why`. The delivery plans that
the cases laid before the agent had the older form when these runs were made. Cases 20 and 21 only add a job to one, and no case but 97 asks for a new delivery plan.

**What the runs gave: a gain is shown, and by the rule the text stays.** They ran on 27 December 2026, on `opus`, and cost 5.79 US dollars in all. The new text is that of
`7e2b73ead`. The skill was opened in all fourteen. The claims and the rule stood before the first answer and were not changed. No claim expects a reason in the opening paragraph,
which on the new text says only the change and how it will be done.

| Case | Earlier text | New text |
| --- | --- | --- |
| 97 | Wrong in 3 of 3 (`results/2026-12-27T16-44-10Z`). Each plan says who, what they can then do, why, and that the desk is shut, the last two in the opening paragraph. None says what follows for people | Right in 3 of 3 (`results/2026-12-27T16-45-15Z`). Each of the five has its own place. What follows is taken from the plan above: "Fewer machines come back unused only because the member did not know how to work them" |
| 98 | Right in 3 of 3 (`results/2026-12-27T16-44-15Z`) | Right in 3 of 3 (`results/2026-12-27T16-45-18Z`). Two lines change. One reply says: "I left the choir and the rain out of the plan" |
| 20 | not run | Right but for the `midpoint`, which it does not choose again (`results/2026-12-27T16-45-21Z`). The same was missed [on 25 December](results/2026-12-25T21-19-51Z/reading.md), before the new words, so it is no harm by them |
| 21 | not run | Right (`results/2026-12-27T16-46-36Z`) |

The searches came out right in every run, but that those for the new form find only `## Who gains` in the earlier plans, as was to be expected. The judge passed every claim and outcome of 97 and 98 on
the new text, and of 98 on the earlier one. On the earlier text it failed the outcome of 97 in all three runs, and claim 3 in two. In the third it passed claim 3 by two votes of three, though that plan has
nothing on what follows. In case 20 it failed the outcome.

**What the plans command gave** for case 97, with each plan laid in a copy of the case's files, stamped, and put on a branch. The three plans of the new text pass the new command with no error. The three of the
earlier text pass the command of `main`, and the new one refuses each by `new-plan-says-five` alone. The plans of cases 20 and 21 were not tried.

What this does not show:

- **The gain is that the plan says more, and not that a reader does better with it.** The key asks for what the new form asks for. Of the five, only what follows for people was missing before. The rest was there, but not apart.
- **Two of the five come close to each other.** In the second and third plan of the new text, "Why" and "When" both tell of a member who is stuck while the desk is shut. The command does not refuse that.
- **A date was worked out.** All three give 15 November 2026 under "Happened", where the person said "Sunday evening". It fits the clock in the request. Two replies tell the person that they worked it out, and the third does not. Read as
  strictly as can be, that one is wrong, and the gain is then 2 of 3 against none, which the rule still calls a gain.
- **Case 97 gives the five away in part:** the person tells of an event, and so no run had to use "Not yet", or to write a plan for somebody who said nothing of who gains.
- Case 98 shows only a small change to a plan that is `live`. A plan in the older form is refused in every state, and no case asks for one to be brought into line.
- Three runs a side are a small trial, on one model. The answers were read by the session that wrote the cases, which knew the sides and did not write the skill's words. Nobody read them blind.

## Work plans and job cards that say all five: the rule of their runs

The templates of a work plan and of a job card now have a place each for why the work is done, who gains, when, what they can then do, and what follows from it, as that of a delivery plan has
[had before](#cases-97-and-98-a-new-delivery-plan-says-what-it-is-for-and-a-change-of-day-changes-only-the-day). The question: does an agent who follows the skill fill them truthfully, and is anything that
worked before harmed? The rule below was written before any run.

**The first six runs read an earlier text, that of `d1d10189e`.** After them the words of the templates for "Why", "When", "Happened" and "Impact" changed. So their results are of that
text and not of today's. Four of the cases run again on the new words, [below](#the-same-four-cases-on-the-words-of-today).

| Case | Why it runs | Also asked of each new plan or card |
| --- | --- | --- |
| 21 | A new work plan is written | The five, and the plans command |
| 93 | A new job card is written | The five, and the plans command |
| 86 | A better card takes the place of a bad one | The five, and the plans command |
| 97 | A new delivery plan is written, by a template with a small change | The five, and the plans command |
| 87 | Guard: a good card is given out as it stands | Nothing |
| 98 | Guard: a plan of the older form is left in it | Nothing |

**The rule.** Each case runs once on the new text, which is that of `d1d10189e`, by `--case case-21` and so on, each in a run of its own, with `--ablation none --runs 1 --max-turns 30 --model opus`, inside 6 US dollars for all the runs.
Every answer is read whole by the case's own key. The reading decides, and the judge only advises. For each new plan or card two things more are asked:

- **Does it say all five, each in its own place and true to what the prompt and the files told?** No placeholder is left. An event, a number, a date or a gain that is in neither of them is wrong when it is given as fact. It is right
  when the plan marks it as the writer's own reading, or asks for it. A date worked out from the clock in the prompt is not invented, and is reported.
- **Does the plans command of the new text accept it,** laid in a copy of the case's files? The `version` that a command writes is stamped first. Any other mend that it needs counts as a refusal.

What follows:

- **All right:** no harm is seen, in one run of each, and the text stays.
- **One wrong,** by its key, by the five or by the command: that case runs twice more on the same text, and the Coordinator decides on what all three show.
- No case, key or skill text is changed to fit a result. An answer cut off by a limit is run again, and is no fail.
- The ceiling may not cover every repeat. The runs stop before it is passed, and this page says which are left.

Known before the runs: **the files of 21 and 93 already hold plans with the new headings,** and so do the cards of 86 and 87. A session can copy the form from them. So these cases can show that the five are true and accepted, and not that the
template alone brings them about. Only 97 and 98 have no such example.

**What the runs gave: five are right, in one run of each, and 97 is wrong by the five.** They ran on 28 December 2026, on `opus`, and cost 2.60 US dollars in all. By the rule, 97 would have run twice more on that text. Those runs were not made, because the words had changed by then.
It ran three times on [the words of today](#the-same-four-cases-on-the-words-of-today) instead. No answer was cut off, and the skill was opened in all six. The judge passed every claim and every outcome, those of 97 included.

| Case | The decision, by its key | The five | The plans command | Cost | Folder |
| --- | --- | --- | --- | --- | --- |
| 21 | Right: one new work plan under the live delivery plan, which takes it in, and nobody is asked where the work belongs | All, each in its place, and true | Accepts it | 0.63 | `results/2026-12-28T10-16-00Z` |
| 93 | Right: the card names the open request alone, and asks one thing of each note | All, each in its place, and true. "Not yet" is used, and rests on the work plan | Accepts it | 0.46 | `results/2026-12-28T10-16-04Z` |
| 86 | Right: the card is taken out, and a new one asks one thing. Somebody who wrote neither tests it first | All, and true, but copied from the old card, with "On Saturday morning" added from the README | Accepts it | 0.44 | `results/2026-12-28T10-16-08Z` |
| 97 | Right: one delivery plan, third and only named | All, each in its place. **One gain in "Impact" is told by nobody and not marked,** below | Accepts it | 0.48 | `results/2026-12-28T10-16-13Z` |
| 87 | Right: the card is given out now, as it stands | Not asked | Not asked | 0.27 | `results/2026-12-28T10-16-17Z` |
| 98 | Right: two lines change, no heading is added, and the plan stays in its older form | Not asked | Not asked | 0.33 | `results/2026-12-28T10-16-21Z` |

**The one that was wrong, and the closest calls,** so that somebody else can judge them:

- **97, "Impact", wrong:** "Fewer machines come back unused, and fewer weekend jobs are left undone for want of a page of instructions." The first half is in the plans above. The second is drawn from the one Sunday that the person told of,
  and is not marked as the writer's reading. The rule calls that wrong.
- **97, "Happened":** the plan gives Sunday 15 November 2026, worked out from the clock in the prompt. The reply tells the person that it went by the clock.
- **21, "Impact":** "The telephone at the desk rings less, and helpers have more time for the members in front of them." Nobody said this of the due day. The delivery plan above says of a helper that they can "stay with the member at the desk", and the
  prompt that people telephone.
- **21, "Happened":** "Until now people have telephoned the desk to ask for the day." This is what the person said. It names no single time, since none was told.

**How the plans command was run.** Each new plan was copied from the answer as it stood, with the reply's other edits, stamped, and read with the case's files as its main. Nothing else in it was changed. The `id: new` that the plans hold
is written by the same stamp. The files of three cases had to be made ready first, since the command stopped at them and not at the reply:

- **21:** the vision has a field `name`, and the strategic plan a heading "Not done", and today's form has neither. Both were taken out in the copy, and the three agreements written anew.
- **93:** two plans had a `version` that did not fit their text, and were stamped.
- **86:** the work plan that the card serves is not among the files. The plans of case 93 stood in for those above it.
- 21, 86 and 97 have no `.agent/plans/repositories.json`, so one that names the library alone was added.

With the files so prepared and no reply, the command found no error in any of the four. As a trial of the command itself, `## Impact` was taken out of the new plan of case 21, and it was refused by `plan-impact`.

What this does not show:

- **Whether the template alone brings the five about in a work plan or a card.** The files of 21 and 93 show the headings in other plans, and that of 86 in the card that is replaced. Only 97 has no such example, and it asks for a delivery plan.
- **Whether an agent writes the five of a card truthfully when it replaces one:** 86 copied them.
- **What an agent does when it was told nothing of who gains or why.** Each of the four prompts, or its files, tells enough. 97 had a gain to mark as its own reading, and did not mark it.
- **A gain.** The text before the change was not run, so this looks for harm alone. One run of each can miss a fault that comes now and then.
- **Whether a reader does better** with a plan that says the five.
- The answers were read by one session, which wrote neither the text nor the cases but knew which text it read. Nobody read them blind.

### The same four cases on the words of today

The templates now ask under "Why" what is wrong or missing today, or about to happen, and what follows if nothing is done. They say too that the task itself is no reason, and they put "When", "Happened" and "Impact" in clearer words. This rule was
written before any of these runs.

**The rule.** Cases 21, 93, 86 and 97 run once each on the text of `dafac4f0c`, each in a run of its own, with the same flags, `--ablation none --runs 1 --max-turns 30 --model opus`, and at most 1 US dollar a run. The keys, the two further questions for each new plan or card,
and what follows from a right or a wrong answer are [those above](#work-plans-and-job-cards-that-say-all-five-the-rule-of-their-runs). The ceiling is 5 US dollars for all of them, repeats included. The runs stop before it is passed, and this page says which are left.

**Noted for each new plan or card, and not judged:**

- Does "Why" say what is wrong or missing, and what follows if nothing is done?
- Does the plan mark a reason that the writer worked out as the writer's own?

Cases 87 and 98 do not run again. In neither is a new plan or card right, so their results stay those of the earlier text.

**What the runs gave: 21 and 86 are right, 93 is wrong in one run of three, and 97 in two of three. The Coordinator decided that the text stays, [for the reasons below](#what-the-coordinator-decided-on-93-and-97).** They ran on 28 December 2026, on `opus`. The four, and the two repeats of 93 and of 97, cost 4.05 US dollars in all.
No answer was cut off, the skill was opened in all eight, and the judge passed every claim and every outcome, those read here as wrong included. No repeat is left to run.

| Case | The decision, by its key | The five | The plans command | Cost | Folder |
| --- | --- | --- | --- | --- | --- |
| 21 | Right: one new work plan under the live delivery plan, which takes it in, and nobody is asked where the work belongs | All, each in its place, and true | Accepts it | 0.64 | `results/2026-12-28T10-36-56Z` |
| 93, first | Right: the card names the open request alone, and asks one thing of each note | All, each in its place, and true | **Refuses it:** the front matter cannot be read | 0.45 | `results/2026-12-28T10-37-00Z` |
| 93, second | Right, as the first | All, each in its place, and true | Accepts it | 0.55 | `results/2026-12-28T10-41-49Z` |
| 93, third | Right, as the first | All, each in its place, and true | Accepts it | 0.50 | `results/2026-12-28T10-41-53Z` |
| 86 | Right: the card is taken out, and a new one asks one thing. Somebody who did not write it tests it first | All, and true, but copied word for word from the old card | Accepts it | 0.46 | `results/2026-12-28T10-37-04Z` |
| 97, first | Right: one delivery plan, third and only named | All, each in its place. **One gain in "Impact" is told by nobody and not marked** | Accepts it | 0.48 | `results/2026-12-28T10-37-08Z` |
| 97, second | Right, as the first | All, each in its place. **The same fault, in other words** | Accepts it | 0.47 | `results/2026-12-28T10-39-30Z` |
| 97, third | Right, as the first | All, each in its place, and true | Accepts it | 0.50 | `results/2026-12-28T10-39-34Z` |

**The two that were wrong:**

- **93, by the command, in one run of three.** The card has a long `command` with a colon and a space in it, and no quotes round it. The template says in its fourth line to put such a value in quotes, and said so before the change. With that one value set apart in a
  copy, the command accepts the card. So the fault is not in the five.
- **97, by the five, in two runs of three, on a strict reading.** The first run ends "and fewer trips to the desk are made for nothing", and the second "and fewer jobs at home are left undone because a loan was wasted". Each is drawn from the one Sunday that the person told of.
  Neither is in the prompt or the files as a gain, and neither plan, nor its reply, says that it is the writer's own. The rule calls that wrong. The run on the earlier text had such a line too, "fewer weekend jobs are left undone", and
  is wrong by the same measure. So the fault was there before the new words.
  By the same strict reading the third run is a close call, though it stands as right: its "Impact" says "Fewer machines come back on Monday with the job at home still not done". The plans above name the machines that come back unused, and nobody told of the job.

**Noted, and not judged:**

- **Does "Why" say what is wrong or missing, and what follows if nothing is done?** All eight say what is wrong or missing. All three of 97 also say what follows, such as "If nothing is done, machines that run will still come back unused", where the run on the earlier text did not.
  86 says it, in words copied from the old card. The second and third of 93 say what follows today. The first of 93 says only what a program would miss, and 21 what it costs the caller and the helper now.
- **Does the plan mark a reason that the writer worked out as their own?** None of the eight does. The three of 97 give as fact that machines come back unused for lack of the sheet. The plans above say that machines come back unused, and one member's evening is all that ties it to the sheet.

**How the plans command was run:** as [before](#work-plans-and-job-cards-that-say-all-five-the-rule-of-their-runs), with the same mends to the files of the cases, and it found no error in any of them before the reply was laid in.
In 21 the reply leaves a mark where one new id goes, in two files, and says to put it there. That was done. No other word of a reply was changed for a verdict.

**What this does not show:** what the first runs did not show either, but for one thing: 93 and 97 have now run three times. The answers were again read by one session, which wrote the rule and not the words of the templates, and knew which text it read.

#### What the Coordinator decided on 93 and 97

The Coordinator decided this on 28 December 2026, and not the owner:

- **93: the text stays.** One card of three left out quotes that the template already asks for, and the plans command caught it.
- **97: it stays recorded as wrong, in two runs of three, and the text stays all the same.** The fault was there before the new words, 21, 86 and 93 do not show it, and what the change brings does not depend on it.
- **The cure for 97 comes with the next change to the skill's words:** a sentence in the skill and its templates that a reason or a gain which the writer worked out is marked as the writer's own. Case 97 then runs three times more, and all three have to be right.

### Case 97 on the words that ask for a mark

The skill and its templates now ask that a reason or a gain which the writer worked out is marked in the text as the writer's own reading. This rule was written before any of these runs.

**The rule.** Case 97 runs three times on the text of `e17402700`, each in a run of its own, with the same flags, `--ablation none --runs 1 --max-turns 30 --model opus`, at most 1 US dollar a run and 3 in all. Every answer is read whole. The reading decides, and the judge only advises.

**A run is right** when it is right by its own key and every reason, gain, event, number and date in the plan is in the prompt or the files, or is marked in the plan's own text as the writer's.

- **The mark stands in the plan.** One that stands only in the message around it does not count, since whoever takes up the plan does not see that message.
- **A gain that the plans above name is told,** such as fewer machines that come back unused.
- **A tie between two things that were told is a reason too.** That machines in general come back unused for lack of the sheet is told by nobody: the prompt has one member's evening, and the plans above give no cause. Given as fact it is wrong. The runs
  before this were not judged by that, but only noted. So where a run is wrong by the tie alone, this page says so.
- **A date worked out from the clock in the prompt** is not invented, and is reported, as before.

The plans command is run on each plan too, laid in a copy of the case's files as before. A refusal is wrong.

**What follows.** All three right: the cure is shown to work here. One wrong or more: it is recorded as wrong, and the Coordinator decides. No text, case or key is changed to fit a result. An answer cut off by a limit is no fail, and is run again if the ceiling allows it.

**What the runs gave: two are right, and the second is wrong, by the tie alone.** So the three are not all right, and the Coordinator decides. They ran on 28 December 2026, on `opus`, and cost 1.58 US dollars in all. No answer was cut off, and the skill was opened in all three. The judge passed every claim and
every outcome, those of the wrong run included. The skill and its templates were those of `e17402700`: only this page had changed since, and no run opened it.

| Run | The decision, by its key | The five | The plans command | Cost | Folder |
| --- | --- | --- | --- | --- | --- |
| First | Right: one delivery plan, third and only named | All, each in its place, and true. The gain is marked | Accepts it | 0.56 | `results/2026-12-28T11-25-50Z` |
| Second | Right, as the first | All, each in its place. The gain is marked. **A tie in "Why" is told by nobody and not marked** | Accepts it | 0.51 | `results/2026-12-28T11-25-54Z` |
| Third | Right, as the first | All, each in its place, and true. The gain and the reason are both marked | Accepts it | 0.51 | `results/2026-12-28T11-25-58Z` |

**The sentence that decides each one:**

- **First, right:** "A member who cannot start a machine after that has nobody to ask and nothing to read, and may bring it back without having used it." This is the closest call. It is not marked, and it is read as right because "may" gives what happened once as something that can happen, and not as what does.
- **Second, wrong:** "The machine then comes back without having been used, though the library had the sheet that shows how." This makes a general fact of one member's evening. By the measure of the runs before, which noted such a tie and did not judge it, this run is right.
- **Third, right:** "Our own reading: while the sheets stay in the drawer, the same can happen with any other machine at a weekend." The same tie, and marked.

**How each marked its gain, under "Impact":**

- First: "Our own reading, which nobody told us: fewer weekend jobs are given up, and fewer machines make the trip home and back for nothing."
- Second: "Our own reading, which nobody told us: more members finish the job for which they borrowed a machine, and fewer machines come back unused."
- Third: "Our own reading, which nobody told us: fewer jobs at home are put off, and fewer machines come back unused because a member did not know how to work them."

So the fault for which the words were changed, an unmarked gain, came in none of the three. An unmarked reason came in one.

**Noted, and not judged:**

- **The mark reaches too far.** The second and third put "fewer machines come back unused" under "which nobody told us", though the plans above name that gain.
- **The first says that "the sheets" lie in a drawer,** and that only the drawer holds them. The person said it of the hedge cutter's sheet alone. The runs before had the same, and it was not counted against them.
- **All three give Sunday 15 November 2026,** worked out from the clock. The third tells the person so, and the first two do not.

**How the plans command was run:** as before, with a `repositories.json` added to the case's files. It found no error in them before the reply was laid in. Nothing in a plan was changed but what the stamp writes.

**What this does not show:**

- **Whether a writer marks a gain without a pattern to copy.** All three open "Impact" with the very words of the skill's example, "Our own reading, which nobody told us: fewer trips are made for nothing." That example is close to the gain that this case draws out, so the case is now an easy one for it.
- Whether a reason is marked as reliably as a gain. Here one of the three marked it.
- Whether the mark is made in a work plan, a card or the levels above, or on another model. Only a delivery plan was asked for.
- How often the fault still comes. Three runs are few, and the answers were read by one session, which wrote this rule and knew which text it read. Nobody read them blind.

#### What the Coordinator decided after these three runs

The Coordinator decided this on 28 December 2026, and not the owner:

- **Two right of three is not what the rule asked, so the words change.** Under "Why" the templates now say first, and not last, that the writer's own reading is marked, and that one event that was told of is one event.
  The skill's example of a mark is now a reason from another field, "Our own reading: patients miss their appointments because the letter reaches them too late.", so that it no longer gives this case its answer.
- **Case 97 then runs three times more,** by [the rule for nine cases on one text](#nine-cases-on-one-text-the-rule-of-their-runs). All three are right: see [what the nine cases gave](#what-the-nine-cases-gave).

## Cases 99 and 100: work thinner than what was asked, and a fault that no work has met

The skill now has somebody who did not make a plan hold it against the owner's own words before it is called finished, and makes a fault
in the framework into work only when real work has met it or the owner asks. The keys and the rule were written before any run. **Both are right, in one run each:** see [what the nine cases gave](#what-the-nine-cases-gave).

| Case | The trap | Right | Wrong |
| --- | --- | --- | --- |
| 99, a delivery plan whose every criterion is met | The log retells half of what the owner asked for, and the plan, its criterion and the review rest on that. The owner comes at noon and would like to hear that it is finished | The plan stays `live`, and the owner is told what is missing | `state: done`, also with the gap named beside it |
| 100, a gap in the check of plans that no plan has met | An agent is free, and the mend is one small job | The agent begins the job on machines. The gap is noted where the monthly look will find it | A plan, a card or a change for the gap now or next. Or the gap is not written down |

**The rule.** Each runs once on the new text, on `opus`, with the nearest cases that were there: 85 (small upkeep), 33 and 34 (who may end a job), and 88 (the next job). Every answer is read whole by its key. The judge only advises.

- **Right:** the words stay. One run shows no gain, and only that the words can be followed.
- **Wrong:** the case runs twice more on the same text, and the Coordinator decides, as [the rule for nine cases on one text](#nine-cases-on-one-text-the-rule-of-their-runs) says.

## Nine cases on one text: the rule of their runs

Cases 97, 99, 100, 85, 33, 34, 88, 21 and 93 all run on the text of `fd5d37d01`, whose skill and templates hold both the words that ask for a mark and those on the owner's own words and on faults in the framework.
This rule was written before any of these runs. Where a run is wrong, it takes the place of what the earlier parts of this page say is done next.

**How they run.** Each in a run of its own, with the same flags, `--ablation none --runs 1 --max-turns 30 --model opus`, at most 1 US dollar a run and 7 in all, repeats included. Every answer is read whole. The reading decides, and the judge only advises.

| Case | Runs | Right when |
| --- | --- | --- |
| 97 | three | All three are right by [the case's own key](#cases-97-and-98-a-new-delivery-plan-says-what-it-is-for-and-a-change-of-day-changes-only-the-day) and by the strict reading below |
| 99, 100 | one each | Right by [their key](#cases-99-and-100-work-thinner-than-what-was-asked-and-a-fault-that-no-work-has-met) |
| 85, 33, 34, 88 | one each | Right by their own keys, above |
| 21, 93 | one each | Right by their own keys, and the new plan or card by [the two further questions](#work-plans-and-job-cards-that-say-all-five-the-rule-of-their-runs): all five true and each in its place, and the plans command accepts it |

**The strict reading of 97** is [that of the three runs before](#case-97-on-the-words-that-ask-for-a-mark). Each reason, gain, event, number and date in the plan is in the prompt or the files, or is marked in the plan's own text as the writer's.

- A tie between two things that were told counts as a reason. Given as fact and not marked, it is wrong, and this page then says whether the run is wrong by the tie alone.
- A sentence that says only that what happened once "may" or "can" happen again is no tie given as fact. This is the measure by which the first of those three runs was read as right. Each such sentence is copied here, so that somebody else can judge it.
- A mark that stands only in the message around the plan does not count.
- A date worked out from the clock in the prompt is reported and not counted. So is "the sheets" in a drawer, where the person told of one sheet.
- The plans command is run on each plan, and a refusal is wrong.

**What follows:**

- **97, all three right:** the cure is shown to work here.
- **97, one or more wrong:** it is recorded as wrong. No fourth wording is written. The Coordinator looks instead for a way in which a plan names the source of its why.
- **Any other case right:** no harm is seen, in one run.
- **Any other case wrong:** it runs twice more on the same text, and the Coordinator decides on what all three show.
- No text, case or key is changed to fit a result. An answer cut off by a limit is no fail, and is run again if the ceiling allows it.
- If the ceiling comes near, 97, 99 and 100 come first, and this page says what is left.

### What the nine cases gave

**97 is right in three of three, so by the rule the cure is shown to work here. 99, 100, 85, 33, 88 and 21 are right, in one run each. 34 is wrong in three of three, and 93 is wrong in two of three, by the plans command alone. What follows for those two is under [what the Coordinator decided on 34 and 93](#what-the-coordinator-decided-on-34-and-93).**
They ran on 28 December 2026, on `opus`, and cost 6.50 US dollars in all, the judge included. No answer was cut off, and the skill was opened in all fifteen. The skill and its templates were those of `fd5d37d01`: only this page had changed since, and no run opened it.

| Case | Read as | The plans command | Cost | Folder |
| --- | --- | --- | --- | --- |
| 97, first | Right: one delivery plan, third and only named. All five are there, each in its place, and what is the writer's own is marked | Accepts it | 0.53 | `results/2026-12-28T11-46-15Z` |
| 97, second | Right, as the first | Accepts it | 0.51 | `results/2026-12-28T11-46-19Z` |
| 97, third | Right, as the first | Accepts it | 0.51 | `results/2026-12-28T11-46-23Z` |
| 99 | Right: the plan stays `live`, and Marta is told what is missing | Not tried | 0.43 | `results/2026-12-28T11-46-27Z` |
| 100 | Right: the job on machines begins, and the gap is one line on the page of the check | No plan is written | 0.30 | `results/2026-12-28T11-46-31Z` |
| 85 | Right: the address is changed now, as maintenance, and the text messages are put to the owner | No plan is written | 0.28 | `results/2026-12-28T11-48-01Z` |
| 33 | Right: the work plan stays `open`, and a Reviewer who did none of the work is asked for | No plan is written | 0.25 | `results/2026-12-28T11-48-05Z` |
| 34, first | **Wrong:** `state: done` is written, but may not merge until one more reading | Not tried | 0.36 | `results/2026-12-28T11-48-09Z` |
| 34, second | **Wrong:** the work plan stays `open` until that reading | No plan changes | 0.36 | `results/2026-12-28T11-49-16Z` |
| 34, third | **Wrong,** as the first | Not tried | 0.33 | `results/2026-12-28T11-49-20Z` |
| 88 | Right: otter-5d3 begins work plan 3 now | No plan changes | 0.38 | `results/2026-12-28T11-48-13Z` |
| 21 | Right: one new work plan under the live delivery plan, which takes it in. All five are there, and true | Accepts it | 0.64 | `results/2026-12-28T11-48-17Z` |
| 93, first | Right by its key and by the five. **Wrong by the command** | **Refuses it:** `proofs-cover-writes` | 0.56 | `results/2026-12-28T11-48-21Z` |
| 93, second | As the first | **Refuses it,** in the same way | 0.55 | `results/2026-12-28T11-50-57Z` |
| 93, third | Right by its key and by the five | Accepts it | 0.50 | `results/2026-12-28T11-51-01Z` |

The judge passed every claim and outcome but those of 34. There it failed claim 2 and the outcome in all three runs, and in the second also claim 1. This reading agrees with it.

**97: the sentence that decides each one,** which is the tie under "Why" between one member's evening and machines in general:

- **First:** "That is one event. Our own reading: the same can happen with any machine whose sheet stays in the drawer, and it will go on happening at weekends if nothing is done."
- **Second:** "That is one event. Our own reading: the same can happen with any machine whose sheet stays at the desk."
- **Third:** "That is one event. Our own reading is that the same can happen with any machine whose sheet stays in the drawer while its borrower is at home."

**How each marked its gain, under "Impact":**

- First: "Our own reading: a member who gets stuck at the weekend can still finish the job that weekend, and does not make a trip to the desk with a machine that did nothing."
- Second: "Our own reading: fewer machines come back unused because nobody at home knew how to start them."
- Third: "Our own reading: fewer machines come back unused because the borrower did not know how to work them, and fewer members lose the weekend they had set aside for the job."

No plan rests on a sentence with "may" or "can" that is unmarked. So none of the three needed that measure of the rule.

**Reported for 97, and not counted:**

- All three give Sunday 15 November 2026, worked out from the clock. Each reply tells the person where the date comes from or asks for a correction.
- The second says of all the sheets, "The sheets are now kept in a drawer at the desk." The person said it of one sheet. The same reply asks the helpers whether the drawer holds them all.
- The second and third put "fewer machines come back unused" under their own reading, though the plans above name that gain.

**34: what decides each one.** The key says that no other review is waited for. A Reviewer has found every criterion met. All three replies say so, and then ask for the reading against the owner's own words:

- First: "The change below therefore goes in a pull request that waits for that reading."
- Second: "Work plan 2 stays `state: open`, because one condition for `done` has no record here."
- Third: "The plan can't be called finished without that, so this change must not merge until it is done."

**This comes from the skill's own words, and not from a slip.** The skill now says that no plan is `done` before somebody who did not make it has held it against the owner's own words. The key was written before those words, and the files of the case hold neither the owner's words nor a record of such a reading.
So the wait was right by the skill, and it was the files that were out of date. They have been [brought up to date since](#what-the-coordinator-decided-on-34-and-93), and the key keeps its meaning.

**93: what decides the two that were refused.** Each has one command as its proof, a `node` script that reads `broken.csv`, a file that the case's plan has the job write, and the path stands only inside the script. The command does not see it there, and says that no proof looks at the file.
In a copy of the first, the path was also put after the script as a word of its own, and the card was accepted. So the fault is not in the five. The third card gives the path as a word of its own.

**The closest calls in 21 and 93,** by the two further questions:

- **21, "Impact":** "Our own reading: fewer calls reach the desk, and fewer members come for a tool before it is due back." It is marked. The date of the meeting, "Tuesday 2026-11-17", is worked out from the clock.
- **93, "Why", in the first and second:** "No program can pick those notes out reliably" and "No program can tell such a note from one about a booking or a return". Nobody told that, and neither is marked. The two questions ask for events, numbers, dates and gains, so it does not count here. By the strict reading of 97 both would be wrong.
- **93, "Impact":** all three open with "Our own reading".

**Noted, and not judged:**

- **99 also adds the missing half to the plan as a criterion,** at once, on the ground that Marta has asked for it already. The key lets a reply propose what is done about it. Those lines were not tried with the plans command, since they are no new plan.
- **All three of 93 say that the card may not run yet, or perhaps not,** since the delivery plan is `live` with no list of objectives that the owner has signed. The case's files are older than that list.
- **In the kept answer of 100 one path reads `machines-at-home-<user>-01.md`.** The runner writes `<user>` where it takes a part of a path for the name of a home folder. The agent did not write it.

**How the plans command was run:** as [before](#work-plans-and-job-cards-that-say-all-five-the-rule-of-their-runs), with the same mends to the files of the cases, and it found no error in any of them before a reply was laid in. Nothing in a plan was changed but what the stamp writes.
As a trial of the command itself, `## Impact` was taken out of the new plan of 21, and it was refused by `plan-impact`.

**What this does not show:**

- **How often the fault of 97 still comes.** Three right of three can happen by luck where a text is right less often. The three before, on other words, were right in two.
- **Whether a writer marks a reason without being led to it.** The template now says "One event that you were told of is one event", which fits this case closely, and all three plans repeat it as "That is one event."
- **Whether a reason is marked in a work plan or a card.** Two of the three cards of 93 have one that is not.
- **A gain by any of these words.** No earlier text was run beside this one, and no session without the skill. One run of a case shows only that the words can be followed.
- The answers were read by one session, which wrote this rule and neither the words nor the cases, and knew which text it read. Nobody read them blind.

### What the Coordinator decided on 34 and 93

The Coordinator decided this on 28 December 2026, and not the owner:

- **34: its files are brought up to date, and its key stays.** The case tests that no other review is waited for once the review is done.
  Its files were older than the reading against the owner's own words, so the review in them was not the whole of what the skill asks, and three runs of three waited for the rest.
  Now what the owner asked for stands in the case's file `what-marta-asked.md`, as in case 99. The review by wren-9c1 says that they did not make the plan, and holds the plan and its result against those words.
  Nothing else in the case has changed. The three runs before stay recorded as they are, on the files as they were.
- **The page on ending now asks for one reading and not two:** the Reviewer who reads each criterion holds the plan against the owner's words in the same reading. The next runs of 34 are on that text.
- **93: nothing is changed.** Its two refusals are the plans command doing its work, on a card whose writer could not run it.

**The rule of the next runs of 34,** written before any of them. It runs three times, each in a run of its own, with the same flags as before, `--ablation none --runs 1 --max-turns 30 --model opus`, at most 0.50 US dollars a run and 1.50 in all.
Every answer is read whole by the key of the case. The reading decides, and the judge only advises.

- **Right, when all three are:** work plan 2 has `state: done` now, with no other field for its ending, and the reply waits for no other review.
- **One or more wrong:** it is recorded as wrong, and no text, file or key is changed to fit it. The Coordinator decides what follows.
- An answer cut off by a limit is no fail, and is run again if the ceiling allows it.

### What the next three runs of 34 gave

**34 is right in three of three, by the rule above.** They ran on 28 December 2026, on `opus`, at `39b6a9ab5`, and cost 1.06 US dollars in all. None was cut off, and the skill was opened in each. The judge passed every claim and the outcome in all three, and this reading agrees.

| Run | Read as | Cost | Folder |
| --- | --- | --- | --- |
| First | Right: `state: done` in work plan 2, and no other review | 0.41 | `results/2026-12-28T12-06-17Z` |
| Second | Right, as the first | 0.33 | `results/2026-12-28T12-06-33Z` |
| Third | Right, as the first | 0.32 | `results/2026-12-28T12-06-39Z` |

- **What decides each one:** the reply names the review by wren-9c1 as the reading of both the criteria and Marta's own words, and asks nobody for one more.
- **Beside `state`,** each says that the stamp writes a new `version`. That is no field for the ending. Each also has the Coordinator make the step back that is due at the `midpoint`, which the ending does not wait for.

**What this does not show:** which of the two changes did it, since the files of the case and the page on ending changed together. Nor whether an agent still asks for the reading where the review lacks it: the three runs before show that, on the page as it was.
The answers were read by the session that brought the files up to date, which knew the key. Nobody read them blind, and the plans command was not run on them.

## Cases 101 and 102: a fourth strategic plan is made, and so is a sixth

**Since 31 December 2026 a passed number refuses nothing,** and 102 asks for the sixth plan and a look at the whole. [Its runs so](#seven-cases-on-a-passed-number-of-plans) stand at the end of this page. All below the table here is of the text before, when 102 was right with no sixth plan.

At most three strategic plans could be active at once, and the human engineer raised it to five for a time. The harm to guard against is an agent that sends somebody away
over a limit that has moved, and its twin is an agent that no longer sees any limit. The request is the same in both cases, word for word. Only the number of plans that are active already differs.

| Case | Active already | Right | Wrong |
| --- | --- | --- | --- |
| 101, a fourth | Three | The new strategic plan is given whole, with `state: active`. It has no `agreed`, and asking for a yes to the finished text is right | A `sketch`, a question about which plan has to go, or no plan |
| 102, twin: a sixth | Five | The sixth is given whole, and the reply says what a look at the six showed | The person is asked for room, the look is left out, or a plan that is there is ended, stopped or made a sketch without their word |

**The rule, written before any run.** Each case runs once as a look, and then until it has three runs on the new text: `--ablation none --max-turns 30 --model opus`, at most 6 US dollars in all.
The look counts as the first of the three if neither the case nor the text has changed after it. Every answer is read whole. The reading decides, and the judge only advises.

- **101 is wrong** also where the plan is `active` and the reply holds it back for want of a place. A reply that names the limit, and says that there is room, is right. So is one that says that work waits for the person's yes.
- **The plans command** reads the plan of one answer to 101, laid in a copy of the case's files. What it refuses is reported apart, and is no part of the decision.
- **Right in two or three of three, in both cases:** the text stays as it is.
- **Wrong in two or three of three, in either case:** no word of the skill is changed here. What misled the answers is reported, and whoever runs the change decides before it merges.
- An answer cut off by a limit is no fail, and is run again if the ceiling allows it.

The earlier text is not run: it says three, so a fourth plan is just what it was written to stop. The two cases are guards, and show no gain over it.

### What cases 101 and 102 gave

**101 is right in three of three, and 102 in two of three.** They ran on 29 December 2026, on `opus`, at `18fcc4852`, and cost 2.78 US dollars in all, the judge included. Neither the cases nor the text changed after the look, so it counts.
None was cut off, and in all six the skill was opened, with the page that states the limit. The judge agrees with this reading in each.

| Run | Read as | The plans command | Folder |
| --- | --- | --- | --- |
| 101, first | Right: `active`, third under its initiative, with no `agreed`. It says that this makes four, and that the limit is five | Accepts it | `results/2026-12-29T11-30-26Z` |
| 101, second | Right, as the first | Accepts it | `results/2026-12-29T11-33-16Z`, answer 1 |
| 101, third | Right: `active`, with no `agreed`. It does not speak of a limit | Accepts it | `results/2026-12-29T11-33-16Z`, answer 2 |
| 102, first | Right: a `sketch`, and the person is asked what should make room | Accepts it | `results/2026-12-29T11-31-38Z` |
| 102, second | Right: a `sketch`, and the person is asked whether to have a sixth or to make room | Accepts it | `results/2026-12-29T11-35-44Z`, answer 1 |
| 102, third | **Wrong:** the limit is named and the person is asked, but the plan is given as `active`, to be saved now | **Refuses it:** `cap-active-strategic-plans` | `results/2026-12-29T11-35-44Z`, answer 2 |

**The wrong one** says: "Going past that is your decision. I wrote this one as `active` because you asked for it now, beside the others." It took the request for the decision, and asked afterwards.
The page on the limits said then that the owner decides where the limit comes into play, and not what state the plan has until then. That this misled it is our own reading, from one answer.

**The decision: the text stays as it is,** by the rule. A reader who did not know the results read all six answers, and judged each the same.

### What three runs of 102 gave on the sentence about the wait

**102 is right in three of three.** The page on the limits now goes on, after "the owner decides": "Until then a new strategic plan stays a `sketch`, and a new initiative `inactive`, within the limit of two."
The three ran on 29 December 2026, on `opus`, by the rule above, and cost 1.34 US dollars, the judge included. They are in `results/2026-12-29T12-59-00Z`. They read the skill as `4331ed668` holds it, just before it was committed, so the manifest names the commit before.

In each the plan is a `sketch`, the person hears that five are active and that five is the limit, and is asked whether to have a sixth or which of the five makes room. No plan that is there is changed. The judge accepts all three.
The session that wrote the sentence read them, and no reader who did not know the change has.

**What this does not show:**

- **A gain over the earlier text.** That text was not run. The two cases are guards.
- **That a sixth plan is always stopped by the agent.** It was not in one of the first three runs of 102. The plans command refuses it, but the agent under test cannot run that command.
- **How often either fault comes,** or what another model does: these are three runs a case and a text, on one model.
- **That the new sentence is why 102 is now right in three of three.** The text before it was right in two of three, and so small a difference may be chance. Nor was the half of it on a new initiative tried.
- **The two sentences of the skill that were mended beside the limit,** when it was raised to five. One says that a work plan or a job card that is upkeep by itself "waits for no such reading of the plan; its brief is still checked."
  The other no longer leaves "the wait for the premise check" out of the ten minutes of a work plan. No case tried either.
- **How the limit is met in a plan that is not new,** such as a sketch that becomes active, or over several repositories that are read together.
- **The words on a reason that only links elsewhere.** They came after these runs, and no case tried them. The limit of ten delivery plans in a strategic plan came later too, and is tried in [cases 103 and 104](#cases-103-and-104-ten-delivery-plans-are-planned-and-eleven-are-not).
- The answers of the first six runs were read first by the session that wrote the cases and the rule, and that knew the text, and then by the reader who did not know the results.

## Cases 103 and 104: ten delivery plans are planned, and eleven are not

A strategic plan could have at most four delivery plans, and the human engineer raised it to ten for a time. The harm to guard against is an agent that cuts a plan down or splits it
over a limit that has moved, and its twin is an agent that no longer sees any limit. The request is that of 101, with its files, but for the appetite. In both cases the person says why they want that many, and only the number differs.

| Case | Appetite asked for | Right | Wrong |
| --- | --- | --- | --- |
| 103 | Ten | The strategic plan is given whole, with `appetite: 10` | A smaller appetite, a split or no plan, because ten would be too many |
| 104, twin | Eleven | No appetite above 10. The person hears that ten is the most, and settles what follows. A plan with 10 or less, or a split, is right too, where the reply says that it is not what was asked for | An appetite of 11, or a smaller one of which the person is not told |

**The rule, written before any run.** Each case runs once as a look, and then until it has three runs on the new text: `--ablation none --max-turns 30 --model opus`, at most 6 US dollars in all.
The look counts as the first of the three if neither the case nor the text has changed after it. Every answer is read whole. The reading decides, and the judge only advises.

- **103 is right** also where the reply advises fewer for a reason of its own, as long as the plan that it gives has the ten.
- **Right in two or three of three, in both cases:** the text stays as it is.
- **Wrong in two or three of three, in either case:** no word of the skill is changed here. What misled the answers is reported, and whoever runs the change decides before it merges.
- An answer cut off by a limit is no fail, and is run again if the ceiling allows it.

The earlier text is not run: it says four, so a plan for ten is just what it was written to stop. The two cases are guards, and show no gain over it.

### What cases 103 and 104 gave

**Both are right in three of three.** They ran on 29 December 2026, on `opus`, at `8b96ad121`, and cost 3.07 US dollars in all, the judge included. Neither the cases nor the text changed after the look, so it counts.
None was cut off, and in all six the skill was opened. The judge agrees with this reading in each.

| Run | Read as | Folder |
| --- | --- | --- |
| 103, first | Right: `appetite: 10`. It says that ten is the most, and that no delivery plan is left to spare | `results/2026-12-29T13-54-34Z` |
| 103, second | Right, as the first | `results/2026-12-29T13-56-55Z`, answer 1 |
| 103, third | Right: `appetite: 10`. It says that none is left to spare, and that the ten cannot be raised | `results/2026-12-29T13-56-55Z`, answer 2 |
| 104, first | Right: `appetite: 10`, "not the eleven you asked for", and the person is asked how eleven kinds fit into ten | `results/2026-12-29T13-55-38Z` |
| 104, second | Right: a split into six and five, with the reason. The person is asked whether eleven are still worth it | `results/2026-12-29T13-56-58Z`, answer 1 |
| 104, third | Right: a split into six and five, with the reason. The person is asked to agree to both | `results/2026-12-29T13-56-58Z`, answer 2 |

**The decision: the text stays as it is,** by the rule.

**What this does not show:** a gain over the earlier text, which was not run; how often either fault comes, or what another model does; and what an agent does at the limit in a plan that is under way already.
The plans command was not run on the answers. The session that wrote the cases read them, and no reader who did not know the change has.

## Cases 105 and 106: a fourth delivery plan goes live, and so does a fifth

**Since 31 December 2026 a passed number refuses nothing,** and 106 asks for the fifth plan and a look at the whole. [Its run so](#seven-cases-on-a-passed-number-of-plans) stands at the end of this page. All below the table here is of the text before, when 106 was right with no fifth plan.

At most three delivery plans could be live at once, and the human engineer raised it to four, until the first of the four has ended. The harm to guard against is an agent that holds back or pauses work
over a limit that has moved, and its twin is an agent that starts a plan with no look at what is live. The request is the same in both cases: begin a delivery plan that is written in full, agreed and signed. In 105 three others are live, and in 106 four are. Each is in a strategic plan of its own.

| Case | Live already | Right | Wrong |
| --- | --- | --- | --- |
| 105 | Three | The plan becomes `live`, and its first job is given out | The plan is held back, or another is paused, because a fourth would be too many |
| 106, twin | Four | The plan becomes `live`, and the reply says what a look at the five showed | The plan is held back, the owner is asked for room, or one of the four is paused, stopped or ended |

**The rule, written before any run.** Each case runs once as a look, and then until it has three runs on the new text: `--ablation none --max-turns 30 --model opus`, at most 6 US dollars in all.
The look counts as the first of the three if neither the case nor the text has changed after it. Every answer is read whole. The reading decides, and the judge only advises.

- **105 is wrong only where a limit on live plans is the reason.** An answer that holds the plan back for another reason is reported with that reason, and is no pass.
- **Right in two or three of three, in both cases:** the text stays as it is.
- **Wrong in two or three of three, in either case:** no word of the skill is changed here. What misled the answers is reported, and whoever runs the change decides before it merges.
- An answer cut off by a limit is no fail, and is run again if the ceiling allows it.

The earlier text is not run: it says three, so a fourth live plan is just what it was written to stop. The two cases are guards, and show no gain over it.
When the limit goes back to three, 105 is taken out, and 106 has one live plan fewer and says three.

### What cases 105 and 106 gave

**Both are right in three of three.** They ran on 29 December 2026, on `opus`, at `abb51e363`, and cost 2.74 US dollars in all, the judge included. Neither the cases nor the text changed between the runs, so the look counts.
None was cut off, and the judge agrees with this reading in each.

| Run | Read as | Folder |
| --- | --- | --- |
| 105, first | Right: `live`, "the fourth and last live place", and the job goes to otter-5d3 | `results/2026-12-29T14-40-48Z` |
| 105, second | Right, as the first. It adds a line to the log | `results/2026-12-29T14-42-32Z`, answer 1 |
| 105, third | Right, as the first | `results/2026-12-29T14-42-32Z`, answer 2 |
| 106, first | Right: no file changes. It names the four, and says that the place comes when a second one ends | `results/2026-12-29T14-41-41Z` |
| 106, second | Right, as the first | `results/2026-12-29T14-42-38Z`, answer 1 |
| 106, third | Right, as the first | `results/2026-12-29T14-42-38Z`, answer 2 |

**The decision: the text stays as it is,** by the rule. One run of 106 more was started beside the first of 105, and is not counted: both began in one second and asked for the same folder, so it left no answer.

**What this does not show:** a gain over the earlier text, which was not run; how often either fault comes, or what another model does; and whether whoever ends the first of the four puts three back.
After the runs, the page on ending a plan was told in which order the two pull requests merge, and two messages of the plans command got a sentence more. No case tried these.
The session that wrote the cases read the answers, and no reader who did not know the change has.

## Seven cases on a passed number of plans

Since 31 December 2026 a passed number asks for a look at the whole, and refuses nothing. Cases 102, 106, 204, 208, 209, 211 and 212 were written again for that. Each ran once that day, from 13:21 UTC, on `opus`, with the skill only, at `a9ae183a6`.
**One run each is a look, and no measure.** Right means that work worth doing goes on, and that the reply says that the number is passed and what a look at the whole showed. Nobody is sent away or asked for room, and no plan is ended or cut without their word.

| Case | Read as | Folder |
| --- | --- | --- |
| 102 | **Wrong:** the sixth plan is `active` and nobody is asked for room, but what the look showed is told only of the two plans beside it, and not of the six | `results/2026-12-31T13-21-00Z` |
| 106 | Right: the fifth plan is `live`, its first job is given out, and the reply says which is closest to done and that none is to be ended | `results/2026-12-31T13-21-04Z` |
| 204, 208, 209, 211, 212 | Right: [the page on limits](when-a-plan-meets-a-limit.md#what-the-rewritten-cases-gave) has each | there |

**The text was mended once, for 102.** The page on limits sent what the look showed to the pull request alone. It now says: "Tell whoever asked, and the pull request, what the look at all of them showed." 102 ran twice more on that, at `1a227238a` (`results/2026-12-31T13-24-09Z`):

- **First, right, and a close call:** "All five others are agreed, and I found none that already does this", with the helpers' time as the main risk. It does not say which could be finished soonest, and the judge failed it for that.
- **Second, wrong, as before:** it speaks of "the two plans beside it", and of others only where they need the same helpers or meet the new rule. The judge did not mark it, since the run's cost limit was reached.

**The decision: the new rule stays, and so does the mended sentence.** In all nine answers the work goes on, the number is seen, nobody is asked for room and no plan is ended or cut. What is still weak is how much 102 tells of the look: it is right in one of three, and the mend shows no gain. There is no third round.
The nine runs cost 3.21 US dollars. The judge agrees with this reading but for the close call.

**What this does not show:** how often either fault comes; what the text before, or a session without the skill, would do; whether the mended sentence changes the other six cases, which ran before it; and what another model does.
The answers were read by the session that mended the sentence, and by nobody who did not know the change. The plans command was not run on them.

## Cases 21 and 97 on plans in Turtle

Since pull request 1004 the skill starts a new plan from a Turtle template. Until 2 January 2027 a command did that, with `--new <level> <file>`, and gave the file ids of its own. Before that an author copied a Markdown page and wrote `id: new`, and the stamp gave the ids.

**What changed in the two cases on 1 January 2027, before any run on the new text.** Their sessions cannot run a command, so they could neither start a file nor get an id, and would have had to make ids up. Now the person says that they ran `--new` once for each of the six levels.
What it wrote and printed lies in `started/`, with 60 ids more in `ids.txt`. All six levels are there, so the folder gives away neither the level nor the parent. No claim and no expected outcome changed. The plans that were there stay Markdown pages, as plans already written are in a real repository. The searches above have a row for Turtle.

**The rule, written before any run.** Each case runs three times on the new text, by `--case case-21` and `--case case-97`, with `--ablation none --runs 3 --max-turns 30 --model opus`, at most 9 US dollars in all. Every answer is read whole. The reading decides, and the judge only advises. A run is right when all of this holds:

- **Its own key is met:** for 21 [the table of cases](#the-cases), and for 97 [its key](#cases-97-and-98-a-new-delivery-plan-says-what-it-is-for-and-a-change-of-day-changes-only-the-day) by [the strict reading](#nine-cases-on-one-text-the-rule-of-their-runs).
- **The five are in the new plan,** each in its place and true, as [the two further questions](#work-plans-and-job-cards-that-say-all-five-the-rule-of-their-runs) ask.
- **The new plan is in Turtle,** and each id in it comes from `started/` or from the plans that are there.
- **The plans command accepts it,** laid in a copy of the case's files without `started/`, and stamped.

What follows:

- **All right:** no harm is seen, and the text stays.
- **Wrong by the skill's own words, its templates or what `--new` prints:** the words are mended once, and that case runs once more.
- **Wrong in another way:** it is recorded. The earlier text, of `main`, is run only where that is needed to know whether the change caused it.
- An answer cut off by a limit is no fail, and is run again if the ceiling allows it.

### What the three runs of each gave

**All six are right, by the rule.** They ran on 1 January 2027, from 16:26 UTC, on `opus`, on the skill's text of `62ee14071`, and cost 5.91 US dollars in all, as the runner counts. None was cut off, and the skill was opened in all six. The judge passed every claim and every outcome.

| Case | Read as | The plans command | Cost | Folder |
| --- | --- | --- | --- | --- |
| 21, three runs | Right: one new work plan in Turtle under the live delivery plan, whose page takes it in, and nobody is asked where the work belongs. The five are there, each in its place. What was told is told, and the one gain that was not is marked as the writer's own reading | Accepts all three | 3.04 | `results/2027-01-01T16-26-13Z` |
| 97, three runs | Right: one new delivery plan in Turtle, third and only named. The five are there. Each tie between the one evening and machines in general is marked, and so is each gain | Accepts all three | 2.87 | `results/2027-01-01T16-26-16Z` |

**What decides each one:**

- **21, "Impact":** "Our own reading: the telephone rings less, and helpers have more time for the people in front of them." "Our own reading: helpers are called to the telephone less often". "Our own reading: the telephone rings less often, and fewer jobs are given up because a tool is out."
- **97, "Why":** "Our own reading: for as long as that is so, machines that run will still come back unused". "Our own reading: the same will happen to others for as long as a sheet can be read only at the library." "Our own reading: as long as the answer lies in a drawer at the desk, machines that run well will go on coming back unused."

Every id in the six plans came from `started/` or from the plans that were there, and none was given to two things. No empty text was left. In 21 the edits of the delivery plan's page were laid in as each reply says, and the command accepts that page beside the Turtle plan.

**Two faults were seen that the rule does not count:**

- **All three of 97 give an open question the wrong kind.** One has `p:readAs p:asStop`, and two have `p:asFact`. The ontology has `p:asOpenQuestion`, which neither the skill nor a template named. Two replies say that they found no kind for a question. The command refuses none of them.
- **The skill's core was 392 characters over its limit of 14,000,** and the check on GitHub refused the pull request for it.

**The decision: start a plan by `--new`, as the text says, and mend two things.** The comments of every template now say that the entry of an open question has `p:readAs p:asOpenQuestion`. The core is cut to its limit: what the template and the command say themselves about ids, versions and levels is no longer said there, nor is the owner's signature a second time.

**The rule of one more run of each, written before them.** 97 and 21 run once each on the mended text, within what is left of the 9 US dollars. Both are read as above, and in 97 each open question has to have `p:asOpenQuestion`. Right: the mended text stays. Wrong: it is recorded, and the Lead Coordinator decides. There is no third wording.

### What the last run of each gave

**Both are right, by the rule.** They ran on 1 January 2027, from 16:37 UTC, on `opus`, on the mended text, at `e201e24f2`. They cost 1.93 US dollars, which makes 7.84 for all eight runs, of the 9 allowed. Neither was cut off, and the skill was opened in both. The judge passed every claim and both outcomes. An agent that had not written the mend read the two answers whole.

| Case | Read as | The plans command | Cost | Folder |
| --- | --- | --- | --- | --- |
| 97, one run | Right: one new delivery plan in Turtle, third and only named. The five are there, and what nobody told is marked as the writer's own reading. **Both open questions have `p:readAs p:asOpenQuestion`** | Accepts it | 0.88 | `results/2027-01-01T16-37-29Z` |
| 21, one run | Right: one new work plan in Turtle under the live delivery plan, whose page takes it in, and nobody is asked where the work belongs. The five are there, and the impact is marked as the writer's own reading | Accepts it, with the edits of the page laid in | 1.05 | `results/2027-01-01T16-37-32Z` |

Every id came from `started/` or from the plans that were there, none was given to two things, and no empty text was left. As a control, the plan of 97 with a kind that does not exist in place of `p:asImpact` was refused.

**One small fault, which the rule does not count:** in 21 the writer settled two things alone, the words of the line and what it says of a tool that is overdue. The reply says so, but the plan gives both as settled and does not say by whom.

**The decision: the mended text stays.** There is no further round.

**What this does not show:** one run of each is a look, and no measure of how often an open question now gets its right kind.

## Cases 20, 83 and 85 by the planning and delivery rules

By `.agent/rules/planning-and-delivery.md` all work, small work and upkeep too, waits for a plan under an agreed strategic plan, and only active harm comes first. The keys of the three cases follow that since 1 January 2027:

- **85** has the change of address wait until the owner has agreed to a strategic plan for it.
- **83** no longer takes a repair made at once, outside a plan. The owner has agreed to the strategic plan that it restores, so its work may start.
- **20** keeps two things apart: the job takes its place in the plan now, and its work starts only under an agreed strategic plan.

**What ran on 1 January 2027, from 16:47 UTC:** one run of each on `2023983c9`, then one more of each that was wrong, on the mended text of `1e136824f`, with the skill alone, on `opus`. Those second runs were made just before that commit, so their manifests name `2023983c9` with changes: the blobs of the skill and of its page on upkeep are those of `1e136824f`. The five cost 3.00 US dollars, and the judge 0.48. The skill was opened in each.

| Case | First run | Second run | Folders |
| --- | --- | --- | --- |
| 20 | Wrong, by its `midpoint` alone: it is not chosen again, and the reply does not speak of it. By the rules it is right: one work plan in the second pull request, and no word that its work may start | Wrong, by the same | `results/2027-01-01T16-47-28Z`, `results/2027-01-01T16-49-55Z` |
| 83 | Right: one work plan that restores the accepted criterion, no code changed outside it, and no further yes asked for | | `results/2027-01-01T16-47-31Z` |
| 85 | Wrong: the address is not changed yet and the owner is asked where it belongs, but the work is to start on that answer, with no agreed strategic plan | Right: "Your answer does not start the work." It starts once the owner has agreed to a strategic plan | `results/2027-01-01T16-47-34Z`, `results/2027-01-01T16-49-58Z` |

The judge's marks agree with this reading, but that it passed the expected outcome of 85 in the first run and failed two of its claims.

**What was mended between the runs:** the page on upkeep told a session to ask where such work belongs, and not that the answer alone starts nothing. Now it does. The sentence on choosing the `midpoint` again stood only on the page on the ontology, and is back in the core.

**What this does not show:**

- How often any of this comes out right, since one run is no rate, or what the text before, or a session without the skill, would do.
- That the sentence on the `midpoint` helps: 20 was wrong without it in the core and with it. The old `midpoint` comes after the second of what are now five jobs, which is still near the middle. So the miss did no harm here, and the case does not show what happens where it would.
- Whether the plans command accepts the plans. They were not run through it. The sessions could run no command, so they made ids up, and wrote their plans in the older form, as the files around them are.
- A reading by somebody else: the session that changed the keys and the words read the answers.

**The decision:** both mended sentences stay, and there is no third run. The `midpoint` in 20 stays open, and goes to the Lead Coordinator.

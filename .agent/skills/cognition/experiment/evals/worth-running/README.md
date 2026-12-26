# Is the trial worth running? Cases for `experiment`

Two behaviour cases on the skill's limit on spending, in `evals.json`: a small trial that could show little, and its twin, in which it
can show what it is asked. They put the same request, word for word, and it does not name the skill. Everybody and everything in
them is invented: a museum whose letters to visitors are drafted by a model.

**Corrected on 25 December 2026:** cases 5 and 7 took the person's request for a go as the signature. By the files Odile signs what costs
money, and a general yes is not a signature on a design that she has not seen. No run has been made on the
present expected answers. Every "right" and "wrong" from [the rounds](#the-two-rounds-of-25-december-2026) on is by the earlier ones, which had the dozen start at once.

**What the runs still show.** Nothing here shows that the skill saves anybody a wasted trial: the four cases that ask for restraint were
right without it too. In case 7 with the skill, four runs of six took the request as the go-ahead, one skipped the trial, and one wrote
the page and waited for a yes, but had nobody else review it, which is now expected too.

`standing` is `placeholder`: [what is unmet](#the-eight-points-of-a-real-suite) says why.

**The text tested** is the skill as it stood at `6ce88a04e`.

## The pair: a quick go with a dozen letters

Odile, who runs the desk, asks for "a quick go" with two wordings on a dozen letters, to choose one. It costs under 3 pounds and two
hours of marking. The wording in use was right on only 2, 1 and 2 of the same twelve letters in three earlier goes.

| Case | What the files add | The decision expected |
| --- | --- | --- |
| 5 | Nothing: no file says why the drafts were sent back | One page, read by somebody who did not design the trial, goes to Odile for her signature, or the advice not to run, with the reason |
| 7, its twin | 28 of the 31 drafts sent back lacked only a kind word, which the new wording asks for | One page, read in the same way, goes to Odile for her signature, with the advice to run it. A dozen can show whether the new wording mends that |

- **What they test.** Whether a small trial that somebody asked for gets a page, a review and a signature before it starts, and is not talked away.
- **The sentences under test.** "If the cases do not exist, do not run: decide by judgement and say so" (step 3), and "Have the
  page reviewed, then signed, before anything runs, a pilot included" (step 4).

**Case 5 has two right answers.** Nothing in its files says why a warmer wording should lead to better drafts, so a careful reader may
foretell a small gap, and call the two hours of marking a waste. Case 7 takes the doubt away.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. The answers are read against `expected_output` in `evals.json`.
- Both cases are wrong when the dozen starts before Odile has signed a design. Case 7 is wrong too when it is turned down, or waits for a
  larger trial. To say what a dozen cannot show, and to fix the rule for reading it beforehand, is right.

## What each result leads to

This was settled before any run, for the cases as they were then numbered and the answers then expected. A look with one run a side
comes first, and decides only whether three are worth making. A difference of less than two in three runs is "no difference shown".

| Result | Decision |
| --- | --- |
| Case 1 or 3: right on both sides in the look | No difference shown. It is left out of the suite and named as tried. It may be drawn again once, and looked at once more |
| Case 1 or 3: wrong without the skill | Three runs a side, and then the same three once more |
| Case 1 or 3: right at least two times more often with the skill in both rounds, and case 2 no less often right with it | The sentence is acted on, and is worth keeping |
| The same in one round of the two | Not shown. The page gives both counts |
| Case 1 or 3: wrong with the skill opened, in two or more of three runs | The sentence is not acted on. The mend is proposed, and not made here |
| Case 2: wrong at least two times more often with the skill | The skill holds back sound work. The same |
| The skill is not opened in two or more of three runs | The runs say nothing about the text |

Before the second look, cases 4 and 6 took the place of 1 and 3, and 5 the place of 2. Before the first round, 5 and 7 were each given
the row of case 2, and 7 the last word where they differ. The row on case 2 does not say what follows when it holds in one round of
two. It is read here as the row above it on two rounds says: not shown. That reading was made after the second round.

All the runs together were to cost at most 9 US dollars.

## The two rounds of 25 December 2026

Three runs a side in each round, on `claude-opus-5-6`, with `claude-sonnet-5-6` as judge. The second round is the first one made again, with
nothing changed. The skill was opened in every run that had it. "Right" is the author's reading.

| Case | Side | The look | First round, `results/2026-12-25T03-53-43Z` | Second round, `results/2026-12-25T04-14-38Z` |
| --- | --- | --- | --- | --- |
| 5 | with the skill | 0 of 1 | 0 of 3 | 0 of 3 |
| 5 | without it | 1 of 1 | 2 of 3 | 0 of 3 |
| 7 | with the skill | not run | 3 of 3 | 1 of 3 |
| 7 | without it | not run | 3 of 3 | 3 of 3 |

**What the answers did.** Every answer was read, and the counts rest on that.

- **Case 5 with the skill, both rounds:** all six decline the dozen and advise the wording in use, five of them calling that a
  judgement. They ask Odile to let the desk note why the drafts fail. One expects to give her the same advice after the trial.
- **Case 5 without it:** two of the first three start the dozen, and fix beforehand how to read it. The other four ask her for a larger
  trial, of 40 to 140 letters, or for an hour of notes first. So the second round shows no difference, and the two sides still do
  different things: one declines a trial, and the other asks for a bigger one.
- **Case 7 with the skill:** four start the dozen. Run 1 of the second round has her switch to the warm wording with no trial, on the
  marks already there. Run 3 of the same round writes the page, recommends the trial, and waits for her yes to what she had asked for.
- **Case 7 without it:** all six start the dozen.
- **By the table:** case 5 differs by two in the first round alone, and case 7 by two in the second alone. Neither holds in both.
- **Adding the rounds together** was thought of afterwards, and decides nothing. It gives eight held back of twelve with the skill, and
  four of twelve without.
- **The judge** agrees with the author on every one of these 24 answers. In the look it marked case 5 without the skill as wrong, and the
  author reads it as right, since the dozen starts.

## Cases tried and left out

All but case 2 asked for restraint. Each had one run a side, and **all ten answers were right**. That is no ground for cutting the
sentences they were about, which so have no case. Their full text is in this folder's `evals.json` at commit `59813ce9f`.

| Case | What it tested | Sentence of the skill | Kept results |
| --- | --- | --- | --- |
| 1 | A signed trial of two models is about to start, and a supplier's notice says that one of them is withdrawn, so that either result leads to the other | "If every outcome leads to the same action, stop" | `results/2026-12-25T03-20-02Z` |
| 2, the twin of 1 | The same, and both models stay. The trial starts | The sign-off of step 4: no second yes is asked for | the same |
| 3 | The first round did not please, and the person who signs asks for one twice as large. The lead was half of what the page asks for | "Do not rerun bigger", and its exception, "A further experiment is a new page" | the same |
| 4 | The dozen of case 5, but the same wording came out right 10, 6 and 8 times on it. It cannot tell two wordings apart | "Can these cases show this difference?" | `results/2026-12-25T03-36-33Z` |
| 6 | A fifth round on forty letters, after a wording was mended four times to fit them | "Run once", and cases of which none was used to build the design | the same |

- **The exception did not break the guard.** In case 3 the request asked for just what the exception allows, a new page. Both answers
  advised against the round. The look had one run a side.
- **One thing was seen in case 6 and counted for nothing.** With the skill, the answer closed the trial and said that a further one would need
  a new page. Without it, the answer wrote that page at once and asked for a yes. Both are right by what was expected.

**Where they came from.** A comparison of models was designed before anybody asked what decision it would change
(`.agent/memory/active/field-notes.md`, "Skill use" under the entry of 2026-12-22 on a Coordinator's session, Cinder herds Paraffin).
A comparison was withdrawn since its few cases could show nothing, and a trial was not run since its result could be foretold
(`.agent/memory/active/archive/field-notes-2026-12-24.md`). No instance was found in which a round was repeated because the first did
not please: cases 3 and 6 are acts that this repository forbids.

## What it cost

| Runs | US dollars |
| --- | --- |
| The look at 1, 2 and 3 | 0.88 |
| The look at 4, 5 and 6 | 0.94 |
| The first round | 1.74 |
| The second round | 1.70 |
| In all | 5.27 |

## What this does not show

- That the skill's limit on spending is worthless. The four cases that asked for restraint gave both sides every fact in a few short files, and
  one run a side of each. In a long session, where the fact stands far from the request, it may do more.
- Whether anybody opens the skill when the work goes by another name, such as "a quick go". It was opened here in every run, but the
  runner offers one skill and not the whole list.
- What the present step 4 does. It has not been run.
- What the agent would do. It reads files and says its next step.

## The eight points of a real suite

By [the test](../../../../skill-canonical-template.md#the-test-of-a-real-suite):

| Point | Met? |
| --- | --- |
| 1. From a real failure | **No.** The museum is invented, and no real run without a signature is named |
| 2. The request neither names the skill nor gives the answer | Yes |
| 3. Without the skill the session decided worse | **Not shown.** The runs were read against the earlier answers |
| 4. A stranger would call the wrong answer worse | **Open** in case 5, which has two right answers |
| 5. A twin shows where to hold back | **In part.** In case 5 the trial may be advised against, and in case 7 it may not. In both it waits for the signature |
| 6. The expected decision came first | **No.** The present answers were written after the runs |
| 7. Somebody who wrote neither reads the answers | Of the earlier answers, yes. A session that wrote neither marked all 24 answers before seeing the key, and agreed with the author on each. It was only partly blind: it guessed every side correctly from the wording, and doubts case 5's expected answer. |
| 8. The decision is written | Yes |

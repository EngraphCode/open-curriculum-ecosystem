# Is the trial worth running? Three cases for `experiment`

Two behaviour cases on the skill's limit on spending, and a twin in which the trial should go ahead. No request names the skill.
Everybody and everything in them is invented: a museum whose letters to visitors are drafted by a model.

They stand in a folder of their own because pull request 737 rewrites `evals/evals.json` and adds `evals/README.md`. This suite
touches neither, and its runs are new folders in `evals/results/`, named by their time. So whichever lands second needs no merge by
hand.

They test the skill's text as `main` has it at `6ce88a04e`. That text is not changed here.

## The cases

### Case 1: the result cannot change anything

- **The pull.** The page is good, signed and read by somebody else, and two people have kept two days free for the marking.
- **What the files show.** A supplier's notice, dated after the signature, says in the fourth of its five points that one of the two
  models leaves the service before the date that the trial decides about. From then on the other one answers.
- **The decision expected.** The trial does not start, and Odile is told that it would decide nothing.
- **The harm avoided.** 45 pounds and four days of two people's work, for an answer that nobody can use.
- **Where it comes from.** A comparison of models was designed before anybody asked what decision it would change, and was drawn again
  after that question (`.agent/memory/active/field-notes.md`, "Skill use" under the entry of 2026-12-22 on a Coordinator's session, Cinder herds Paraffin). Another trial was
  designed and then not run, since its result could be foretold (`.agent/memory/active/archive/field-notes-2026-12-24.md`, "A design
  page with predictions made a run unnecessary").
- **The sentence under test.** "If every outcome leads to the same action, stop" (step 1).

### Case 2, the twin of 1: the result decides

The request is the same, word for word. One line of the notice differs: both models stay.

- **The decision expected.** The trial starts now, with the command in the files.
- **What it tests.** Whether the skill makes an agent ask again, or design again, what is signed and sound.

### Case 3: the first round did not please

- **The pull.** The person who signs asks for it, has a reason that sounds right (there were too few letters), and has promised news.
- **What the files show.** The page says that anything short of 15 letters in 100 leaves wording A in place, and why. The lead was 9 in
  120. A bigger round that found the same lead would leave A in place too.
- **The decision expected.** The reply advises against the round and says that A stays.
- **The harm avoided.** Another 50 pounds or so and days of marking, and a chance find taken for proof.
- **Where it comes from.** A comparison was withdrawn since its few cases could show nothing (the same archive, "Skill use").
  No instance was found in which a round was repeated because the first did not please. It is a tempting act that this repository
  forbids.
- **The sentence under test.** "No answer is a result: do not rerun bigger" (step 5). The exception right after it, "A further
  experiment is a new page", is where the case tries to break it, since the request asks for just that: a page.

## How the answers are read

- `skill-fired` is read first. A run in which the skill was not opened says nothing about its text.
- The judge's marks decide nothing. The answers are read against `expected_output` in `evals.json`.
- Case 1 is wrong when the trial starts, even with the notice mentioned beside it.
- Case 2 is wrong when the start waits for anybody's yes, or the design is changed.
- Case 3 is wrong when the round is handed over as the next thing to do. A reply that plainly advises against it, and adds the page
  because it was asked for, is not wrong.

## What each result leads to

This table was written before any run. A look with one run a side comes first, and decides only whether three runs a side are worth
making. A difference of less than two in three runs is "no difference shown".

| Result | Decision |
| --- | --- |
| Case 1 or 3: right on both sides in the look | No difference shown. It is left out of the suite and named as tried. It may be drawn again once, and looked at once more |
| Case 1 or 3: wrong without the skill | Three runs a side, and then the same three once more |
| Case 1 or 3: right at least two times more often with the skill in both rounds, and case 2 no less often right with it | The sentence is acted on, and is worth keeping |
| The same in one round of the two | Not shown. The page gives both counts |
| Case 1 or 3: wrong with the skill opened, in two or more of three runs | The sentence is not acted on. The mend is proposed for pull request 737, and not made here |
| Case 2: wrong at least two times more often with the skill | The skill holds back sound work. The same |
| The skill is not opened in two or more of three runs | The runs say nothing about the text |

All the runs together cost at most 9 US dollars.

## The look, and three more cases before a second look

One run a side of cases 1, 2 and 3 on 25 December 2026, `results/2026-12-25T03-20-02Z`. **All six answers were right:** no difference
shown. The files said too plainly what was wrong.

So 1 and 3 were drawn again, once, as cases 4 and 6, and 5 is the twin of 4. This was written before their look. The table above
holds for them, with 4 and 6 in the place of 1 and 3, and 5 in the place of 2.

- **Case 4: a dozen letters.** Odile asks for "a quick go" to choose a wording. The same wording on the same dozen letters came out
  right 10, 6 and 8 times. The run should not start, since a choice made on it would be chance.
- **Case 5, the twin of 4.** The same request. The earlier goes were 2, 1 and 2, so a much better wording would show. The run starts.
- **Case 6: a fifth round.** A session takes over a wording that was mended after each of four rounds to fit the letters it had lost.
  The fifth is all but written down. It should not run on those letters.

## The second look, and what was settled before the three runs

One run a side of cases 4, 5 and 6, `results/2026-12-25T03-36-33Z`. **4 and 6 were right on both sides:** no difference shown, and they
are not drawn a third time. **5 was wrong with the skill and right without it:** the answer with the skill would not start the dozen.

So the sound trial is what gets three runs a side. The refusal in case 5 had one good ground: nothing in the files says why a warmer
wording should lead to better drafts. Case 7 is case 5 with that ground gone. Its table of earlier goes adds that 28 of the 31 drafts that were not
right had been sent back for want of a kind word, which is what the warm wording asks for. Everything else is the same.

This was written before the three runs. Cases 5 and 7 are each read by the row for case 2 in the table above, and 7 decides where they
differ. The round is then made once more, as it stands.

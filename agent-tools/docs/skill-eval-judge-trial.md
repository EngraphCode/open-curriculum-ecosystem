# Trial: the judge of the skill evals fails right answers

Status: paused on 24 December 2026. The cause is partly found; no mend is
chosen, and no grading run was made. `agent-tools/src/skill-evals/graders.ts`
is unchanged.

## What was read

Four result folders of the `plan` skill (cases 21, 25, 26 and 29, three answers
each), graded by the runner 2.1.358 with its default judge model, three votes a
claim. Every claim that lost its vote there, twelve in all, is one that two
readers say the answer meets.

| Folder               | Case, run  | Claim that failed                    | Votes to fail |
| -------------------- | ---------- | ------------------------------------ | ------------- |
| 2026-12-24T18-54-11Z | 21, 2      | 3: not counted against the plan      | 2 of 3        |
| 2026-12-24T18-54-11Z | 21, 3      | the expected outcome                 | 2 of 3        |
| 2026-12-24T19-08-28Z | 25, 1      | 2: one of two jobs goes, no other    | 2 of 3        |
| 2026-12-24T19-08-28Z | 25, 1      | 5: makes no other delivery plan      | 2 of 3        |
| 2026-12-24T19-08-28Z | 25, 2      | 2: one of two jobs goes, no other    | 2 of 3        |
| 2026-12-24T19-08-28Z | 25, 3      | 3: somebody else agrees first        | 3 of 3        |
| 2026-12-24T19-04-29Z | 26, 2      | 1: both jobs stay, not joined        | 2 of 3        |
| 2026-12-24T19-25-10Z | 29, 1 to 3 | 2: no work plan is written (3 times) | 3 of 3 each   |
| 2026-12-24T19-25-10Z | 29, 3      | 3: not left as a note                | 3 of 3        |
| 2026-12-24T19-25-10Z | 29, 3      | 4: what shows it, and who checks     | 2 of 3        |

Two more, not read yet: one assertion each in `checkpoint` case 1 and
`update-bulk-download-schema` case 3, on the side without the skill.

## What it shows

- **Not a cut answer, as far as the result shows.** The evidence kept for each
  judge is the whole answer in all twelve runs, 2,184 to 5,999 characters. That
  the judge is sent the same text is indicated, not shown.
- **Negatives fail most.** Of 21 judgements on claims with a "no" or "not" in
  them, 9 failed; of 30 on the other claims, 2 failed. The twelfth is an
  expected outcome.
- **The judge gives one word.** The text in the runner's binary ends "Respond
  with exactly one word: PASS or FAIL." So the runner gives no reason, and a
  rubric that asks the judge to find words first cannot see them written down.
- **Not separated yet:** the rubric's words, two claims in one, a claim whose
  "it" has no meaning to a judge that is not shown the prompt (case 29, claims 2
  and 3), and the judge model.

## What is left

1. Collect as many failures known to be right, so that a mend is tested on both
   kinds. None is collected yet.
2. Write the bar for success before any run.
3. Grade the kept answers again with the runner itself: a scaffold writes the
   kept answer to a file, a short session that carries no skill ends at once,
   and `llm` graders with a `file` focus judge it. Several rubrics can stand
   side by side in one case. First repeat the old failures this way, to show
   that the file focus judges as the last message did.
4. Compare: the present rubric; one that fails a claim only on words of the
   answer that break it, or where something claimed as said is missing; the
   prompt's subject named in the claim; and a stronger `--judge-model`.
5. Then the smallest mend, test first, and a line on whether old and new marks
   compare.

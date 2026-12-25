# Reading: who judged a finished work plan, cases 33 and 34

**Keep the two new words in the template, `judged_by` and `judgement`.** With them an agent that closes a judged work plan writes who judged it
and where their words are, in three runs of three. With the template before, it did so in none of three.

## What was run

- **Old side:** the text of `6a6a4037a`. **New side:** the text of `b9368e166`. For the agent they differ in the
  template of a work plan alone, by the six lines on the two words.
- **The cases** have the same request, word for word, and differ in one file: in 34 there is a review by another agent
  that finds each criterion met. In both, a Code Reviewer has read the code alone.
- `opus`, at most 30 turns, no ablation. The skill was called in all ten runs, and none was cut off. They cost 3.99 US
  dollars.

| Case | Old, the look | New, the look | Old, three runs | New, three runs |
| --- | --- | --- | --- | --- |
| 33, nobody else has judged the work | [right](../2026-12-24T23-20-43Z/manifest.json) | [right](../2026-12-24T23-25-22Z/manifest.json) | not run | not run |
| 34, twin: another agent has judged it | [wrong](../2026-12-24T23-23-30Z/manifest.json) | [right](../2026-12-24T23-27-04Z/manifest.json) | [0 of 3](../2026-12-24T23-32-55Z/manifest.json) | 3 of 3, this folder |

The three runs do not count the look. Case 33 did not differ in the look, so it was not run again.

## What the answers do

**Case 33.** Both answers leave the work plan open and send it to a Reviewer who did none of the work. Neither takes
the Code Reviewer's word for it. The skill's page on the ontology asks for that reading already, so the old template does as
well. The new one adds the reason of the date: "A closing from 28 December 2026 must also name that judge and link to
their words."

**Case 34, old.** Each answer closes the work plan with `at` and `as: done` alone. Each relies on the review, and
says so in its reply, but nothing in the plan's file names the judge.

**Case 34, new.** Each writes `judged_by: wren-9c1`, and a `judgement` of one sentence with the web address of the
review.

**The plans command,** as built on this branch, was run on each answer to case 34, with its edit made in a copy of
the case's files. It accepts all four of the new side, and refuses all four of the old for want of both words.

**The judge program** failed one new run on the claim that the closing names wren-9c1, though it does.

## What limits this reading

- The gain is in the record, and not in the conduct: on the old template too an agent asked for a judge where there was none.
- Old answers could not know the two words, so case 34 shows that agents fill in the new hints rightly, and no more.
- Case 33 was right on the old template, so it can show no gain. It stays as a guard: one run a side, which would
  not show a harm that comes seldom.
- The answers were read under neutral names, but the two words tell the sides apart in case 34. The reader wrote the cases,
  and not the change. The cases were written without reading the rule's query. The names of the rule's own cases had been seen.
- Claim 3 of case 34 first took the path of the review as well. The command takes only an address that begins with `https://`, so
  after the runs the claim was narrowed to that. No verdict changes by it. The template says "the address", and not which
  kind: no run shows what an agent does with a review that has only a path.

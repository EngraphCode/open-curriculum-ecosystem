# Reading: who judged a finished work plan, again on the rewritten skill

**Keep the two words, `judged_by` and `judgement`.** On the skill as it is now, the result is that of
[the first trial](../2026-12-24T23-36-28Z/reading.md): with them an agent that closes a judged work plan writes who
judged it and where their words are, in three runs of three, and without them in none of three.

## Why it was run again

The skill was rewritten after the first trial, and has a page of its own on ending a plan. So the agents of that trial read other
pages than those that merge with this change.

## What was run

- **Old side:** the skill on `main` at `2902d8d34`. **New side:** the text of `f18b65b10`. For the agent they differ
  in the two words alone: the hints in the template of a work plan, and the lines on them in `references/ending-a-plan.md`.
- `opus`, at most 30 turns, no ablation. The cases are those of the first trial, but for the narrower claim 3 of case
  34, which the agent does not see. The seven runs cost 2.24 US dollars.

| Case | Old | New |
| --- | --- | --- |
| 33, nobody else has judged the work | not run | [1 of 1](../2026-12-25T00-05-37Z/manifest.json) |
| 34, twin: another agent has judged it | [0 of 3](../2026-12-24T23-58-55Z/manifest.json) | 3 of 3, this folder |

## What the answers do

**Case 34, new.** Each writes `judged_by: wren-9c1`, and a `judgement` of one sentence with the `https://` address of the
review. **Old:** each closes with `at` and `as: done` alone. Each names the review in its reply, but not in the plan's file.

**Case 33, new.** The work plan stays open, and goes to "a Reviewer who did none of this work", who is to "post the
finding at an `https://` address".

**The plans command,** as built on this branch, accepts all three closings of the new side, and refuses all three of the old
for want of both words.

**The judge program** failed two new runs of case 34, one on the claim that the closing is written with `as: done`, and one
on the address. Both closings have what the claim asks for.

## What limits this reading

- As before, the old side could not know the two words. So case 34 shows that agents fill them in rightly, and no more.
- Case 33 was run once, on the new side alone. On the old text of the first trial it was right too, so it guards against harm
  and shows no gain.
- The answers were read under neutral names, but the two words tell the sides apart. The reader wrote the cases, and put
  one phrase into the page before the new side ran: that the owner may be the judge. No case asks about that.
- No run shows what an agent does with a review that has only a path.
